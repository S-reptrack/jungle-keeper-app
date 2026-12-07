import { tx } from "@/lib/uiText";
import { useEffect, useState, useRef, ReactNode } from "react";
import { App as CapApp } from "@capacitor/app";
import { Fingerprint, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isNativeIOS } from "@/lib/platformUtils";
import {
  isBiometricLockEnabled,
  authenticateBiometric,
  checkBiometricAvailable,
} from "@/lib/biometricLock";

interface Props {
  children: ReactNode;
}

/** Verrouille les données au lancement et dès que l'app passe en arrière-plan. */
const BiometricLockGate = ({ children }: Props) => {
  // Sur iOS, les données restent masquées pendant la lecture du trousseau sécurisé.
  const [locked, setLocked] = useState<boolean>(() => isNativeIOS());
  const [authenticating, setAuthenticating] = useState(false);
  const promptingRef = useRef(false);

  const tryUnlock = async () => {
    if (promptingRef.current) return;
    promptingRef.current = true;
    setAuthenticating(true);
    try {
      const available = await checkBiometricAvailable();
      if (!available) return;
      const ok = await authenticateBiometric(tx("Déverrouillez S-reptrack"));
      if (ok) setLocked(false);
    } finally {
      setAuthenticating(false);
      promptingRef.current = false;
    }
  };

  useEffect(() => {
    if (!isNativeIOS()) return;
    let mounted = true;
    const initialize = async () => {
      const enabled = await isBiometricLockEnabled();
      if (!mounted) return;
      if (!enabled) {
        setLocked(false);
        return;
      }
      setLocked(true);
      tryUnlock();
    };
    initialize();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isNativeIOS()) return;
    const sub = CapApp.addListener("appStateChange", async ({ isActive }) => {
      const enabled = await isBiometricLockEnabled();
      if (!enabled) {
        if (isActive) setLocked(false);
        return;
      }
      // Masque aussi les données dans l'aperçu iOS des applications récentes.
      setLocked(true);
      if (isActive) tryUnlock();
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
        </div>
        <Button onClick={tryUnlock} disabled={authenticating} size="lg" className="w-full">
          <Fingerprint className="w-5 h-5 mr-2" />
          {authenticating ? tx("Authentification...") : tx("Déverrouiller")}
        </Button>
      </div>
    </div>
  );
};

export default BiometricLockGate;
