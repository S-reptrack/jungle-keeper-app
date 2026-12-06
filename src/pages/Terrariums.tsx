import { useMemo, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Plus, Thermometer } from "lucide-react";
import Navigation from "@/components/Navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useFormerTesterLock } from "@/hooks/useFormerTesterLock";
import { PremiumFeatureGate } from "@/components/PremiumFeatureGate";
import TerrariumFormDialog from "@/components/TerrariumFormDialog";
import TerrariumDetail from "@/components/TerrariumDetail";
import { latestTerrariumMeasures, readingAlerts } from "@/lib/dailyTasks";
import { dailyT } from "@/lib/dailyI18n";

const TerrariumsContent = () => {
  const { t, i18n } = useTranslation();
  const d = dailyT(i18n.language);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { filterVisible } = useFormerTesterLock();
  const [params, setParams] = useSearchParams();
  const selectedId = params.get("id");
  const [createOpen, setCreateOpen] = useState(false);

  const select = (id: string | null) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (id) next.set("id", id); else next.delete("id");
      return next;
    });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["terrariums", "list", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const [terrRes, animalsRes] = await Promise.all([
        supabase.from("terrariums").select("*").eq("user_id", user!.id).order("name"),
        supabase.from("reptiles").select("id, name, species, terrarium_id").eq("user_id", user!.id).in("status", ["active", "for_sale"]).order("name"),
      ]);
      if (terrRes.error) throw terrRes.error;
      if (animalsRes.error) throw animalsRes.error;
      const readings = await Promise.all(
        terrRes.data.map(async (terr) => {
          const { data, error } = await supabase.from("terrarium_readings").select("measured_at, temp_hot, temp_cold, humidity, uvb_index")
            .eq("terrarium_id", terr.id).order("measured_at", { ascending: false });
          if (error) throw error;
          return data || [];
        }),
      );
      return {
        terrariums: terrRes.data.map((terr, i) => ({
          ...terr,
          last: readings[i][0] || null,
          latestMeasures: latestTerrariumMeasures(readings[i]),
        })),
        animals: animalsRes.data,
      };
    },
  });

  const animals = useMemo(() => filterVisible(data?.animals || []), [data, filterVisible]);
  const terrariumNames = useMemo(() => new Map((data?.terrariums || []).map((x) => [x.id, x.name])), [data]);
  const selected = data?.terrariums.find((x) => x.id === selectedId) || null;

  return (
    <main className="max-w-3xl mx-auto px-4 py-8 md:mt-16" style={{ paddingBottom: "calc(7rem + env(safe-area-inset-bottom))" }}>
      <Button variant="ghost" onClick={() => (selectedId ? select(null) : navigate("/dashboard"))} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" />
        {t("common.back")}
      </Button>

      {isLoading ? (
        <p className="text-center py-12 text-muted-foreground">{t("common.loading")}</p>
      ) : isError ? (
        <p className="text-center py-12 text-destructive">{d.error}</p>
      ) : selected ? (
        <TerrariumDetail terrarium={selected} animals={animals} terrariumNames={terrariumNames} onDeleted={() => select(null)} />
      ) : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">{d.terrariums}</h1>
              <p className="text-muted-foreground">{d.terrDesc}</p>
            </div>
            <Button className="min-h-[44px]" onClick={() => setCreateOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              {d.addTerr}
            </Button>
          </div>

          {data!.terrariums.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-border rounded-lg">
              <Thermometer className="w-10 h-10 mx-auto mb-3 text-primary" />
              <p className="text-muted-foreground">{d.noTerr}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {data!.terrariums.map((terr) => {
                const alerts = readingAlerts(terr.latestMeasures, terr);
                const housed = animals.filter((a) => a.terrarium_id === terr.id);
                return (
                  <Card key={terr.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => select(terr.id)}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="min-w-0 text-lg font-semibold text-foreground break-words">{terr.name}</h2>
                        <div className="flex flex-wrap justify-end gap-1">
                          {alerts.map((a) => <Badge key={a} variant="destructive">{d[a]}</Badge>)}
                        </div>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {terr.last
                          ? `${d.lastReading} : ${[
                              terr.last.temp_hot !== null && `${terr.last.temp_hot} °C`,
                              terr.last.temp_cold !== null && `${terr.last.temp_cold} °C`,
                              terr.last.humidity !== null && `${terr.last.humidity} %`,
                              terr.last.uvb_index !== null && `UVB ${terr.last.uvb_index}`,
                            ].filter(Boolean).join(" · ")} — ${new Date(terr.last.measured_at).toLocaleDateString(i18n.language, { day: "numeric", month: "short" })}`
                          : d.noReading}
                      </p>
                      {housed.length > 0 && (
                        <p className="mt-1 text-sm text-foreground truncate">{housed.map((a) => a.name).join(", ")}</p>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      <TerrariumFormDialog open={createOpen} onOpenChange={setCreateOpen} />
    </main>
  );
};

const Terrariums = () => {
  const { t, i18n } = useTranslation();
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center">{t("common.loading")}</div>;
  if (!user) return <Navigate to="/welcome" replace />;
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <PremiumFeatureGate featureName={dailyT(i18n.language).terrariums}>
        <TerrariumsContent />
      </PremiumFeatureGate>
    </div>
  );
};

export default Terrariums;
