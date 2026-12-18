import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";
import { ArrowRight, Dna, Layers, Percent, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import LanguageSelector from "@/components/LanguageSelector";
import ThemeToggle from "@/components/ThemeToggle";
import { tx } from "@/lib/uiText";
import sreptrackLogo from "@/assets/sreptrack-logo.png";

export default function Morphs() {
  const { t } = useTranslation();
  const title = tx("Calculateur génétique de reptiles | S-reptrack");
  const description = tx("Préparez vos projets de reproduction : explorez les gènes des parents et les probabilités de morphs avec le calculateur génétique Premium de S-reptrack.");
  const url = "https://s-reptrack.app/morphs";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="website" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
      </Helmet>

      <header className="border-b border-border bg-background/90 pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex min-h-16 max-w-5xl items-center justify-between gap-2 px-4">
          <Link to="/" className="flex min-h-11 items-center gap-2 font-bold">
            <img src={sreptrackLogo} alt="" className="h-7 w-7 rounded-lg" />
            S-reptrack
          </Link>
          <div className="flex shrink-0 items-center gap-1">
            <LanguageSelector />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-5xl px-5 py-14 sm:py-20">
          <div className="grid items-center gap-10 md:grid-cols-[1.4fr_1fr]">
            <div className="min-w-0 space-y-6">
              <p className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
                <Dna className="h-4 w-4" aria-hidden="true" />
                {tx("Génétique & reproduction")}
              </p>
              <h1 className="text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">{tx("Calculateur génétique de reptiles")}</h1>
              <p className="text-lg leading-relaxed text-muted-foreground">{description}</p>
              <Button asChild size="lg" className="min-h-11 max-w-full whitespace-normal">
                <Link to="/auth?mode=signup">{t("auth.signup")}<ArrowRight className="ml-2 h-4 w-4 shrink-0" aria-hidden="true" /></Link>
              </Button>
              <p className="text-sm text-muted-foreground">{tx("La présentation est publique. Le calculateur est réservé aux comptes Premium.")}</p>
            </div>
            <aside className="min-w-0 rounded-2xl border border-primary/20 bg-primary/5 p-6 sm:p-8">
              <Dna className="mb-6 h-12 w-12 text-primary" aria-hidden="true" />
              <h2 className="mb-5 text-xl font-bold">{tx("Du choix des parents aux résultats")}</h2>
              <ol className="space-y-5">
                {[tx("Choisissez une espèce et les deux parents."), tx("Renseignez les gènes et leur statut."), tx("Consultez les morphs possibles et leurs probabilités.")].map((step, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{index + 1}</span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </aside>
          </div>
        </section>

        <section className="border-y border-border bg-muted/30 px-5 py-12">
          <div className="mx-auto max-w-5xl">
            <h2 className="mb-8 text-2xl font-bold">{tx("Un outil pour préparer vos accouplements")}</h2>
            <div className="grid gap-6 md:grid-cols-3">
              <article className="min-w-0 space-y-3">
                <Layers className="h-6 w-6 text-primary" aria-hidden="true" />
                <h3 className="text-lg font-semibold">{tx("Gènes des parents")}</h3>
                <p className="leading-relaxed text-muted-foreground">{tx("Sélectionnez vos animaux enregistrés ou configurez les parents manuellement, avec les gènes disponibles pour l'espèce.")}</p>
              </article>
              <article className="min-w-0 space-y-3">
                <Percent className="h-6 w-6 text-primary" aria-hidden="true" />
                <h3 className="text-lg font-semibold">{tx("Probabilités de morphs")}</h3>
                <p className="leading-relaxed text-muted-foreground">{tx("Comparez les combinaisons génétiques possibles et leur probabilité théorique pour la descendance.")}</p>
              </article>
              <article className="min-w-0 space-y-3">
                <ShieldCheck className="h-6 w-6 text-primary" aria-hidden="true" />
                <h3 className="text-lg font-semibold">{tx("Des résultats à interpréter")}</h3>
                <p className="leading-relaxed text-muted-foreground">{tx("Les probabilités ne garantissent pas le résultat d'une ponte. Elles dépendent des gènes renseignés et ne remplacent pas une identification génétique.")}</p>
              </article>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl space-y-5 px-5 py-12">
          <h2 className="text-2xl font-bold">{tx("Quelles espèces sont concernées ?")}</h2>
          <p className="max-w-3xl leading-relaxed text-muted-foreground">{tx("Le calculateur propose une base par espèce : Python regius, Boa imperator et d'autres serpents, lézards et tortues. Les gènes disponibles varient selon l'espèce ; toutes les phases ne sont pas modélisées.")}</p>
          <div className="flex flex-wrap gap-2 text-sm">
            {["Python regius", "Boa imperator", "Pantherophis guttatus"].map((species) => <span key={species} className="rounded-lg border border-border bg-card px-3 py-2 italic">{species}</span>)}
          </div>
        </section>

        <section className="mx-auto mb-12 max-w-5xl px-5">
          <div className="rounded-2xl bg-primary/10 p-6 sm:p-10">
            <h2 className="mb-3 text-2xl font-bold">{tx("Retrouvez le calculateur dans Premium")}</h2>
            <p className="mb-6 max-w-2xl leading-relaxed text-muted-foreground">{tx("Créez votre compte pour organiser votre élevage, puis découvrez les fonctionnalités Premium et les conditions de l'abonnement.")}</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg"><Link to="/auth?mode=signup">{t("auth.signup")}</Link></Button>
              <Button asChild size="lg" variant="outline"><Link to="/upgrade">{tx("Découvrir Premium")}</Link></Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border px-5 py-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <Link to="/" className="flex min-h-11 items-center text-primary">S-reptrack</Link>
          <Link to="/privacy" className="flex min-h-11 items-center">{t("landing.privacyPolicy")}</Link>
          <Link to="/terms" className="flex min-h-11 items-center">{t("landing.termsOfService")}</Link>
          <Link to="/support" className="flex min-h-11 items-center">{t("support.title")}</Link>
        </nav>
      </footer>
    </div>
  );
}