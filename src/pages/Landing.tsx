import { tx } from "@/lib/uiText";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { 
  Nfc, 
  Calendar, 
  Heart, 
  TrendingUp, 
  Shield, 
  ChevronRight,
  Check,
  X,
  Crown,
  Mail,
  ArrowUpRight,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import ThemeToggle from "@/components/ThemeToggle";
import LanguageSelector from "@/components/LanguageSelector";
import sreptrackLogo from "@/assets/sreptrack-logo.png";
import appStoreFr from "@/assets/app-store-fr.svg.asset.json";
import appStoreEn from "@/assets/app-store-en.svg.asset.json";
import appStoreEs from "@/assets/app-store-es.svg.asset.json";
import appStoreDe from "@/assets/app-store-de.svg.asset.json";
import appStorePt from "@/assets/app-store-pt.svg.asset.json";
import appStoreNl from "@/assets/app-store-nl.svg.asset.json";
import appStorePl from "@/assets/app-store-pl.svg.asset.json";
import appStoreJa from "@/assets/app-store-ja.svg.asset.json";
import appStoreZh from "@/assets/app-store-zh.svg.asset.json";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { Link } from "react-router-dom";
import SEO from "@/components/SEO";
import AndroidSignup from "@/components/AndroidSignup";

const Landing = () => {
  const { t, i18n } = useTranslation();
  const appStoreBadges = { fr: appStoreFr, en: appStoreEn, es: appStoreEs, de: appStoreDe, pt: appStorePt, nl: appStoreNl, pl: appStorePl, ja: appStoreJa, zh: appStoreZh };
  const appStoreBadge = appStoreBadges[i18n.language.slice(0, 2) as keyof typeof appStoreBadges] ?? appStoreFr;
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { isAdmin, loading: roleLoading } = useUserRole();

  useEffect(() => {
    if (!authLoading && !roleLoading && user && isAdmin) {
      navigate("/admin", { replace: true });
    }
  }, [user, isAdmin, authLoading, roleLoading, navigate]);

  const features = [
    { icon: Nfc, title: t("landing.featureNfcTitle"), description: t("landing.featureNfcDescription"), annotation: tx("Uniquement sur l’App Store") },
    { icon: Calendar, title: t("landing.featureFeedingTitle"), description: t("landing.featureFeedingDescription") },
    { icon: Heart, title: t("landing.featureHealthTitle"), description: t("landing.featureHealthDescription") },
    { icon: TrendingUp, title: t("landing.featureReproTitle"), description: t("landing.featureReproDescription") },
    { icon: Shield, title: t("landing.featureCitesTitle"), description: t("landing.featureCitesDescription") },
  ];

  const extras = [
    t("landing.featureWeight"),
    t("landing.featureMorphs"),
    t("landing.featureExport"),
    t("landing.featureDarkMode"),
    t("landing.featureLanguages"),
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={tx("S-reptrack — Gestion d'élevage de reptiles : suivi pro avec NFC")}
        description={tx("Application professionnelle pour éleveurs de reptiles : nourrissage, reproduction, santé, poids, NFC, CITES. Serpents, geckos, pythons, boas. Gratuit jusqu'à 5 reptiles.")}
        canonical="/"
        keywords={tx("élevage reptiles, gestion reptiles, suivi serpent, gecko léopard, python regius, boa, NFC reptile, CITES, morph, reproduction reptile, application terrariophilie")}
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: "S-reptrack",
            applicationCategory: "UtilitiesApplication",
            operatingSystem: "Web, Android, iOS",
            offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
            url: "https://s-reptrack.app",
            image: "https://s-reptrack.app/icon-512.png",
          },
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "S-reptrack",
            url: "https://s-reptrack.app",
            logo: "https://s-reptrack.app/icon-512.png",
            email: "contact@s-reptrack.app",
            sameAs: ["https://s-reptrack.app"],
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: [
              {
                "@type": "Question",
                name: "S-reptrack est-elle gratuite ?",
                acceptedAnswer: { "@type": "Answer", text: "Oui, S-reptrack est gratuite jusqu'à 5 reptiles. L'abonnement Premium à 5,99€/mois permet un nombre illimité de reptiles et débloque toutes les fonctionnalités avancées." },
              },
              {
                "@type": "Question",
                name: "Quelles espèces de reptiles sont prises en charge ?",
                acceptedAnswer: { "@type": "Answer", text: "Toutes : serpents (python regius, boa, etc.), lézards (gecko léopard, pogona, etc.), tortues, avec base CITES intégrée et calculateur génétique de morphs." },
              },
              {
                "@type": "Question",
                name: "Comment fonctionne le NFC ?",
                acceptedAnswer: { "@type": "Answer", text: "Chaque reptile peut être lié à un tag NFC (NTAG213/215/216). Un simple scan permet d'accéder à sa fiche complète depuis l'app mobile." },
              },
              {
                "@type": "Question",
                name: "Mes données sont-elles sécurisées ?",
                acceptedAnswer: { "@type": "Answer", text: "Oui. Vos données sont chiffrées et stockées sur des serveurs européens. Aucun partage tiers, conformité RGPD." },
              },
            ],
          },
        ]}
      />
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border pt-[env(safe-area-inset-top)]">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={sreptrackLogo} alt="S-reptrack" className="w-7 h-7 rounded-lg" />
            <span className="font-bold text-lg text-foreground">S-reptrack</span>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSelector />
            <ThemeToggle />
            <Button asChild size="sm">
              <Link to="/auth">{t("landing.login")}</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-28 pb-16 px-4 text-center" style={{ paddingTop: 'calc(7rem + env(safe-area-inset-top))' }}>
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="w-16 h-16 mx-auto bg-primary/10 rounded-2xl flex items-center justify-center">
            <img src={sreptrackLogo} alt="S-reptrack" className="w-10 h-10 rounded-xl" />
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-foreground leading-tight">
            {t("landing.heroTitle")}{" "}
            <span className="text-primary">{t("landing.heroTitleHighlight")}</span>{" "}
            {t("landing.heroTitleEnd")}
          </h1>
          <p className="text-lg text-muted-foreground max-w-lg mx-auto">
            {t("landing.heroDescription")}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild size="lg" className="text-base px-8">
              <Link to="/auth">
                {t("landing.startFree")}
                <ChevronRight className="w-5 h-5 ml-1" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}>
              {t("landing.discoverFeatures")}
            </Button>
          </div>
          <div className="flex flex-col items-center gap-3 pt-2">
            <img
              src={appStoreBadge.url}
              alt={tx("Disponible sur l’App Store pour iPhone et iPad")}
              className="h-12 w-auto max-w-full"
            />
            <p className="text-sm text-muted-foreground">{tx("Disponible sur l’App Store pour iPhone et iPad")}</p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 px-4 bg-muted/30">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground text-center mb-10">
            {t("landing.featuresTitle")}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((feature, i) => (
              <Card key={i} className="border-0 shadow-md bg-card">
                <CardContent className="p-5">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-3">
                    <feature.icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">{feature.title}</h3>
                  {feature.annotation && (
                    <p className="mb-2 inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{feature.annotation}</p>
                  )}
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <AndroidSignup />

      {/* Extras + Pricing */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">
              {t("landing.forBreedersTitle")}
            </h2>
            <ul className="space-y-3">
              {extras.map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-foreground">
                  <Check className="w-4 h-4 text-primary flex-shrink-0" />
                  <span className="text-sm">{item}</span>
                </li>
              ))}
            </ul>
            <Link to="/morphs" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline">
              {tx("Calculateur génétique de reptiles")}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="bg-gradient-to-br from-primary/15 to-primary/5 rounded-2xl p-8 text-center space-y-4">
            <p className="text-sm text-muted-foreground">{t("landing.premiumSubscription")}</p>
            <div className="flex items-baseline justify-center gap-1">
              <span className="text-4xl font-bold text-foreground">5,99€</span>
              <span className="text-muted-foreground">{t("landing.perMonth")}</span>
            </div>
            <p className="text-sm text-muted-foreground">{t("landing.yearlyOffer")}</p>
            <Button asChild size="lg" className="w-full">
              <Link to="/auth">{t("landing.tryFree")}</Link>
            </Button>
            <p className="text-xs text-muted-foreground">{t("landing.securePayment")}</p>
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="py-16 px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground text-center mb-2">
            {t("landing.comparisonTitle") || "Gratuit vs Premium"}
          </h2>
          <p className="text-center text-muted-foreground mb-8">
            {t("landing.comparisonSubtitle") || "Comparez les deux offres et choisissez celle qui vous convient"}
          </p>
          <div className="rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/50">
                  <th className="text-left p-4 font-semibold text-foreground">{t("landing.feature") || "Fonctionnalité"}</th>
                  <th className="text-center p-4 font-semibold text-foreground">{t("landing.free") || "🆓 Gratuit"}</th>
                  <th className="text-center p-4 font-semibold text-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Crown className="w-4 h-4 text-amber-500" />
                      Premium
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {[
                  { feature: t("landing.compareReptiles") || "Nombre de reptiles", free: "5 max", premium: "♾️" },
                  { feature: t("landing.compareFeeding") || "Suivi alimentation", free: true, premium: true },
                  { feature: t("landing.compareWeight") || "Poids actuel", free: true, premium: true },
                  { feature: t("landing.compareWeightHistory") || "Historique de poids", free: false, premium: true },
                  { feature: t("landing.compareNFC") || "Scanner NFC", free: true, premium: true },
                  { feature: t("landing.compareProfilePhoto") || "Photo de profil", free: true, premium: true },
                  { feature: t("landing.comparePhotoHistory") || "Historique photos", free: false, premium: true },
                  { feature: t("landing.compareShedding") || "Suivi mues & selles", free: false, premium: true },
                  { feature: t("landing.compareReproduction") || "Suivi reproduction", free: false, premium: true },
                  { feature: t("landing.compareHealth") || "Suivi santé", free: false, premium: true },
                  { feature: t("landing.compareGenealogy") || "Généalogie", free: false, premium: true },
                  { feature: t("landing.compareAnalytics") || "Analytiques avancées", free: false, premium: true },
                  { feature: t("landing.compareExport") || "Export de données", free: false, premium: true },
                  { feature: t("landing.compareTransfer") || "Transfert d'animaux", free: false, premium: true },
                  { feature: t("landing.compareSale") || "Mise en vente", free: false, premium: true },
                  { feature: t("landing.compareMorphCalculator") || "Calculateur génétique", free: false, premium: true },
                ].map((row, i) => (
                  <tr key={i} className="hover:bg-muted/30 transition-colors">
                    <td className="p-4 text-foreground">{row.feature}</td>
                    <td className="p-4 text-center">
                      {typeof row.free === "string" ? (
                        <span className="text-muted-foreground font-medium">{row.free}</span>
                      ) : row.free ? (
                        <Check className="w-5 h-5 text-primary mx-auto" />
                      ) : (
                        <X className="w-5 h-5 text-muted-foreground/40 mx-auto" />
                      )}
                    </td>
                    <td className="p-4 text-center">
                      {typeof row.premium === "string" ? (
                        <span className="text-primary font-bold">{row.premium}</span>
                      ) : row.premium ? (
                        <Check className="w-5 h-5 text-primary mx-auto" />
                      ) : (
                        <X className="w-5 h-5 text-muted-foreground/40 mx-auto" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 text-center">
            <Button asChild size="lg" className="text-base px-8">
              <Link to="/auth">
                <Crown className="w-5 h-5 mr-2" />
                {t("landing.startFree") || "Commencer gratuitement"}
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-2xl mx-auto text-center space-y-4">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">
            {t("landing.ctaTitle")}
          </h2>
          <p className="text-muted-foreground">
            {t("landing.ctaDescription")}
          </p>
          <Button asChild size="lg" className="text-base px-10">
            <Link to="/auth">
              {t("landing.ctaButton")}
              <ChevronRight className="w-5 h-5 ml-1" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Support / Contact Section */}
      <section id="support" aria-labelledby="support-title" className="border-t border-border bg-secondary/30 px-5 py-12 sm:py-16">
        <div className="max-w-5xl mx-auto grid gap-8 md:grid-cols-2 md:gap-12 md:items-center">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-primary">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{t("landing.supportEyebrow")}</span>
            </div>
            <h2 id="support-title" className="text-3xl font-bold text-foreground leading-tight tracking-normal">
              {t("landing.supportTitle")}
            </h2>
            <p className="text-muted-foreground leading-relaxed max-w-md">
              {t("landing.supportDescription")}
            </p>
          </div>
          <div className="border-t md:border-t-0 md:border-l border-border pt-6 md:pt-0 md:pl-10 space-y-5 min-w-0">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 shrink-0 rounded-lg bg-accent/15 text-accent-foreground flex items-center justify-center">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">{t("landing.supportEmail")}</p>
            </div>
            <a href="mailto:contact@s-reptrack.app" className="block text-lg sm:text-xl font-semibold text-primary break-all underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm">
              contact@s-reptrack.app
            </a>
            <Button asChild variant="outline" className="min-h-11 bg-background gap-3">
              <a href="mailto:contact@s-reptrack.app">
                {t("landing.supportWrite")}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-6 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src={sreptrackLogo} alt="S-reptrack" className="w-5 h-5 rounded" />
            <span className="font-semibold text-sm text-foreground">S-reptrack</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <button onClick={() => navigate("/privacy")} className="hover:text-foreground transition-colors">
              {t("landing.privacyPolicy")}
            </button>
            <button onClick={() => navigate("/terms")} className="hover:text-foreground transition-colors">
              {t("landing.termsOfService")}
            </button>
            <button onClick={() => navigate("/legal")} className="hover:text-foreground transition-colors">
              {t("landing.legalNotice")}
            </button>
            <a href="mailto:contact@s-reptrack.app" className="hover:text-foreground transition-colors">
              Contact
            </a>
            <span>© 2025 S-reptrack</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
