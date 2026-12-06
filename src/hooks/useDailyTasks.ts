import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { useFormerTesterLock } from "@/hooks/useFormerTesterLock";
import { daysUntil, daysUntilNextMeal, latestTerrariumMeasures, readingAlerts, type TerrariumAlert } from "@/lib/dailyTasks";

export interface DailyReptile {
  id: string;
  name: string;
  species: string;
  image_url: string | null;
  /** Days until the next meal (negative = late); null when no feeding interval is set. */
  mealIn: number | null;
}

const HATCH_WINDOW_DAYS = 7;

const fail = (error: unknown) => {
  if (error) throw error;
};

/** Everything the home "Aujourd'hui" panel and the multi-meal screen need, for the signed-in owner. */
export const useDailyTasks = () => {
  const { user } = useAuth();
  const { subscribed } = useSubscription();
  const { filterVisible } = useFormerTesterLock();

  const query = useQuery({
    queryKey: ["daily-tasks", user?.id, subscribed],
    enabled: !!user,
    queryFn: async () => {
      const uid = user!.id;
      const [reptilesRes, healthRes, hatchRes, terrRes] = await Promise.all([
        supabase.from("reptiles").select("id, name, species, image_url, sex, feeding_interval_days")
          .eq("user_id", uid).eq("status", "active").order("name"),
        supabase.from("health_records").select("id, reptile_id, condition").eq("user_id", uid).eq("resolved", false),
        supabase.from("reproduction_observations").select("reptile_id, expected_hatch_date")
          .eq("user_id", uid).eq("closed", false).not("expected_hatch_date", "is", null),
        subscribed
          ? supabase.from("terrariums").select("id, name, temp_min, temp_max, humidity_min, humidity_max").eq("user_id", uid)
          : Promise.resolve({ data: [], error: null }),
      ]);
      fail(reptilesRes.error); fail(healthRes.error); fail(hatchRes.error); fail(terrRes.error);

      const rows = reptilesRes.data || [];
      const lastMeals = await Promise.all(
        rows.map(async (r) => {
          if (r.feeding_interval_days === null) return null;
          const { data, error } = await supabase.from("feedings").select("feeding_date")
            .eq("reptile_id", r.id).order("feeding_date", { ascending: false }).limit(1).maybeSingle();
          fail(error);
          return data?.feeding_date ?? null;
        }),
      );

      const terrariums = terrRes.data || [];
      const lastReadings = await Promise.all(
        terrariums.map(async (t) => {
          const { data, error } = await supabase.from("terrarium_readings").select("temp_hot, temp_cold, humidity")
            .eq("terrarium_id", t.id).order("measured_at", { ascending: false });
          fail(error);
          return latestTerrariumMeasures(data || []);
        }),
      );

      return {
        reptiles: rows.map((r, i) => ({
          id: r.id, name: r.name, species: r.species, image_url: r.image_url, sex: r.sex,
          mealIn: r.feeding_interval_days === null ? null : daysUntilNextMeal(lastMeals[i], r.feeding_interval_days),
        })),
        health: healthRes.data || [],
        hatchings: hatchRes.data || [],
        terrariumAlerts: terrariums
          .map((t, i) => ({ id: t.id, name: t.name, alerts: readingAlerts(lastReadings[i], t) as TerrariumAlert[] }))
          .filter((t) => t.alerts.length > 0),
      };
    },
  });

  const data = query.data;
  const result = useMemo(() => {
    const reptiles = filterVisible(data?.reptiles || []);
    const byId = new Map(reptiles.map((r) => [r.id, r]));
    const meals = reptiles.filter((r) => r.mealIn !== null && r.mealIn <= 0).sort((a, b) => a.mealIn! - b.mealIn!);
    const health = (data?.health || [])
      .filter((h) => byId.has(h.reptile_id))
      .map((h) => ({ id: h.id, reptileId: h.reptile_id, name: byId.get(h.reptile_id)!.name, condition: h.condition as string }));
    const seen = new Set<string>();
    const hatchings = (data?.hatchings || [])
      .map((h) => ({ reptile: byId.get(h.reptile_id), days: daysUntil(h.expected_hatch_date as string) }))
      .filter((h) => h.reptile && h.reptile.sex === "female" && h.days <= HATCH_WINDOW_DAYS)
      .sort((a, b) => a.days - b.days)
      .filter((h) => (seen.has(h.reptile!.id) ? false : (seen.add(h.reptile!.id), true)))
      .map((h) => ({ reptileId: h.reptile!.id, name: h.reptile!.name, days: h.days }));
    return { reptiles: reptiles as DailyReptile[], meals: meals as DailyReptile[], health, hatchings, terrariumAlerts: data?.terrariumAlerts || [] };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, filterVisible]);

  return { ...result, isLoading: query.isLoading, isError: query.isError, refetch: query.refetch };
};
