import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { parseMeasure } from "@/lib/dailyTasks";
import { dailyT } from "@/lib/dailyI18n";
import type { Tables } from "@/integrations/supabase/types";

export type Terrarium = Tables<"terrariums">;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  terrarium?: Terrarium | null;
}

const RANGE_FIELDS = ["temp_min", "temp_max", "humidity_min", "humidity_max"] as const;
const str = (n: number | null | undefined) => (n === null || n === undefined ? "" : String(n));

/** Create or edit a terrarium (name, desired ranges, notes). */
const TerrariumFormDialog = ({ open, onOpenChange, terrarium }: Props) => {
  const { t, i18n } = useTranslation();
  const d = dailyT(i18n.language);
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [ranges, setRanges] = useState<Record<(typeof RANGE_FIELDS)[number], string>>({ temp_min: "", temp_max: "", humidity_min: "", humidity_max: "" });

  useEffect(() => {
    if (!open) return;
    setName(terrarium?.name ?? "");
    setNotes(terrarium?.notes ?? "");
    setRanges({
      temp_min: str(terrarium?.temp_min), temp_max: str(terrarium?.temp_max),
      humidity_min: str(terrarium?.humidity_min), humidity_max: str(terrarium?.humidity_max),
    });
  }, [open, terrarium]);

  const save = useMutation({
    mutationFn: async () => {
      const values = {
        name: name.trim(),
        notes: notes.trim() || null,
        temp_min: parseMeasure(ranges.temp_min), temp_max: parseMeasure(ranges.temp_max),
        humidity_min: parseMeasure(ranges.humidity_min), humidity_max: parseMeasure(ranges.humidity_max),
      };
      const { error } = terrarium
        ? await supabase.from("terrariums").update(values).eq("id", terrarium.id)
        : await supabase.from("terrariums").insert({ ...values, user_id: user!.id });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["terrariums"] });
      queryClient.invalidateQueries({ queryKey: ["daily-tasks"] });
      toast.success(d.saved);
      onOpenChange(false);
    },
    onError: () => toast.error(d.error),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return toast.error(d.needName);
    if (RANGE_FIELDS.some((f) => Number.isNaN(parseMeasure(ranges[f])))) return toast.error(d.badNumber);
    save.mutate();
  };

  const labels = { temp_min: d.tempMin, temp_max: d.tempMax, humidity_min: d.humMin, humidity_max: d.humMax };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{terrarium ? d.editTerr : d.addTerr}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="terr-name">{d.name}</Label>
            <Input id="terr-name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} className="text-base" />
          </div>
          <fieldset className="space-y-3">
            <legend className="text-sm font-medium text-foreground">{d.targets}</legend>
            <div className="grid grid-cols-2 gap-3">
              {RANGE_FIELDS.map((f) => (
                <div key={f} className="space-y-1">
                  <Label htmlFor={`terr-${f}`} className="text-xs text-muted-foreground">{labels[f]}</Label>
                  <Input id={`terr-${f}`} inputMode="decimal" value={ranges[f]} onChange={(e) => setRanges((r) => ({ ...r, [f]: e.target.value }))} className="text-base" />
                </div>
              ))}
            </div>
          </fieldset>
          <div className="space-y-2">
            <Label htmlFor="terr-notes">{d.notes}</Label>
            <Textarea id="terr-notes" value={notes} maxLength={1000} onChange={(e) => setNotes(e.target.value)} className="text-base" />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{t("common.cancel")}</Button>
            <Button type="submit" disabled={save.isPending}>{t("common.save")}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default TerrariumFormDialog;
