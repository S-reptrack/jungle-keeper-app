import { ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Capacitor } from "@capacitor/core";
import { Check, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { languages, setUserLanguage } from "@/i18n/config";
import { LANGUAGE_CHOSEN_KEY, shouldAskLanguage } from "@/i18n/initialLanguage";
import { isNativeIOS } from "@/lib/platformUtils";
import { tx } from "@/lib/uiText";

const isInstalledApp = () =>
  Capacitor.isNativePlatform() ||
  isNativeIOS() ||
  window.matchMedia?.("(display-mode: standalone)").matches === true;

/** Au tout premier lancement de l'app installée, fait choisir la langue une seule fois. */
const FirstLaunchLanguageGate = ({ children }: { children: ReactNode }) => {
  const { i18n } = useTranslation();
  const [asking, setAsking] = useState(() =>
    shouldAskLanguage(localStorage.getItem(LANGUAGE_CHOSEN_KEY) === "1", isInstalledApp()),
  );

  if (!asking) return <>{children}</>;

  const current = i18n.language;

  return (
    <div className="fixed inset-0 z-[9998] overflow-y-auto bg-background">
      <div className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center gap-6 px-5 py-10 pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(2.5rem,env(safe-area-inset-bottom))]">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Languages className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-semibold">{tx("Choisissez votre langue")}</h1>
          <p className="text-sm text-muted-foreground">
            {tx("Vous pourrez la changer à tout moment dans les réglages.")}
          </p>
        </div>

        <div role="radiogroup" aria-label={tx("Choisissez votre langue")} className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2">
          {languages.map((lang) => {
            const selected = current === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                role="radio"
                aria-checked={selected}
                lang={lang.code}
                onClick={() => i18n.changeLanguage(lang.code)}
                className={`flex min-h-[52px] min-w-0 items-center gap-2 rounded-xl border px-3 py-2 text-left text-base transition-colors touch-manipulation ${
                  selected
                    ? "border-primary bg-primary/10 font-semibold text-foreground"
                    : "border-border bg-card text-foreground hover:bg-muted/50"
                }`}
              >
                <span aria-hidden className="text-xl">{lang.flag}</span>
                <span className="min-w-0 flex-1 truncate">{lang.name}</span>
                {selected && <Check aria-hidden className="h-5 w-5 shrink-0 text-primary" />}
              </button>
            );
          })}
        </div>

        <Button
          size="lg"
          className="min-h-12 w-full text-base"
          onClick={() => {
            setUserLanguage(current);
            setAsking(false);
          }}
        >
          {tx("Continuer")}
        </Button>
      </div>
    </div>
  );
};

export default FirstLaunchLanguageGate;
