"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useSiteAuth } from "@/components/auth-bridge";

/**
 * Header sign-in / account control.
 *
 * Auth state is only known on the client (the homepage is statically
 * prerendered), so the server and the first client paint both render the
 * same placeholder; useSiteAuth().isLoaded flips after hydration.
 *
 * Signed out: a plain button - Clerk isn't loaded for signed-out visitors
 * until they ask to sign in (see auth-bridge.tsx). Hover/focus starts
 * loading it so the modal opens quickly on click.
 * Signed in: Clerk's <UserButton> is portalled into the slot below by
 * lazy-clerk.tsx, since it needs Clerk's provider context.
 */
export function AuthHeaderControls() {
  const { isLoaded, isSignedIn, openSignIn, prepare, setUserButtonSlot } = useSiteAuth();

  if (!isLoaded) {
    return <Skeleton className="h-8 w-14 sm:h-9 sm:w-16 rounded-lg bg-white/10 shrink-0" />;
  }

  if (isSignedIn) {
    return <div ref={setUserButtonSlot} className="flex h-8 w-8 shrink-0 items-center justify-center sm:h-9 sm:w-9" />;
  }

  return (
    <div className="flex items-center shrink-0">
      <button
        type="button"
        onClick={openSignIn}
        onPointerEnter={prepare}
        onFocus={prepare}
        className="whitespace-nowrap px-2.5 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium text-white/90 hover:text-[#E2C27A] transition-colors"
      >
        Sign In
      </button>
    </div>
  );
}
