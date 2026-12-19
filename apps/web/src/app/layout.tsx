import type { Metadata } from "next";
import { SiteAuthProvider } from "@/components/auth-bridge";
import { CartHydrator } from "@/components/cart-hydrator";
import { PostHogInit } from "@/components/posthog-init";
import { constructMetadata, globalJsonLd, toJsonLdString, viewport } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = constructMetadata({ root: true });
export { viewport };

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased bg-[#F7F5FC] text-[#221A3D]" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toJsonLdString(globalJsonLd()) }}
        />
        <SiteAuthProvider>
          <CartHydrator />
          <PostHogInit />
          {children}
        </SiteAuthProvider>
      </body>
    </html>
  );
}
