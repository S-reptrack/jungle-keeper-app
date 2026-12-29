import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Mail, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { tx, uiLocale } from "@/lib/uiText";

/** Admin list of the people waiting for the Android release, newest first. */
const AndroidSignups = () => {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["android-signups"],
    queryFn: async () => {
      const { data, error, count } = await supabase
        .from("android_signups")
        .select("id, email, phone_model, wants_testing, wants_announcement, language, created_at, email_confirmed_at", { count: "exact" })
        .order("created_at", { ascending: false })
        .order("id")
        .limit(500);
      if (error) throw error;
      return { rows: data ?? [], count: count ?? 0 };
    },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("android_signups").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["android-signups"] }),
    onError: () => toast.error(tx("Erreur")),
  });

  const resend = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase.functions.invoke("android-confirmation", { body: { resendId: id } });
      if (error || !data?.ok) throw new Error("resend_failed");
    },
    onSuccess: () => toast.success(tx("E-mail de confirmation envoyé.")),
    onError: () => toast.error(tx("L’e-mail de confirmation n’a pas pu être envoyé.")),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{tx("Inscriptions Android")}</CardTitle>
        <CardDescription>{tx("Inscriptions : {{count}}", { count: data?.count ?? 0 })}</CardDescription>
      </CardHeader>
      <CardContent>
        {isError ? (
          <p role="alert" className="text-sm text-destructive">{tx("Les inscriptions n’ont pas pu être chargées.")}</p>
        ) : !isLoading && data?.rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">{tx("Aucune inscription pour le moment.")}</p>
        ) : (
          <ul className="divide-y divide-border">
            {data?.rows.map((row) => (
              <li key={row.id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0 space-y-1">
                  <p className="break-all font-medium text-foreground">{row.email}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(row.created_at).toLocaleDateString(uiLocale())} · {row.language.toUpperCase()}
                    {row.phone_model ? ` · ${row.phone_model}` : ""}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    <Badge variant={row.email_confirmed_at ? "default" : "outline"}>{row.email_confirmed_at ? tx("Confirmé") : tx("À confirmer")}</Badge>
                    {row.wants_testing && <Badge variant="secondary">{tx("Test avant sortie")}</Badge>}
                    {row.wants_announcement && <Badge variant="outline">{tx("Annonce de sortie")}</Badge>}
                  </div>
                  {!row.email_confirmed_at && (
                    <Button variant="link" className="h-auto min-h-11 whitespace-normal px-0 text-left" disabled={resend.isPending} onClick={() => resend.mutate(row.id)}>
                      <Mail className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" />{tx("Envoyer l’e-mail de confirmation")}
                    </Button>
                  )}
                </div>
                <Button variant="ghost" size="icon" className="h-11 w-11 shrink-0" aria-label={tx("Supprimer cette inscription")} disabled={remove.isPending} onClick={() => remove.mutate(row.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
};

export default AndroidSignups;
