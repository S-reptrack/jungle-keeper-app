import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Pencil, Plus, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { parseMeasure, readingAlerts } from "@/lib/dailyTasks";
import { dailyT } from "@/lib/dailyI18n";
import TerrariumFormDialog, { type Terrarium } from "@/components/TerrariumFormDialog";

export interface TerrariumAnimal {
  id: string;
  name: string;
  species: string;
  terrarium_id: string | null;
}

interface Props {
  terrarium: Terrarium;
  animals: TerrariumAnimal[];
  terrariumNames: Map<string, string>;
  onDeleted: () => void;
}

const MEASURES = ["temp_hot", "temp_cold", "humidity", "uvb_index"] as const;
type Measure = (typeof MEASURES)[number];
const emptyMeasures = (): Record<Measure, string> => ({ temp_hot: "", temp_cold: "", humidity: "", uvb_index: "" });
const nowLocal = () => format(new Date(), "yyyy-MM-dd'T'HH:mm");

/** One terrarium: readings (add, chart, history), animals housed, edit and delete. */
const TerrariumDetail = ({ terrarium, animals, terrariumNames, onDeleted }: Props) => {
  const { t, i18n } = useTranslation();
  const d = dailyT(i18n.language);
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const labels: Record<Measure, string> = { temp_hot: d.hot, temp_cold: d.cold, humidity: d.humidity, uvb_index: d.uvb };

  const [editOpen, setEditOpen] = useState(false);
  const [readingOpen, setReadingOpen] = useState(false);
  const [animalsOpen, setAnimalsOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [readingToDelete, setReadingToDelete] = useState<string | null>(null);
  const [measures, setMeasures] = useState(emptyMeasures());
  const [measuredAt, setMeasuredAt] = useState(nowLocal());
  const [readingNotes, setReadingNotes] = useState("");
  const [picked, setPicked] = useState<Set<string>>(new Set());

  const housed = useMemo(() => animals.filter((a) => a.terrarium_id === terrarium.id), [animals, terrarium.id]);

  const readings = useQuery({
    queryKey: ["terrariums", "readings", terrarium.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("terrarium_readings").select("*")
        .eq("terrarium_id", terrarium.id).order("measured_at", { ascending: false }).limit(200);
      if (error) throw error;
      return data;
    },
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["terrariums"] });
    queryClient.invalidateQueries({ queryKey: ["daily-tasks"] });
  };
  const failed = () => toast.error(d.error);

  useEffect(() => {
    if (readingOpen) {
      setMeasures(emptyMeasures());
      setMeasuredAt(nowLocal());
      setReadingNotes("");
    }
  }, [readingOpen]);

  useEffect(() => {
    if (animalsOpen) setPicked(new Set(housed.map((a) => a.id)));
  }, [animalsOpen, housed]);

  const addReading = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("terrarium_readings").insert({
        user_id: user!.id,
        terrarium_id: terrarium.id,
        measured_at: new Date(measuredAt).toISOString(),
        temp_hot: parseMeasure(measures.temp_hot), temp_cold: parseMeasure(measures.temp_cold),
        humidity: parseMeasure(measures.humidity), uvb_index: parseMeasure(measures.uvb_index),
        notes: readingNotes.trim() || null,
      });
      if (error) throw error;
    },
    onSuccess: () => { refresh(); toast.success(d.saved); setReadingOpen(false); },
    onError: failed,
  });

  const deleteReading = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("terrarium_readings").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { refresh(); setReadingToDelete(null); },
    onError: failed,
  });

  const saveAnimals = useMutation({
    mutationFn: async () => {
      const before = new Set(housed.map((a) => a.id));
      const added = [...picked].filter((id) => !before.has(id));
      const removed = [...before].filter((id) => !picked.has(id));
      if (added.length) {
        const { error } = await supabase.from("reptiles").update({ terrarium_id: terrarium.id }).in("id", added);
        if (error) throw error;
      }
      if (removed.length) {
        const { error } = await supabase.from("reptiles").update({ terrarium_id: null }).in("id", removed);
        if (error) throw error;
      }
    },
    onSuccess: () => { refresh(); toast.success(d.saved); setAnimalsOpen(false); },
    onError: failed,
  });

  const deleteTerrarium = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("terrariums").delete().eq("id", terrarium.id);
      if (error) throw error;
    },
    onSuccess: () => { refresh(); onDeleted(); },
    onError: failed,
  });

  const submitReading = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = MEASURES.map((m) => parseMeasure(measures[m]));
    if (parsed.some((v) => Number.isNaN(v))) return toast.error(d.badNumber);
    if (parsed.every((v) => v === null)) return toast.error(d.needValue);
    if (!measuredAt || Number.isNaN(new Date(measuredAt).getTime())) return toast.error(d.when);
    addReading.mutate();
  };

  const rows = readings.data || [];
  const chartData = useMemo(
    () => [...rows].reverse().map((r) => ({
      label: new Date(r.measured_at).toLocaleDateString(i18n.language, { day: "2-digit", month: "2-digit" }),
      hot: r.temp_hot, cold: r.temp_cold, humidity: r.humidity,
    })),
    [rows, i18n.language],
  );
  const fmtDate = (iso: string) => new Date(iso).toLocaleString(i18n.language, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const range = (min: number | null, max: number | null, unit: string) =>
    min === null && max === null ? null : `${min ?? "…"} – ${max ?? "…"} ${unit}`;
  const tempRange = range(terrarium.temp_min, terrarium.temp_max, "°C");
  const humRange = range(terrarium.humidity_min, terrarium.humidity_max, "%");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold text-foreground break-words">{terrarium.name}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            {tempRange && <Badge variant="secondary">🌡 {tempRange}</Badge>}
            {humRange && <Badge variant="secondary">💧 {humRange}</Badge>}
          </div>
          {terrarium.notes && <p className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap break-words">{terrarium.notes}</p>}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" className="h-11 w-11" aria-label={d.editTerr} onClick={() => setEditOpen(true)}>
            <Pencil className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="icon" className="h-11 w-11 text-destructive" aria-label={d.del} onClick={() => setDeleteOpen(true)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <Button className="w-full sm:w-auto min-h-[44px]" onClick={() => setReadingOpen(true)}>
        <Plus className="w-4 h-4 mr-2" />
        {d.addReading}
      </Button>

      {chartData.length > 1 && (
        <Card>
          <CardContent className="p-4">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, color: "hsl(var(--foreground))" }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="hot" name={d.hot} stroke="hsl(var(--destructive))" strokeWidth={2} dot={false} connectNulls />
                  <Line type="monotone" dataKey="cold" name={d.cold} stroke="hsl(var(--muted-foreground))" strokeWidth={2} dot={false} connectNulls />
                  <Line type="monotone" dataKey="humidity" name={d.humidity} stroke="hsl(var(--primary))" strokeWidth={2} strokeDasharray="5 4" dot={false} connectNulls />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
          <CardTitle className="text-lg">{d.animals}</CardTitle>
          <Button variant="outline" size="sm" className="min-h-[44px]" onClick={() => setAnimalsOpen(true)}>
            <Users className="w-4 h-4 mr-2" />
            {d.manage}
          </Button>
        </CardHeader>
        <CardContent>
          {housed.length === 0 ? (
            <p className="text-sm text-muted-foreground">{d.noAnimalIn}</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {housed.map((a) => <Badge key={a.id} variant="secondary">{a.name}</Badge>)}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{d.history}</CardTitle>
        </CardHeader>
        <CardContent>
          {readings.isLoading ? (
            <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
          ) : readings.isError ? (
            <p className="text-sm text-destructive">{d.error}</p>
          ) : rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">{d.noReading}</p>
          ) : (
            <ul className="divide-y divide-border">
              {rows.map((r) => {
                const alerts = readingAlerts(r, terrarium);
                return (
                  <li key={r.id} className="flex items-start gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted-foreground">{fmtDate(r.measured_at)}</p>
                      <p className="text-sm text-foreground">
                        {[
                          r.temp_hot !== null && `${d.hot.replace(" (°C)", "")} ${r.temp_hot} °C`,
                          r.temp_cold !== null && `${d.cold.replace(" (°C)", "")} ${r.temp_cold} °C`,
                          r.humidity !== null && `${d.humidity.replace(" (%)", "")} ${r.humidity} %`,
                          r.uvb_index !== null && `UVB ${r.uvb_index}`,
                        ].filter(Boolean).join(" · ")}
                      </p>
                      {alerts.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {alerts.map((a) => <Badge key={a} variant="destructive">{d[a]}</Badge>)}
                        </div>
                      )}
                      {r.notes && <p className="mt-1 text-xs text-muted-foreground whitespace-pre-wrap break-words">{r.notes}</p>}
                    </div>
                    <Button variant="ghost" size="icon" className="h-11 w-11 shrink-0 text-muted-foreground" aria-label={d.del} onClick={() => setReadingToDelete(r.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <TerrariumFormDialog open={editOpen} onOpenChange={setEditOpen} terrarium={terrarium} />

      <Dialog open={readingOpen} onOpenChange={setReadingOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{d.addReading}</DialogTitle>
          </DialogHeader>
          <form onSubmit={submitReading} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {MEASURES.map((m) => (
                <div key={m} className="space-y-1">
                  <Label htmlFor={`reading-${m}`} className="text-xs text-muted-foreground">{labels[m]}</Label>
                  <Input id={`reading-${m}`} inputMode="decimal" value={measures[m]} onChange={(e) => setMeasures((v) => ({ ...v, [m]: e.target.value }))} className="text-base" />
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <Label htmlFor="reading-when">{d.when}</Label>
              <Input id="reading-when" type="datetime-local" value={measuredAt} onChange={(e) => setMeasuredAt(e.target.value)} className="text-base" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reading-notes">{d.notes}</Label>
              <Textarea id="reading-notes" value={readingNotes} maxLength={500} onChange={(e) => setReadingNotes(e.target.value)} className="text-base" />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setReadingOpen(false)}>{t("common.cancel")}</Button>
              <Button type="submit" disabled={addReading.isPending}>{t("common.save")}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={animalsOpen} onOpenChange={setAnimalsOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{d.manage}</DialogTitle>
          </DialogHeader>
          {animals.length === 0 ? (
            <p className="text-sm text-muted-foreground">{d.noAnimals}</p>
          ) : (
            <ul className="max-h-[50vh] overflow-y-auto divide-y divide-border rounded-lg border border-border">
              {animals.map((a) => {
                const other = a.terrarium_id && a.terrarium_id !== terrarium.id ? terrariumNames.get(a.terrarium_id) : null;
                return (
                  <li key={a.id}>
                    <label className="flex min-h-[48px] cursor-pointer items-center gap-3 px-3 py-2 hover:bg-muted/50">
                      <Checkbox
                        checked={picked.has(a.id)}
                        onCheckedChange={(v) => setPicked((prev) => {
                          const next = new Set(prev);
                          if (v === true) next.add(a.id); else next.delete(a.id);
                          return next;
                        })}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-foreground">{a.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">{other ? `${a.species} · ${other}` : a.species}</span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAnimalsOpen(false)}>{t("common.cancel")}</Button>
            <Button disabled={saveAnimals.isPending} onClick={() => saveAnimals.mutate()}>{t("common.save")}</Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{d.confirmDel}</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => deleteTerrarium.mutate()}>{d.del}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={readingToDelete !== null} onOpenChange={(o) => !o && setReadingToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{d.confirmDelReading}</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => readingToDelete && deleteReading.mutate(readingToDelete)}>{d.del}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default TerrariumDetail;
