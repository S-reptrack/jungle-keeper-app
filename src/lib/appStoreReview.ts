import { addMonths, isValid } from "date-fns";

export interface ReviewEligibility {
  nativeIOS: boolean;
  signedUpAt: string;
  firstAnimalAt: string | null;
  now?: Date;
}

// A dated animal plus a return to the app establishes actual use, not just signup.
export function isAppStoreReviewEligible({ nativeIOS, signedUpAt, firstAnimalAt, now = new Date() }: ReviewEligibility): boolean {
  if (!nativeIOS || !firstAnimalAt || !isValid(now)) return false;
  return [signedUpAt, firstAnimalAt].every(value => {
    const date = new Date(value);
    return isValid(date) && now >= addMonths(date, 1);
  });
}

export const reviewRequestKey = (userId: string) => `s-reptrack:app-store-review:v1:${userId}`;

/** Apple decides whether to display the sheet; a resolved call never proves an opinion was submitted. */
export async function requestAppStoreReviewOnce(
  userId: string,
  eligibility: ReviewEligibility,
  storage: Pick<Storage, "getItem" | "setItem" | "removeItem">,
  requestReview: () => Promise<void>,
): Promise<boolean> {
  if (!userId || !isAppStoreReviewEligible(eligibility)) return false;
  const key = reviewRequestKey(userId);
  const attemptedAt = (eligibility.now ?? new Date()).toISOString();
  try {
    if (storage.getItem(key)) return false;
    // Claim before the asynchronous call to prevent simultaneous home renders from prompting twice.
    storage.setItem(key, attemptedAt);
  } catch {
    // Without a reliable memory of the request, avoid repeatedly bothering the user.
    return false;
  }
  try {
    await requestReview();
    return true;
  } catch {
    try {
      if (storage.getItem(key) === attemptedAt) storage.removeItem(key);
    } catch { /* Storage can become unavailable while the native sheet opens. */ }
    return false;
  }
}