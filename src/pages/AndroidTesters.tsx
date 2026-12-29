import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";
import { Smartphone, MessageSquare, ClipboardList } from "lucide-react";
import LanguageSelector from "@/components/LanguageSelector";
import ThemeToggle from "@/components/ThemeToggle";
import AndroidSignup from "@/components/AndroidSignup";
import AndroidConfirm from "@/components/AndroidConfirm";
import { tx } from "@/lib/uiText";
import { isNativeAndroid, isNativeIOS } from "@/lib/platformUtils";
import sreptrackLogo from "@/assets/sreptrack-logo.png";

export default function AndroidTesters() {
  const { t, i18n } = useTranslation();
  const language = i18n.language.slice(0, 2);
  const locale = ({ fr: "fr_FR", en: "en_US", es: "es_ES", de: "de_DE", pt: "pt_PT", nl: "nl_NL", pl: "pl_PL", ja: "ja_JP", zh: "zh_CN" } as Record<string, string>)[language] ?? "fr_FR";
  const title = `${tx("Testeurs Android : application de suivi des reptiles")} | S-reptrack`;
  const description = tx("Participez aux tests Android de S-reptrack, l’application de suivi des reptiles. Inscrivez-vous pour partager vos retours ou être prévenu de sa sortie.");
  const [confirmToken] = useState(() => window.location.hash.match(/^#confirm=([0-9a-f]{64})$/)?.[1]);
  useEffect(() => {
    // Keep the secret out of the address bar once it has been read.
    if (confirmToken) window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
  }, [confirmToken]);
  useEffect(() => {
    // Helmet owns only tagged nodes; temporarily remove static fallbacks for
    // this page's overridden tags, and restore them when leaving /android.
    const selectors = ["name=title", "name=description", "name=twitter:title", "name=twitter:description", "name=twitter:url", "property=og:title", "property=og:description", "property=og:url", "property=og:type", "property=og:locale", "property=og:locale:alternate"];
    const fallbacks = selectors.flatMap((selector) => {
      const [attribute, value] = selector.split("=");
      return Array.from(document.head.querySelectorAll(`meta[${attribute}="${value}"]:not([data-rh])`));
    });
    // The website has one language-selectable URL, not separate locale URLs.
    fallbacks.push(...Array.from(document.head.querySelectorAll('link[hreflang]:not([data-rh])')));
    fallbacks.forEach((node) => node.remove());
    return () => { fallbacks.forEach((node) => document.head.appendChild(node)); };
  }, []);
  if (isNativeAndroid() || isNativeIOS()) return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet htmlAttributes={{ lang: language }}>
        <title>{title}</title>
        <meta name="title" content={title} />
        <meta name="description" content={description} />
        <link rel="canonical" href="https://s-reptrack.app/android" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content="https://s-reptrack.app/android" />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content={locale} />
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
        {confirmToken && <AndroidConfirm token={confirmToken} />}
        <section className="mx-auto max-w-4xl space-y-6 px-5 pb-2 pt-14 sm:pt-20">
          <p className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
            <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />{tx("Testeurs Android recherchés")}
          </p>
          <h1 className="max-w-3xl text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">{tx("Participez aux tests de S-reptrack sur Android")}</h1>
          <p className="max-w-3xl text-lg leading-relaxed text-muted-foreground">{tx("S-reptrack vous aide à suivre vos reptiles, leurs repas, leur croissance et leur santé. Contribuez à préparer sa version Android avec vos retours d’utilisation.")}</p>
          <a href="#android-email" className="inline-flex min-h-11 items-center rounded-md bg-primary px-6 py-3 font-semibold text-primary-foreground">{tx("Rejoindre les tests Android")}</a>
        </section>
        <AndroidSignup showPageLink={false} />
        <section className="mx-auto grid max-w-4xl gap-8 px-5 pb-12 md:grid-cols-2">
          <div className="min-w-0 space-y-3">
            <h2 className="text-2xl font-bold">{tx("Qui peut devenir testeur Android ?")}</h2>
            <p className="leading-relaxed text-muted-foreground">{tx("Vous suivez un premier reptile ou un élevage ? Votre expérience nous intéresse. Le modèle de téléphone est facultatif : indiquez-le si vous le connaissez pour nous aider à varier les appareils testés.")}</p>
          </div>
          <div className="min-w-0 space-y-3">
            <h2 className="text-2xl font-bold">{tx("Quels retours nous aideront ?")}</h2>
            <p className="leading-relaxed text-muted-foreground">{tx("L’ajout d’un reptile, la saisie d’un repas et le suivi du poids ou de la santé sont des exemples de parcours à essayer. Dites-nous ce qui est clair, ce qui vous bloque et ce qui s’affiche mal sur votre téléphone.")}</p>
          </div>
        </section>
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