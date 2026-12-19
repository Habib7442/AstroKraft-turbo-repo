"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ClerkLike } from "@/components/lazy-clerk";

/**
 * Loads Clerk only for visitors who need it.
 *
 * Clerk's browser SDK (clerk-js + its UI bundle, ~400 KB from
 * clerk.astrokraft.online) used to load on every page via a root
 * <ClerkProvider>, although most visitors are signed out and never touch
 * auth - it was the largest avoidable cost in the mobile Lighthouse run.
 * Now <ClerkProvider> mounts (lazily, as a sibling of the page so nothing
 * remounts) only when:
 *   - the visitor already has a Clerk session (a non-zero `__client_uat`
 *     cookie, which clerk-js sets on the site's own domain), or
 *   - the page always needs auth (ALWAYS_CLERK_ROUTES), or
 *   - something asks for it: a Sign In button, checkout, booking, review.
 *     Hovering/focusing those buttons calls prepare() so the SDK is usually
 *     already loading by the time of the click.
 * Server-side auth (middleware, auth(), currentUser()) never depended on the
 * provider and is unchanged.
 *
 * Components use useSiteAuth() instead of Clerk's useAuth()/useClerk(), which
 * would throw outside a <ClerkProvider>.
 */

/** Pages whose own UI needs Clerk as soon as they load. */
const ALWAYS_CLERK_ROUTES = /^\/[a-z]{2,3}\/(orders|my-data)(\/|$)/;

const LazyClerk = dynamic(() => import("@/components/lazy-clerk").then((m) => m.LazyClerk), { ssr: false });

/** What the cookie says before Clerk loads: not checked yet, signed out, or a session Clerk must confirm. */
type Known = "pending" | "signed-out" | "session";

export interface SiteAuth {
  /** False until it's known whether the visitor is signed in (SSR, first paint, Clerk still loading for a returning user). */
  isLoaded: boolean;
  isSignedIn: boolean;
  /** Opens Clerk's sign-in modal, loading Clerk first if needed. */
  openSignIn: () => void;
  signOut: (opts?: { redirectUrl?: string }) => Promise<void>;
  /** Starts loading Clerk early (e.g. on hover) without opening anything. */
  prepare: () => void;
  /** Where the header's <UserButton> is portalled to once signed in. */
  setUserButtonSlot: (el: HTMLElement | null) => void;
}

interface Internal {
  userButtonSlot: HTMLElement | null;
  publish: (state: { isLoaded: boolean; isSignedIn: boolean; clerk: ClerkLike | null }) => void;
}

const SiteAuthContext = createContext<SiteAuth | null>(null);
const InternalContext = createContext<Internal | null>(null);

function hasClerkSession(): boolean {
  // `__client_uat` (or a suffixed `__client_uat_<id>`) holds the last sign-in
  // time; "0" or absent means signed out.
  return document.cookie.split(";").some((part) => {
    const [name, value] = part.trim().split("=");
    return name.startsWith("__client_uat") && Boolean(value) && value !== "0";
  });
}

export function SiteAuthProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [known, setKnown] = useState<Known>("pending");
  const [loadClerk, setLoadClerk] = useState(false);
  const [clerkState, setClerkState] = useState<{ isLoaded: boolean; isSignedIn: boolean; clerk: ClerkLike | null }>({
    isLoaded: false,
    isSignedIn: false,
    clerk: null
  });
  const [userButtonSlot, setUserButtonSlot] = useState<HTMLElement | null>(null);

  // Actions requested before Clerk finished loading, run once it has.
  const queue = useRef<Array<(clerk: ClerkLike) => void>>([]);
  const clerkRef = useRef<ClerkLike | null>(null);

  useEffect(() => {
    const session = hasClerkSession();
    setKnown((current) => (current === "pending" ? (session ? "session" : "signed-out") : current));
    if (session || ALWAYS_CLERK_ROUTES.test(pathname ?? "")) setLoadClerk(true);
  }, [pathname]);

  const withClerk = useCallback((action: (clerk: ClerkLike) => void) => {
    if (clerkRef.current) {
      action(clerkRef.current);
      return;
    }
    queue.current.push(action);
    setLoadClerk(true);
  }, []);

  const publish = useCallback<Internal["publish"]>((state) => {
    clerkRef.current = state.clerk;
    setClerkState(state);
    if (state.clerk) {
      const pending = queue.current.splice(0);
      for (const action of pending) action(state.clerk);
    }
  }, []);

  const internal = useMemo<Internal>(() => ({ userButtonSlot, publish }), [userButtonSlot, publish]);

  const prepare = useCallback(() => setLoadClerk(true), []);
  const openSignIn = useCallback(() => withClerk((clerk) => clerk.openSignIn({})), [withClerk]);
  const signOut = useCallback(
    (opts?: { redirectUrl?: string }) =>
      new Promise<void>((resolve, reject) => {
        withClerk((clerk) => {
          clerk.signOut(opts).then(() => resolve(), reject);
        });
      }),
    [withClerk]
  );

  const value = useMemo<SiteAuth>(() => {
    // A visitor known to be signed out stays "loaded, signed out" while Clerk
    // loads on demand - otherwise prepare() on hover would swap the Sign In
    // button for a skeleton right under the pointer and swallow the click.
    return {
      isLoaded: clerkState.isLoaded || known === "signed-out",
      isSignedIn: clerkState.isLoaded && clerkState.isSignedIn,
      openSignIn,
      signOut,
      prepare,
      setUserButtonSlot
    };
  }, [known, clerkState, openSignIn, signOut, prepare]);

  return (
    <SiteAuthContext.Provider value={value}>
      <InternalContext.Provider value={internal}>
        {children}
        {loadClerk ? <LazyClerk /> : null}
      </InternalContext.Provider>
    </SiteAuthContext.Provider>
  );
}

export function useSiteAuth(): SiteAuth {
  const ctx = useContext(SiteAuthContext);
  if (!ctx) throw new Error("useSiteAuth must be used inside <SiteAuthProvider>");
  return ctx;
}

/** For lazy-clerk.tsx only. */
export function useSiteAuthInternal(): Internal {
  const ctx = useContext(InternalContext);
  if (!ctx) throw new Error("useSiteAuthInternal must be used inside <SiteAuthProvider>");
  return ctx;
}
