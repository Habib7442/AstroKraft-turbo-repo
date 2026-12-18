import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createRazorpayOrder } from "@astrokraft/payments";
import { PRIVACY_NOTICE_VERSION } from "@astrokraft/validators";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { ensureProfile } from "@/lib/ensure-profile";
import { CATALOG_CONSULTATION_OFFERINGS } from "@/lib/consultation-catalog";

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Please sign in to book a consultation." }, { status: 401 });
    }

    // consultations.user_id has a FK to profiles(id) — same reasoning as
    // create-order: don't depend on the Clerk webhook's async timing.
    await ensureProfile(userId);

    const body = await req.json().catch(() => null);
    const categoryId = body?.categoryId;
    const customerName = body?.customerName;
    const customerPhone = body?.customerPhone;
    const dob = body?.dob;
    const timeOfBirth = body?.timeOfBirth;
    const placeOfBirth = body?.placeOfBirth;

    if (!categoryId || !customerName?.trim() || !customerPhone?.trim()) {
      return NextResponse.json({ error: "Missing required booking details." }, { status: 400 });
    }

    if (body?.termsAccepted !== true) {
      return NextResponse.json({ error: "You must accept the Terms & Conditions to book." }, { status: 400 });
    }

    const supabase = getSupabaseAdminClient();

    // No specific astrologer is chosen by the customer anymore - an admin
    // assigns one afterward from the Consultations screen, based on
    // category and availability. Price is set per category rather than
    // read off any one astrologer's own rate.
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(categoryId));
    let { data: category, error: categoryError } = await supabase
      .from("consultation_categories")
      .select("id, name, price, is_active")
      .eq(isUuid ? "id" : "slug", categoryId)
      .maybeSingle();

    if (categoryError) throw categoryError;

    // If the offering comes from the built-in catalog and hasn't been seeded
    // into Supabase yet, upsert it server-side with its canonical price.
    if (!category && !isUuid) {
      const catalogItem = CATALOG_CONSULTATION_OFFERINGS.find((o) => o.slug === categoryId);
      if (catalogItem) {
        const { data: upserted, error: upsertError } = await supabase
          .from("consultation_categories")
          .upsert(
            {
              name: catalogItem.name,
              slug: catalogItem.slug,
              icon: catalogItem.icon,
              color: catalogItem.color,
              price: catalogItem.price,
              sort_order: catalogItem.sort_order,
              is_active: true
            },
            { onConflict: "slug" }
          )
          .select("id, name, price, is_active")
          .single();
        if (upsertError) throw upsertError;
        category = upserted;
      }
    }

    if (!category || !category.is_active) {
      return NextResponse.json({ error: "This consultation category is no longer available." }, { status: 400 });
    }
    if (!category.price || category.price <= 0) {
      return NextResponse.json({ error: "This consultation category has no price set yet." }, { status: 400 });
    }

    const resolvedCategoryId = category.id;

    const amountInPaise = Math.round(category.price * 100);
    if (amountInPaise < 100) {
      return NextResponse.json({ error: "Consultation price must be at least ₹1." }, { status: 400 });
    }

    const { data: consultation, error: insertError } = await supabase
      .from("consultations")
      .insert({
        user_id: userId,
        category_id: resolvedCategoryId,
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        kundli_details: { dob: dob || null, time_of_birth: timeOfBirth || null, place_of_birth: placeOfBirth || null },
        status: "payment_pending",
        amount: category.price,
        consent_notice_version: PRIVACY_NOTICE_VERSION,
        consented_at: new Date().toISOString()
      })
      .select()
      .single();

    if (insertError) throw insertError;

    let razorpayOrder;
    try {
      razorpayOrder = await createRazorpayOrder({
        amount: amountInPaise,
        currency: "INR",
        receipt: consultation.id,
        notes: { consultationId: consultation.id }
      });
    } catch (err: any) {
      // Named fields only, never the raw err — see the identical comment in
      // create-order/route.ts.
      console.error("razorpay create-consultation-order Razorpay API error:", {
        statusCode: err?.statusCode,
        code: err?.error?.code,
        description: err?.error?.description
      });
      await supabase.from("consultations").update({ status: "payment_failed" }).eq("id", consultation.id);
      const status = err?.statusCode === 401 ? 401 : 500;
      // err?.error?.description is Razorpay's own user-facing error text —
      // safe to show. The raw err.message fallback is dropped: it can be an
      // internal error (e.g. a Postgres error) that leaks table/column/
      // constraint names.
      return NextResponse.json(
        { error: err?.error?.description || "Failed to create Razorpay order." },
        { status }
      );
    }

    await supabase.from("consultations").update({ razorpay_order_id: razorpayOrder.id }).eq("id", consultation.id);

    return NextResponse.json({
      consultationId: consultation.id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      categoryName: category.name
    });
  } catch (err: any) {
    console.error("razorpay create-consultation-order error:", err);
    return NextResponse.json({ error: "Failed to start booking." }, { status: 500 });
  }
}
