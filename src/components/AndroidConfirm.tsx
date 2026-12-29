import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, MailCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { tx } from "@/lib/uiText";

/** Opened from the confirmation e-mail. A click is required, so mail scanners that open links confirm nothing. */
const AndroidConfirm = ({ token }: { token: string }) => {
  const confirm = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("android-confirmation", { body: { token } });
      if (error) throw error;
      return data?.ok === true;
    },
  });

  return (
    <section aria-labelledby="android-confirm-title" className="px-4 pt-10">
      <div className="mx-auto max-w-4xl rounded-2xl border border-border bg-card p-6 shadow-md sm:p-8" aria-live="polite">
        {confirm.data === true ? (
          <div className="space-y-3">
            <CheckCircle2 className="h-8 w-8 text-primary" aria-hidden="true" />
            <h2 id="android-confirm-title" className="text-2xl font-bold">{tx("Adresse confirmée")}</h2>
            <p className="text-muted-foreground">{tx("Merci ! Votre inscription est validée. Nous vous écrirons au sujet de la version Android.")}</p>
          </div>
        ) : (
          <div className="space-y-4">
            <MailCheck className="h-8 w-8 text-primary" aria-hidden="true" />
            <h2 id="android-confirm-title" className="text-2xl font-bold">{tx("Confirmez votre adresse e-mail")}</h2>
            {confirm.data === false ? (
              <p role="alert" className="font-medium text-destructive">{tx("Ce lien n’est plus valable. Inscrivez-vous de nouveau ci-dessous pour en recevoir un autre.")}</p>
            ) : (
              <>
                <p className="text-muted-foreground">{tx("Appuyez sur le bouton pour valider votre inscription à la liste Android.")}</p>
                {confirm.isError && <p role="alert" className="text-sm font-medium text-destructive">{tx("La confirmation n’a pas abouti. Réessayez dans un instant.")}</p>}
                <Button size="lg" className="min-h-11 w-full whitespace-normal sm:w-auto" disabled={confirm.isPending} onClick={() => confirm.mutate()}>
                  {tx("Confirmer mon adresse")}
                </Button>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default AndroidConfirm;
