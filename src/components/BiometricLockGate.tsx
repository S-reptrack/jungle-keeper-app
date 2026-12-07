import { tx } from "@/lib/uiText";
import { useEffect, useState, useRef, ReactNode } from "react";
import { App as CapApp } from "@capacitor/app";
import { Fingerprint, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isNativeIOS } from "@/lib/platformUtils";
import { supabase } from "@/integrations/supabase/client";
import {
  isBiometricLockEnabled,
  authenticateBiometricResult,
  clearBiometricLock,
} from "@/lib/biometricLock";

interface Props {
  children: ReactNode;
}

// L'appareil n'a ni Face ID ni code : rien ne peut déverrouiller, on ne bloque pas.
const NO_DEVICE_PROTECTION = ["passcodeNotSet", "noDeviceCredential"];
// La fenêtre Face ID met elle-même l'app en pause puis la réactive : on ignore ce va-et-vient.
const PROMPT_COOLDOWN_MS = 1500;

/** Verrouille les données au lancement et dès que l'app passe en arrière-plan. */
const BiometricLockGate = ({ children }: Props) => {
  // Sur iOS, les données restent masquées pendant la lecture du trousseau sécurisé.
  const [locked, setLockedState] = useState<boolean>(() => isNativeIOS());
  const [authenticating, setAuthenticating] = useState(false);
  const [failed, setFailed] = useState(false);
  const lockedRef = useRef(locked);
  const promptingRef = useRef(false);
  const lastPromptEndRef = useRef(0);

  const setLocked = (value: boolean) => {
    lockedRef.current = value;
    setLockedState(value);
  };

  const tryUnlock = async () => {
    if (promptingRef.current) return;
    promptingRef.current = true;
    setAuthenticating(true);
    try {
      const result = await authenticateBiometricResult(tx("Déverrouillez S-reptrack"));
      if (result.ok || NO_DEVICE_PROTECTION.includes(result.code ?? "")) {
        setFailed(false);
        setLocked(false);
      } else {
        setFailed(true);
      }
    } finally {
      lastPromptEndRef.current = Date.now();
      setAuthenticating(false);
      promptingRef.current = false;
    }
  };

  /** Issue de secours : la reconnexion par mot de passe remplace le verrou. */
  const signOutAndUnlock = async () => {
    await supabase.auth.signOut().catch(() => undefined);
    await clearBiometricLock();
    setFailed(false);
    setLocked(false);
  };

  useEffect(() => {
    if (!isNativeIOS()) return;
    let mounted = true;
    isBiometricLockEnabled().then((enabled) => {
      if (!mounted) return;
      if (!enabled) {
        setLocked(false);
        return;
      }
      tryUnlock();
    });
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isNativeIOS()) return;
    const sub = CapApp.addListener("appStateChange", async ({ isActive }) => {
      const causedByPrompt = () =>
        promptingRef.current || Date.now() - lastPromptEndRef.current < PROMPT_COOLDOWN_MS;
      if (causedByPrompt()) return;
      const enabled = await isBiometricLockEnabled();
      if (!enabled || causedByPrompt()) return;
      if (!isActive) {
        // Masque aussi les données dans l'aperçu iOS des applications récentes.
        setLocked(true);
        return;
      }
      if (lockedRef.current) tryUnlock();
    });
    return () => {
      sub.then((s) => s.remove());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!locked) return <>{children}</>;

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background p-6">
      <div className="flex flex-col items-center gap-6 max-w-sm text-center">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
          <Lock className="w-10 h-10 text-primary" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold">{tx("S-reptrack verrouillé")}</h1>
          <p className="text-sm text-muted-foreground">
            {tx("Authentifiez-vous avec Face ID ou Touch ID pour accéder à vos reptiles.")}
          </p>
          {failed && (
            <p className="text-sm text-destructive" role="alert">
              {tx("Authentification impossible. Réessayez, ou déconnectez-vous pour retirer le verrou.")}
            </p>
          )}
        </div>
        <Button onClick={tryUnlock} disabled={authenticating} size="lg" className="w-full min-h-11">
          <Fingerprint className="w-5 h-5 mr-2" />
          {authenticating ? tx("Authentification...") : tx("Déverrouiller")}
        </Button>
        {failed && (
          <Button onClick={signOutAndUnlock} variant="outline" size="lg" className="w-full min-h-11">
            {tx("Se déconnecter")}
          </Button>
        )}
      </div>
    </div>
  );
};

export default BiometricLockGate;
