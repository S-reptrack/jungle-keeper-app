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

export const isBiometricLockEnabled = async (): Promise<boolean> => {
  if (!isNativeIOS()) return false;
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
    // En cas d'erreur de lecture, on conserve le verrou plutôt que d'exposer les données.
    return true;
  }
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

/** Lance l'authentification biométrique. Renvoie true si succès. */
export const authenticateBiometric = async (
  reason = tx("Déverrouillez S-reptrack")
): Promise<boolean> => {
  if (!isNativeIOS()) return true;
  try {
    const { BiometricAuth } = await import("@aparajita/capacitor-biometric-auth");
    await BiometricAuth.authenticate({
      reason,
      cancelTitle: tx("Annuler"),
      allowDeviceCredential: true,
      iosFallbackTitle: tx("Utiliser le code"),
    });
    return true;
  } catch (e: any) {
    console.warn("[BiometricLock] authenticate failed", e?.message || e);
    return false;
  }
};
