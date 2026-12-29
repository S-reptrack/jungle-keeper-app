import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, Smartphone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { tx, txKey } from "@/lib/uiText";
import { androidSignupSchema } from "@/lib/androidSignup";
import { isNativeAndroid, isNativeIOS } from "@/lib/platformUtils";

/** Waiting list for the Android release, shown on the public home page (never inside the installed apps). */
const AndroidSignup = ({ showPageLink = true }: { showPageLink?: boolean }) => {
  const { t, i18n } = useTranslation();
  const [email, setEmail] = useState("");
  const [phoneModel, setPhoneModel] = useState("");
  const [wantsTesting, setWantsTesting] = useState(true);
  const [wantsAnnouncement, setWantsAnnouncement] = useState(true);
  const [website, setWebsite] = useState("");
  const [error, setError] = useState<string | null>(null);

  const signup = useMutation({
    mutationFn: async (input: { email: string; phoneModel: string | null; wantsTesting: boolean; wantsAnnouncement: boolean }) => {
      const { data, error } = await supabase.functions.invoke("android-signup", {
        body: { ...input, language: i18n.language.slice(0, 2).toLowerCase(), website },
      });
      if (error || !data?.ok) throw new Error("signup_failed");
      return { emailSent: data.emailSent === true };
    },
    onError: () => setError(txKey("L’inscription n’a pas pu être enregistrée. Réessayez dans un instant.")),
  });

  if (isNativeIOS() || isNativeAndroid()) return null;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (signup.isPending) return;
    const parsed = androidSignupSchema.safeParse({ email, phoneModel, wantsTesting, wantsAnnouncement });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setError(null);
    signup.mutate(parsed.data as { email: string; phoneModel: string | null; wantsTesting: boolean; wantsAnnouncement: boolean });
  };

  return (
    <section id="android" aria-labelledby="android-title" className="px-4 py-16">
      <div className="mx-auto grid max-w-4xl gap-8 rounded-2xl border border-border bg-card p-6 shadow-md sm:p-8 md:grid-cols-2 md:gap-10">
        <div className="min-w-0 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-primary">
            <Smartphone className="h-4 w-4" aria-hidden="true" />
            <span>{tx("Testeurs Android recherchés")}</span>
          </div>
          <h2 id="android-title" className="text-2xl font-bold leading-tight text-foreground md:text-3xl">
            {showPageLink ? tx("Participez aux tests de S-reptrack sur Android") : tx("Inscription aux tests Android")}
          </h2>
          <p className="leading-relaxed text-muted-foreground">
            {tx("Vous utilisez Android et vous vous intéressez aux reptiles ? Aidez-nous à préparer la sortie de S-reptrack : testez l’application et partagez vos retours pour l’améliorer.")}
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {tx("Débutants, passionnés ou éleveurs : tous les profils sont les bienvenus, sur différents modèles de téléphones. Vous pouvez aussi choisir d’être simplement prévenu de la sortie.")}
          </p>
          {showPageLink && <Link to="/android" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">{tx("Comment participer aux tests ?")}</Link>}
        </div>

        {signup.isSuccess ? (
          <div role="status" className="flex min-w-0 flex-col items-start justify-center gap-3">
            <CheckCircle2 className="h-8 w-8 text-primary" aria-hidden="true" />
            <p className="text-lg font-semibold text-foreground">{signup.data.emailSent ? tx("Plus qu’une étape : confirmez votre adresse") : tx("Inscription enregistrée")}</p>
            <p className="text-sm text-muted-foreground">
              {signup.data.emailSent
                ? tx("Si votre adresse n’est pas encore confirmée, vous allez recevoir un e-mail avec un lien de confirmation. Pensez à vérifier vos courriers indésirables.")
                : tx("Merci ! Nous vous écrirons au sujet de la version Android.")}
            </p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="min-w-0 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="android-email">{tx("Adresse e-mail")}</Label>
              <Input id="android-email" type="email" autoComplete="email" inputMode="email" maxLength={255} required value={email} onChange={(e) => setEmail(e.target.value)} className="min-h-11 text-base" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="android-phone">{tx("Modèle de téléphone (facultatif)")}</Label>
              <Input id="android-phone" type="text" maxLength={100} value={phoneModel} onChange={(e) => setPhoneModel(e.target.value)} className="min-h-11 text-base" />
            </div>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" />
            <div className="space-y-1">
              <label htmlFor="android-testing" className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-foreground">
                <Checkbox id="android-testing" checked={wantsTesting} onCheckedChange={(v) => setWantsTesting(v === true)} />
                <span>{tx("Je veux tester l’application avant sa sortie")}</span>
              </label>
              <label htmlFor="android-announcement" className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-foreground">
                <Checkbox id="android-announcement" checked={wantsAnnouncement} onCheckedChange={(v) => setWantsAnnouncement(v === true)} />
                <span>{tx("Je veux être prévenu de sa sortie")}</span>
              </label>
            </div>
            {error && <p role="alert" className="text-sm font-medium text-destructive">{tx(error)}</p>}
            <Button type="submit" size="lg" className="min-h-11 w-full whitespace-normal" disabled={signup.isPending}>
              {tx("S’inscrire à la liste Android")}
            </Button>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {tx("Votre adresse sert uniquement à vous contacter au sujet de la version Android.")}{" "}
              <Link to="/privacy" className="underline underline-offset-4 hover:text-foreground">{t("landing.privacyPolicy")}</Link>
            </p>
          </form>
        )}
      </div>
    </section>
  );
};

export default AndroidSignup;
