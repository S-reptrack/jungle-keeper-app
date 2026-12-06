import { type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Activity, CheckCircle2, Egg, ListChecks, Thermometer, Utensils } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDailyTasks } from "@/hooks/useDailyTasks";
import { dailyT, fill } from "@/lib/dailyI18n";

const MAX_ROWS = 4;

interface Row {
  key: string;
  to: string;
  label: string;
  detail?: string;
  badge?: ReactNode;
}

const Section = ({ icon, title, rows, moreTo, moreLabel }: { icon: ReactNode; title: string; rows: Row[]; moreTo: string; moreLabel: (n: number) => string }) => {
  if (rows.length === 0) return null;
  return (
    <section>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground mb-2">
        {icon}
        {title}
        <Badge variant="secondary" className="ml-auto">{rows.length}</Badge>
      </h3>
      <ul className="divide-y divide-border rounded-lg border border-border bg-background">
        {rows.slice(0, MAX_ROWS).map((row) => (
          <li key={row.key}>
            <Link to={row.to} className="flex min-h-[44px] items-center gap-3 px-3 py-2 hover:bg-muted/50 transition-colors">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-foreground">{row.label}</span>
                {row.detail && <span className="block truncate text-xs text-muted-foreground">{row.detail}</span>}
              </span>
              {row.badge}
            </Link>
          </li>
        ))}
        {rows.length > MAX_ROWS && (
          <li>
            <Link to={moreTo} className="flex min-h-[44px] items-center justify-center px-3 text-sm font-medium text-primary hover:bg-muted/50">
              {moreLabel(rows.length - MAX_ROWS)}
            </Link>
          </li>
        )}
      </ul>
    </section>
  );
};

/** Home panel: what needs attention today (meals, care, hatchings, terrariums). */
const TodayPanel = () => {
  const { t, i18n } = useTranslation();
  const d = dailyT(i18n.language);
  const { reptiles, meals, health, hatchings, terrariumAlerts, isLoading, isError } = useDailyTasks();

  if (isLoading || (!isError && reptiles.length === 0 && terrariumAlerts.length === 0)) return null;

  const dueBadge = (days: number) =>
    days < 0 ? (
      <Badge variant="destructive" className="shrink-0">{t("feedingSchedule.overdue", { days: Math.abs(days) })}</Badge>
    ) : days === 0 ? (
      <Badge className="shrink-0">{t("feedingSchedule.today")}</Badge>
    ) : (
      <Badge variant="secondary" className="shrink-0">{t("feedingSchedule.inDays", { days })}</Badge>
    );

  const more = (n: number) => fill(d.more, n);
  const nothing = meals.length + health.length + hatchings.length + terrariumAlerts.length === 0;
  const dateLabel = new Date().toLocaleDateString(i18n.language, { weekday: "long", day: "numeric", month: "long" });

  return (
    <Card className="mb-8 border-primary/20 bg-card">
      <CardContent className="p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-2xl font-bold text-foreground">{d.today}</h2>
            <p className="text-sm text-muted-foreground first-letter:uppercase">{dateLabel}</p>
          </div>
          <Button asChild variant={meals.length > 0 ? "default" : "outline"} className="min-h-[44px]">
            <Link to={meals.length > 0 ? "/bulk-feeding?due=1" : "/bulk-feeding"}>
              <ListChecks className="w-4 h-4 mr-2" />
              {d.logMeals}
            </Link>
          </Button>
        </div>

        {isError ? (
          <p className="text-sm text-destructive">{d.loadError}</p>
        ) : nothing ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
            {d.allGood}
          </p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            <Section
              icon={<Utensils className="w-4 h-4 text-primary" />}
              title={d.mealsDue}
              moreTo="/feedings-due"
              moreLabel={more}
              rows={meals.map((m) => ({ key: m.id, to: `/reptile/${m.id}?tab=feeding`, label: m.name, detail: m.species, badge: dueBadge(m.mealIn ?? 0) }))}
            />
            <Section
              icon={<Activity className="w-4 h-4 text-primary" />}
              title={d.health}
              moreTo="/health"
              moreLabel={more}
              rows={health.map((h) => ({ key: h.id, to: `/reptile/${h.reptileId}?tab=health`, label: h.name, detail: h.condition }))}
            />
            <Section
              icon={<Egg className="w-4 h-4 text-primary" />}
              title={d.hatch}
              moreTo="/reproduction"
              moreLabel={more}
              rows={hatchings.map((h) => ({ key: h.reptileId, to: `/reptile/${h.reptileId}?tab=reproduction`, label: h.name, badge: dueBadge(h.days) }))}
            />
            <Section
              icon={<Thermometer className="w-4 h-4 text-primary" />}
              title={d.terrAlerts}
              moreTo="/terrariums"
              moreLabel={more}
              rows={terrariumAlerts.map((a) => ({ key: a.id, to: `/terrariums?id=${a.id}`, label: a.name, detail: a.alerts.map((k) => d[k]).join(" · ") }))}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TodayPanel;
