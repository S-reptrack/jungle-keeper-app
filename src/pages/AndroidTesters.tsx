import { useEffect } from "react";
import { Link, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";
import { Smartphone, MessageSquare, ClipboardList } from "lucide-react";
import LanguageSelector from "@/components/LanguageSelector";
import ThemeToggle from "@/components/ThemeToggle";
import AndroidSignup from "@/components/AndroidSignup";
import { tx } from "@/lib/uiText";
import { isNativeAndroid, isNativeIOS } from "@/lib/platformUtils";
import sreptrackLogo from "@/assets/sreptrack-logo.png";

export default function AndroidTesters() {
  const { t } = useTranslation();
  const title = `${tx("Testeurs Android recherchés")} | S-reptrack`;
  const description = tx("Participez aux tests Android de S-reptrack, l’application de suivi des reptiles. Inscrivez-vous pour partager vos retours ou être prévenu de sa sortie.");
  useEffect(() => {
    // Helmet owns only tagged nodes; temporarily remove static fallbacks for
    // this page's overridden tags, and restore them when leaving /android.
    const selectors = ["name=title", "name=description", "name=twitter:title", "name=twitter:description", "name=twitter:url", "property=og:title", "property=og:description", "property=og:url", "property=og:type"];
    const fallbacks = selectors.flatMap((selector) => {
      const [attribute, value] = selector.split("=");
      return Array.from(document.head.querySelectorAll(`meta[${attribute}="${value}"]:not([data-rh])`));
    });
    fallbacks.forEach((node) => node.remove());
    return () => { fallbacks.forEach((node) => document.head.appendChild(node)); };
  }, []);
  if (isNativeAndroid() || isNativeIOS()) return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>{title}</title>
        <meta name="title" content={title} />
        <meta name="description" content={description} />
        <link rel="canonical" href="https://s-reptrack.app/android" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content="https://s-reptrack.app/android" />
        <meta property="og:type" content="website" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:url" content="https://s-reptrack.app/android" />
      </Helmet>
      <header className="border-b border-border bg-background/90 pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex min-h-16 max-w-5xl items-center justify-between gap-2 px-4">
          <Link to="/" className="flex min-h-11 items-center gap-2 font-bold">
            <img src={sreptrackLogo} alt="" className="h-7 w-7 rounded-lg" />S-reptrack
          </Link>
          <div className="flex shrink-0 items-center gap-1"><LanguageSelector /><ThemeToggle /></div>
        </div>
      </header>
      <main>
        <section className="mx-auto max-w-4xl space-y-6 px-5 pb-2 pt-14 sm:pt-20">
          <p className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
            <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />{tx("Testeurs Android recherchés")}
          </p>
          <h1 className="max-w-3xl text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">{tx("Participez aux tests de S-reptrack sur Android")}</h1>
          <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground">{tx("S-reptrack vous aide à suivre vos reptiles, leurs repas, leur croissance et leur santé. Contribuez à préparer sa version Android avec vos retours d’utilisation.")}</p>
        </section>
        <AndroidSignup showPageLink={false} />
        <section className="border-y border-border bg-muted/30 px-5 py-12">
          <div className="mx-auto max-w-4xl">
            <h2 className="mb-8 text-2xl font-bold">{tx("Comment participer aux tests ?")}</h2>
            <ol className="grid gap-8 md:grid-cols-3">
              <li className="min-w-0 space-y-3"><ClipboardList className="h-6 w-6 text-primary" aria-hidden="true" /><h3 className="text-lg font-semibold">{tx("Inscrivez-vous")}</h3><p className="leading-relaxed text-muted-foreground">{tx("Laissez votre e-mail et choisissez de participer aux tests. Le modèle de votre téléphone nous aide à réunir des appareils variés.")}</p></li>
              <li className="min-w-0 space-y-3"><Smartphone className="h-6 w-6 text-primary" aria-hidden="true" /><h3 className="text-lg font-semibold">{tx("Recevez les instructions")}</h3><p className="leading-relaxed text-muted-foreground">{tx("Nous vous contacterons par e-mail lorsque les tests seront prêts, avec les instructions pour participer. Aucune date de sortie n’est annoncée.")}</p></li>
              <li className="min-w-0 space-y-3"><MessageSquare className="h-6 w-6 text-primary" aria-hidden="true" /><h3 className="text-lg font-semibold">{tx("Partagez vos retours")}</h3><p className="leading-relaxed text-muted-foreground">{tx("Essayez l’application dans votre quotidien et signalez les difficultés rencontrées : affichage, simplicité d’utilisation et fonctionnement sur votre téléphone.")}</p></li>
            </ol>
          </div>
        </section>
      </main>
      <footer className="border-t border-border px-5 py-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <nav className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <Link to="/" className="flex min-h-11 items-center text-primary">S-reptrack</Link>
          <Link to="/privacy" className="flex min-h-11 items-center">{t("landing.privacyPolicy")}</Link>
          <Link to="/terms" className="flex min-h-11 items-center">{t("landing.termsOfService")}</Link>
          <Link to="/support" className="flex min-h-11 items-center">{t("support.title")}</Link>
        </nav>
      </footer>
    </div>
  );
}