import { todayISO } from "@/lib/localDate";
import { supabase } from "@/integrations/supabase/client";
import { tx, txKey } from "@/lib/uiText";

type Col = [key: string, header: string];

const SHEETS: { table: string; title: string; cols: Col[]; noReptile?: boolean }[] = [
  { table: "reptiles", title: txKey("Reptiles"), cols: [["name", txKey("Nom")], ["species", txKey("Espèce")], ["category", txKey("Catégorie")], ["sex", txKey("Sexe")], ["morphs", txKey("Phases")], ["birth_date", txKey("Naissance")], ["weight", txKey("Poids (g)")], ["status", txKey("Statut")], ["identification_number", txKey("N° identification")], ["cites_number", txKey("N° CITES")], ["entry_type", txKey("Type d'entrée")], ["entry_origin", txKey("Provenance")], ["purchase_date", txKey("Date d'entrée")], ["exit_type", txKey("Type de sortie")], ["exit_date", txKey("Date de sortie")], ["exit_destination", txKey("Destination")]] },
  { table: "feedings", title: txKey("Repas"), cols: [["feeding_date", txKey("Date")], ["rodent_type", txKey("Proie")], ["rodent_stage", txKey("Taille")], ["rodent_weight", txKey("Poids proie (g)")], ["quantity", txKey("Quantité")], ["prey_state", txKey("État")], ["calcium", txKey("Calcium")], ["vitamins", txKey("Vitamines")], ["notes", txKey("Notes")]] },
  { table: "weight_records", title: txKey("Pesées"), cols: [["measurement_date", txKey("Date")], ["weight", txKey("Poids (g)")], ["notes", txKey("Notes")]] },
  { table: "health_records", title: txKey("Santé"), cols: [["diagnosis_date", txKey("Date")], ["condition", txKey("Problème")], ["treatment", txKey("Traitement")], ["resolved", txKey("Résolu")], ["notes", txKey("Notes")]] },
  { table: "shedding_records", title: txKey("Mues"), cols: [["shedding_date", txKey("Date")], ["quality", txKey("Qualité")], ["notes", txKey("Notes")]] },
  { table: "bowel_records", title: txKey("Selles"), cols: [["bowel_date", txKey("Date")], ["consistency", txKey("Consistance")], ["notes", txKey("Notes")]] },
  { table: "reproduction_observations", title: txKey("Reproduction"), cols: [["observation_date", txKey("Date")], ["partner_id", txKey("Partenaire")], ["action", txKey("Action")], ["expected_hatch_date", txKey("Éclosion prévue")], ["fertilized_eggs", txKey("Œufs fécondés")], ["unfertilized_eggs", txKey("Œufs non fécondés")], ["hatched_eggs", txKey("Éclos")], ["notes", txKey("Notes")]] },
  { table: "terrariums", title: txKey("Terrariums"), noReptile: true, cols: [["name", txKey("Nom")], ["temp_min", txKey("Température min (°C)")], ["temp_max", txKey("Température max (°C)")], ["humidity_min", txKey("Humidité min (%)")], ["humidity_max", txKey("Humidité max (%)")], ["notes", txKey("Notes")]] },
  { table: "terrarium_readings", title: txKey("Relevés terrariums"), noReptile: true, cols: [["terrarium_id", txKey("Terrarium")], ["measured_at", txKey("Date")], ["temp_hot", txKey("Point chaud (°C)")], ["temp_cold", txKey("Point froid (°C)")], ["humidity", txKey("Humidité (%)")], ["uvb_index", txKey("Indice UVB")], ["notes", txKey("Notes")]] },
  { table: "subscription_entitlements", title: txKey("Statut"), noReptile: true, cols: [["subscribed", txKey("Actif")], ["product_id", "ID"], ["price_id", "ID"], ["subscription_end", txKey("Date")], ["checked_at", txKey("Date")]] },
];

const PAGE = 1000;

/** Every row of a table for this user; throws rather than returning a partial sheet. */
const loadAll = async (table: string, userId: string): Promise<any[]> => {
  const rows: any[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await (supabase.from(table as any) as any)
      .select("*").eq("user_id", userId).order("id").range(from, from + PAGE - 1);
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < PAGE) return rows;
  }
};

const fmt = (v: unknown) => {
  if (v === null || v === undefined) return "";
  if (typeof v === "boolean") return v ? tx("Oui") : tx("Non");
  if (Array.isArray(v)) return v.join(", ");
  return v as string | number;
};

/** Télécharge un fichier Excel avec un onglet par type de donnée. */
export const exportUserDataToExcel = async (userId: string) => {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = "S-reptrack";

  const results = await Promise.all(SHEETS.map((s) => loadAll(s.table, userId)));
  const names = new Map<string, string>();
  SHEETS.forEach((s, i) => {
    if (s.table === "reptiles" || s.table === "terrariums") results[i].forEach((r) => names.set(r.id, r.name));
  });

  SHEETS.forEach((s, i) => {
    // Excel refuses sheet names over 31 characters or holding \ / ? * [ ] :
    const ws = wb.addWorksheet(tx(s.title).replace(/[\\/?*[\]:]/g, " ").slice(0, 31));
    const withReptile = s.table !== "reptiles" && !s.noReptile;
    const cols: Col[] = (withReptile ? [["reptile_id", txKey("Reptile")] as Col, ...s.cols] : s.cols).map(([key, header]) => [key, tx(header)]);
    ws.columns = cols.map(([key, header]) => ({ key, header, width: Math.max(12, header.length + 4) }));
    ws.getRow(1).font = { bold: true, name: "Arial" };
    ws.views = [{ state: "frozen", ySplit: 1 }];
    for (const row of results[i]) {
      const out: Record<string, unknown> = {};
      for (const [key] of cols) {
        out[key] = key === "reptile_id" || key === "partner_id" || key === "terrarium_id" ? names.get(row[key]) ?? "" : fmt(row[key]);
      }
      ws.addRow(out);
    }
  });

  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `s-reptrack-export-${todayISO()}.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
