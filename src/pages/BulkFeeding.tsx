import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ArrowLeft, Search } from "lucide-react";
import { toast } from "sonner";
import Navigation from "@/components/Navigation";
import FoodTypePicker from "@/components/FoodTypePicker";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useDailyTasks } from "@/hooks/useDailyTasks";
import { getCommonAllowedFoodTypes, type FoodType } from "@/data/speciesDiets";
import { buildBulkFeedingRows } from "@/lib/dailyTasks";
import { dailyT, fill } from "@/lib/dailyI18n";
import { cn } from "@/lib/utils";

const PREY_TYPES = ["rat", "mouse", "rabbit", "insect", "fish", "crustacean", "wholePrey"];
const todayStr = () => format(new Date(), "yyyy-MM-dd");

const BulkFeeding = () => {
  const { t, i18n } = useTranslation();
  const d = dailyT(i18n.language);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [params] = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const { reptiles, isLoading, isError } = useDailyTasks();

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [preselectDone, setPreselectDone] = useState(false);
  const [search, setSearch] = useState("");
  const [rodentType, setRodentType] = useState("");
  const [rodentStage, setRodentStage] = useState("");
  const [refused, setRefused] = useState(false);
  const [quantity, setQuantity] = useState("1");
  const [feedingDate, setFeedingDate] = useState(todayStr());
  const [preyState, setPreyState] = useState<"live" | "dead">("dead");
  const [calcium, setCalcium] = useState(false);
  const [vitamins, setVitamins] = useState(false);
  const [notes, setNotes] = useState("");

  const dueIds = useMemo(() => reptiles.filter((r) => r.mealIn !== null && r.mealIn <= 0).map((r) => r.id), [reptiles]);

  // Coming from the home panel: tick the animals that are due, once.
  useEffect(() => {
    if (preselectDone || isLoading || !user) return;
    if (params.get("due") === "1") setSelected(new Set(dueIds));
    setPreselectDone(true);
  }, [preselectDone, isLoading, user, params, dueIds]);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? reptiles.filter((r) => `${r.name} ${r.species}`.toLowerCase().includes(q)) : reptiles;
  }, [reptiles, search]);

  // Foods every selected species can eat; an empty intersection stays empty.
  const allowedFoods = useMemo<FoodType[]>(() => {
    const chosen = reptiles.filter((r) => selected.has(r.id));
    return getCommonAllowedFoodTypes(chosen.map((r) => r.species));
  }, [reptiles, selected]);

  useEffect(() => {
    if (rodentType && !allowedFoods.includes(rodentType as FoodType)) {
      setRodentType("");
      setRodentStage("");
    }
  }, [allowedFoods, rodentType]);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });

  const save = useMutation({
    mutationFn: async () => {
      const rows = buildBulkFeedingRows(
        [...selected],
        user!.id,
        { rodentType, rodentStage, quantity: Number(quantity), feedingDate, preyState, calcium, vitamins, refused, notes },
        t("feeding.refused", "Alimentation refusée"),
      );
      const { error } = await supabase.from("feedings").insert(rows);
      if (error) throw error;
      return rows.length;
    },
    onSuccess: (count) => {
      queryClient.invalidateQueries({ queryKey: ["daily-tasks"] });
      toast.success(fill(d.bulkSaved, count));
      navigate("/dashboard");
    },
    onError: () => toast.error(t("addFeeding.error")),
  });

  const submit = () => {
    if (selected.size === 0) return toast.error(d.pickAnimal);
    if (allowedFoods.length === 0) return toast.error(d.noCommonFood);
    if (!rodentType || !rodentStage) return toast.error(d.pickFood);
    const qty = Number(quantity);
    if (!refused && (!Number.isFinite(qty) || qty < 1)) return toast.error(t("addFeeding.quantity"));
    if (!feedingDate || feedingDate > todayStr()) return toast.error(t("addFeeding.selectDate"));
    save.mutate();
  };

  if (authLoading) return <div className="min-h-screen flex items-center justify-center">{t("common.loading")}</div>;
  if (!user) return <Navigate to="/welcome" replace />;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="max-w-3xl mx-auto px-4 py-8 md:mt-16" style={{ paddingBottom: "calc(7rem + env(safe-area-inset-bottom))" }}>
        <Button variant="ghost" onClick={() => navigate("/dashboard")} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("common.back")}
        </Button>
        <h1 className="text-3xl font-bold text-foreground mb-2">{d.logMeals}</h1>
        <p className="text-muted-foreground mb-6">{d.bulkDesc}</p>

        {isLoading ? (
          <p className="text-center py-12 text-muted-foreground">{t("common.loading")}</p>
        ) : isError ? (
          <p className="text-center py-12 text-destructive">{d.loadError}</p>
        ) : reptiles.length === 0 ? (
          <p className="text-center py-12 border border-dashed border-border rounded-lg text-muted-foreground">{d.noAnimals}</p>
        ) : (
          <div className="space-y-6">
            <Card>
              <CardContent className="p-4 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Button type="button" size="sm" variant="outline" className="min-h-[44px]" onClick={() => setSelected(new Set(dueIds))}>
                    {d.selDue} ({dueIds.length})
                  </Button>
                  <Button type="button" size="sm" variant="outline" className="min-h-[44px]" onClick={() => setSelected(new Set(shown.map((r) => r.id)))}>
                    {d.selAll}
                  </Button>
                  <Button type="button" size="sm" variant="outline" className="min-h-[44px]" onClick={() => setSelected(new Set())}>
                    {d.selNone}
                  </Button>
                  <span className="ml-auto text-sm font-medium text-primary">{fill(d.selected, selected.size)}</span>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={d.search} aria-label={d.search} className="pl-9 text-base" />
                </div>
                <ul className="max-h-80 overflow-y-auto divide-y divide-border rounded-lg border border-border">
                  {shown.map((r) => (
                    <li key={r.id}>
                      <label className="flex min-h-[48px] cursor-pointer items-center gap-3 px-3 py-2 hover:bg-muted/50">
                        <Checkbox checked={selected.has(r.id)} onCheckedChange={() => toggle(r.id)} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-foreground">{r.name}</span>
                          <span className="block truncate text-xs text-muted-foreground">{r.species}</span>
                        </span>
                        {r.mealIn !== null && r.mealIn < 0 && (
                          <Badge variant="destructive" className="shrink-0">{t("feedingSchedule.overdue", { days: Math.abs(r.mealIn) })}</Badge>
                        )}
                        {r.mealIn === 0 && <Badge className="shrink-0">{t("feedingSchedule.today")}</Badge>}
                      </label>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 space-y-4">
                <div className="space-y-2">
                  <Label>{t("feeding.foodType", "Type d'aliment")}</Label>
                  <FoodTypePicker
                    allowedFoods={allowedFoods}
                    selectedType={rodentType}
                    selectedStage={rodentStage}
                    onSelect={(type, stage) => {
                      setRodentType(type);
                      setRodentStage(stage);
                    }}
                  />
                  {selected.size > 0 && allowedFoods.length === 0 && (
                    <p role="alert" className="text-sm text-destructive">{d.noCommonFood}</p>
                  )}
                </div>

                <label className="flex cursor-pointer items-center gap-3 rounded-md border border-destructive/30 p-3">
                  <Checkbox checked={refused} onCheckedChange={(v) => setRefused(v === true)} />
                  <span>
                    <span className="block font-medium text-destructive">🚫 {t("feeding.refused", "Alimentation refusée")}</span>
                    <span className="block text-xs text-muted-foreground">{t("feeding.refusedDescription", "L'animal a refusé de manger")}</span>
                  </span>
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  {!refused && (
                    <div className="space-y-2">
                      <Label htmlFor="bulk-qty">{t("addFeeding.quantity")}</Label>
                      <Input id="bulk-qty" type="number" inputMode="numeric" min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} className="text-base" />
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="bulk-date">{t("addFeeding.feedingDate")}</Label>
                    <Input id="bulk-date" type="date" max={todayStr()} value={feedingDate} onChange={(e) => setFeedingDate(e.target.value)} className="text-base" />
                  </div>
                </div>

                {PREY_TYPES.includes(rodentType) && (
                  <div className="space-y-2">
                    <Label>{t("feeding.preyState", "État de la proie")}</Label>
                    <div className="flex flex-wrap gap-3">
                      {(["dead", "live"] as const).map((state) => (
                        <button
                          key={state}
                          type="button"
                          onClick={() => setPreyState(state)}
                          className={cn(
                            "min-h-[44px] rounded-md border px-3 py-2 text-sm transition-colors",
                            preyState === state ? "border-primary bg-primary/10 text-primary font-medium" : "border-border text-muted-foreground hover:border-primary/50",
                          )}
                        >
                          {state === "dead" ? `⚫ ${t("feeding.dead", "Mort / Décongelé")}` : `🟢 ${t("feeding.live", "Vivant")}`}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {!refused && (
                  <div className="flex gap-6">
                    <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm">
                      <Checkbox checked={calcium} onCheckedChange={(v) => setCalcium(v === true)} />
                      {t("feeding.calcium", "Calcium")}
                    </label>
                    <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm">
                      <Checkbox checked={vitamins} onCheckedChange={(v) => setVitamins(v === true)} />
                      {t("feeding.vitamins", "Vitamines")}
                    </label>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="bulk-notes">{t("addFeeding.notesOptional")}</Label>
                  <Textarea id="bulk-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t("addFeeding.notesPlaceholder")} className="text-base" />
                </div>
              </CardContent>
            </Card>

            <Button className="w-full min-h-[48px]" disabled={save.isPending} onClick={submit}>
              {fill(d.bulkSave, selected.size)}
            </Button>
          </div>
        )}
      </main>
    </div>
  );
};

export default BulkFeeding;
