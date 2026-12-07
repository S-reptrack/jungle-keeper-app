import { tx } from "@/lib/uiText";
import { isNativeIOS } from "./platformUtils";

const STORAGE_KEY = "biometricLockEnabled";
const KEY_PREFIX = "s-reptrack_";

const getSecureStorage = async () => {
  const { SecureStorage, KeychainAccess } = await import("@aparajita/capacitor-secure-storage");
  await SecureStorage.setKeyPrefix(KEY_PREFIX);
  await SecureStorage.setDefaultKeychainAccess(KeychainAccess.whenPasscodeSetThisDeviceOnly);
  return SecureStorage;
};

// Lu une seule fois par session : évite de relire le trousseau à chaque retour dans l'app.
let cachedEnabled: boolean | null = null;

const readEnabled = async (): Promise<boolean> => {
  const legacyValue = localStorage.getItem(STORAGE_KEY) === "true";
  try {
    const storage = await getSecureStorage();
    const stored = await storage.get(STORAGE_KEY, false, false);
    localStorage.removeItem(STORAGE_KEY);
    if (stored !== null) return stored === true;

    // Migration unique de l'ancien réglage vers le trousseau sécurisé iOS.
    if (legacyValue) await storage.set(STORAGE_KEY, true, false, false);
    return legacyValue;
  } catch (error) {
    console.warn("[BiometricLock] Secure storage unavailable", error);
    // Trousseau illisible : on ne verrouille que si l'utilisateur l'avait demandé,
    // sinon tout le monde resterait bloqué devant un verrou jamais activé.
    return legacyValue;
  }
};

export const isBiometricLockEnabled = async (): Promise<boolean> => {
  if (!isNativeIOS()) return false;
  if (cachedEnabled !== null) return cachedEnabled;
  const timeout = new Promise<boolean>((resolve) =>
    setTimeout(() => resolve(localStorage.getItem(STORAGE_KEY) === "true"), 4000)
  );
  cachedEnabled = await Promise.race([readEnabled(), timeout]);
  return cachedEnabled;
};

export const setBiometricLockEnabled = async (enabled: boolean): Promise<void> => {
  if (!isNativeIOS()) return;
  const storage = await getSecureStorage();
  if (enabled) {
    await storage.set(STORAGE_KEY, true, false, false);
  } else {
    await storage.remove(STORAGE_KEY, false);
  }
  localStorage.removeItem(STORAGE_KEY);
  cachedEnabled = enabled;
};

/** Retire le verrou après une déconnexion : le mot de passe du compte protège alors les données. */
export const clearBiometricLock = async (): Promise<void> => {
  cachedEnabled = false;
  localStorage.removeItem(STORAGE_KEY);
  try {
    const storage = await getSecureStorage();
    await storage.remove(STORAGE_KEY, false);
  } catch (error) {
    console.warn("[BiometricLock] Could not clear lock", error);
  }
};

/** Vérifie si Face ID / Touch ID est disponible sur l'appareil. */
export const checkBiometricAvailable = async (): Promise<boolean> => {
  if (!isNativeIOS()) return false;
  try {
    const { BiometricAuth } = await import("@aparajita/capacitor-biometric-auth");
    const info = await BiometricAuth.checkBiometry();
    return info.isAvailable;
  } catch (e) {
    console.warn("[BiometricLock] checkBiometry failed", e);
    return false;
  }
};

export type BiometricResult = { ok: boolean; code?: string };

/** Lance Face ID / Touch ID, avec le code de l'appareil en secours. */
export const authenticateBiometricResult = async (
  reason = tx("Déverrouillez S-reptrack")
): Promise<BiometricResult> => {
  if (!isNativeIOS()) return { ok: true };
  try {
    const { BiometricAuth } = await import("@aparajita/capacitor-biometric-auth");
    await BiometricAuth.authenticate({
      reason,
      cancelTitle: tx("Annuler"),
      allowDeviceCredential: true,
      iosFallbackTitle: tx("Utiliser le code"),
    });
    return { ok: true };
  } catch (e) {
    const err = e as { code?: string; message?: string };
    console.warn("[BiometricLock] authenticate failed", err?.code || err?.message || e);
    return { ok: false, code: err?.code };
  }
};

/** Renvoie true si l'authentification réussit. */
export const authenticateBiometric = async (reason?: string): Promise<boolean> =>
  (await authenticateBiometricResult(reason)).ok;
