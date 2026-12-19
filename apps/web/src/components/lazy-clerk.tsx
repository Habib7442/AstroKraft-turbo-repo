"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { ClerkProvider, UserButton, useAuth, useClerk } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import { useSiteAuthInternal } from "@/components/auth-bridge";

/** The parts of the Clerk instance the site calls through useSiteAuth(). */
export interface ClerkLike {
  openSignIn: (props?: Record<string, unknown>) => void;
  signOut: (opts?: { redirectUrl?: string }) => Promise<unknown>;
}

/**
 * Loaded on demand by auth-bridge.tsx. Mounted next to the page rather than
 * around it, so loading Clerk never remounts the page (a half-filled booking
 * form keeps its state when the sign-in modal opens). Clerk's modals render
 * into their own root, and the header's <UserButton> is portalled into the
 * slot AuthHeaderControls registers.
 */
export function LazyClerk() {
  return (
    <ClerkProvider>
      <Publisher />
      <HeaderUserButton />
    </ClerkProvider>
  );
}

function Publisher() {
  const { isLoaded, isSignedIn } = useAuth();
  const clerk = useClerk();
  const { publish } = useSiteAuthInternal();

  useEffect(() => {
    publish({ isLoaded, isSignedIn: Boolean(isSignedIn), clerk: isLoaded ? (clerk as unknown as ClerkLike) : null });
  }, [isLoaded, isSignedIn, clerk, publish]);

  return null;
}

function HeaderUserButton() {
  const { isSignedIn } = useAuth();
  const { userButtonSlot } = useSiteAuthInternal();
  const pathname = usePathname();
  const locale = pathname?.split("/")[1] || "en";

  if (!isSignedIn || !userButtonSlot) return null;

  return createPortal(
    <UserButton>
      <UserButton.MenuItems>
        <UserButton.Link label="My Orders" labelIcon={<span aria-hidden>📦</span>} href={`/${locale}/orders`} />
      </UserButton.MenuItems>
    </UserButton>,
    userButtonSlot
  );
}
