import { useEffect } from "react";
import { Capacitor } from "@capacitor/core";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { isAppStoreReviewEligible, requestAppStoreReviewOnce, reviewRequestKey } from "@/lib/appStoreReview";

/** Ask on the home screen only, after a quiet moment, through Apple's official sheet. */
export function useAppStoreReview() {
  const { user, loading } = useAuth();
  const userId = user?.id;
  const signedUpAt = user?.created_at;

  useEffect(() => {
    // Require the real bridge: never mistake an iPhone browser for the native app.
    if (loading || !userId || !signedUpAt || !Capacitor.isNativePlatform() || Capacitor.getPlatform() !== "ios") return;
    if (!Capacitor.isPluginAvailable("InAppReview")) return;
    try {
      if (localStorage.getItem(reviewRequestKey(userId))) return;
    } catch { return; }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const prepare = async () => {
      // Only read this owner's earliest animal. Archived animals also demonstrate previous use.
      const { data, error } = await supabase.from("reptiles")
        .select("created_at").eq("user_id", userId)
        .order("created_at", { ascending: true }).limit(1).maybeSingle();
      if (cancelled || error) return;
      const eligibility = { nativeIOS: true, signedUpAt, firstAnimalAt: data?.created_at ?? null };
      if (!isAppStoreReviewEligible(eligibility)) return;

      const askWhenQuiet = async () => {
        if (cancelled) return;
        if (document.visibilityState !== "visible" || document.querySelector('[role="dialog"], [role="alertdialog"]')) {
          timer = setTimeout(() => { void askWhenQuiet(); }, 20_000);
          return;
        }
        try {
          const { InAppReview } = await import("@capacitor-community/in-app-review");
          if (cancelled) return;
          await requestAppStoreReviewOnce(userId, eligibility, localStorage, () => InAppReview.requestReview());
        } catch {
          // A missing native module must never interrupt animal care or navigation.
        }
      };
      timer = setTimeout(() => { void askWhenQuiet(); }, 20_000);
    };
    void prepare().catch(() => { /* Offline: wait for a later home visit. */ });
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [userId, signedUpAt, loading]);
}