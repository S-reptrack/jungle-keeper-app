import { tx, uiLocale } from "@/lib/uiText";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { UserPlus, Trash2, Users, Loader2, Mail, Send, Ban, RefreshCw, Clock, AlertTriangle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Tester {
  id: string;
  user_id: string;
  email: string;
  created_at: string;
  suspended?: boolean;
  inactiveDays?: number | null;
  trialExpired?: boolean;
  trialEndDate?: string | null;
}

interface Invitation {
  id: string;
  email: string;
  created_at: string;
  status: string;
  accepted_at: string | null;
}

const TesterManagement = () => {
  const { t } = useTranslation();
  const [testers, setTesters] = useState<Tester[]>([]);
  const [pendingInvitations, setPendingInvitations] = useState<Invitation[]>([]);
  const [acceptedInvitations, setAcceptedInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [email, setEmail] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");

  const fetchTesters = async () => {
    try {
      // Récupérer les testeurs
      const { data: roles, error } = await supabase
        .from("user_roles")
        .select("id, user_id, created_at")
        .eq("role", "tester");

      if (error) throw error;

      if (!roles || roles.length === 0) {
        setTesters([]);
        setLoading(false);
        return;
      }

      // Récupérer tous les profils en une seule requête
      const userIds = roles.map(r => r.user_id);
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("user_id, email")
        .in("user_id", userIds);

      if (profilesError) {
        console.error("Error fetching profiles:", profilesError);
      }

      // Créer un map pour accès rapide
      const profileMap = new Map<string, string>();
      (profiles || []).forEach(p => {
        if (p.email) profileMap.set(p.user_id, p.email);
      });

      // Récupérer le statut de suspension et trial_end_date des invitations
      const emails = (profiles || []).map(p => p.email).filter(Boolean) as string[];
      const { data: invitations } = emails.length > 0
        ? await supabase
            .from("tester_invitations")
            .select("email, suspended, trial_end_date")
            .in("email", emails)
        : { data: [] };

      const suspendedMap = new Map<string, boolean>();
      const trialEndMap = new Map<string, string | null>();
      (invitations || []).forEach(inv => {
        suspendedMap.set(inv.email, inv.suspended || false);
        trialEndMap.set(inv.email, inv.trial_end_date);
      });

      // Récupérer la dernière activité via fonction SECURITY DEFINER (contourne RLS)
      const { data: activityData } = await supabase.rpc("get_tester_last_activity", {
        tester_user_ids: userIds,
      });

      const lastActivityMap = new Map<string, string>();
      (activityData || []).forEach((a: { user_id: string; last_activity: string }) => {
        lastActivityMap.set(a.user_id, a.last_activity);
      });

      const testersWithEmail: Tester[] = roles.map((role) => {
        const email = profileMap.get(role.user_id) || "Email inconnu";
        const lastActivity = lastActivityMap.get(role.user_id);
        let inactiveDays: number | null = null;
        if (lastActivity) {
          const diff = Math.floor((Date.now() - new Date(lastActivity).getTime()) / (1000 * 60 * 60 * 24));
          inactiveDays = diff;
        }
        const trialEnd = trialEndMap.get(email) || null;
        const trialExpired = trialEnd ? new Date(trialEnd) < new Date() : false;
        return {
          id: role.id,
          user_id: role.user_id,
          email,
          created_at: role.created_at,
          suspended: suspendedMap.get(email) || false,
          inactiveDays,
          trialExpired,
          trialEndDate: trialEnd,
        };
      });

      // Trier par dernière activité (plus récent en premier, sans activité en dernier)
      testersWithEmail.sort((a, b) => {
        if (a.inactiveDays === null && b.inactiveDays === null) return 0;
        if (a.inactiveDays === null) return 1;
        if (b.inactiveDays === null) return -1;
        return a.inactiveDays - b.inactiveDays;
      });

      setTesters(testersWithEmail);
    } catch (error) {
      console.error("Error fetching testers:", error);
      toast.error(t("admin.testers.errorFetching"));
    } finally {
      setLoading(false);
    }
  };

  const fetchInvitations = async () => {
    try {
      // Fetch pending invitations
      const { data: pending, error: pendingError } = await supabase
        .from("tester_invitations")
        .select("id, email, created_at, status, accepted_at")
        .eq("status", "pending")
        .order("created_at", { ascending: false });

      if (pendingError) throw pendingError;
      setPendingInvitations(pending || []);

      // Fetch accepted invitations
      const { data: accepted, error: acceptedError } = await supabase
        .from("tester_invitations")
        .select("id, email, created_at, status, accepted_at")
        .eq("status", "accepted")
        .order("accepted_at", { ascending: false });

      if (acceptedError) throw acceptedError;
      setAcceptedInvitations(accepted || []);
    } catch (error) {
      console.error("Error fetching invitations:", error);
    }
  };

  useEffect(() => {
    fetchTesters();
    fetchInvitations();

    // Abonnement realtime pour les invitations
    const channel = supabase
      .channel('tester-invitations-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tester_invitations',
        },
        (payload) => {
          console.log('Realtime invitation update:', payload);
          fetchInvitations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const addTester = async () => {
    if (!email.trim()) {
      toast.error(t("admin.testers.enterEmail"));
      return;
    }

    setAdding(true);
    try {
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("user_id")
        .eq("email", email.trim().toLowerCase())
        .maybeSingle();

      if (profileError) throw profileError;

      if (!profile) {
        toast.error(t("admin.testers.userNotFound"));
        setAdding(false);
        return;
      }

      const existingTester = testers.find(t => t.user_id === profile.user_id);
      if (existingTester) {
        toast.error(t("admin.testers.alreadyTester"));
        setAdding(false);
        return;
      }

      const { error } = await supabase
        .from("user_roles")
        .insert({
          user_id: profile.user_id,
          role: "tester" as const,
        });

      if (error) throw error;

      toast.success(t("admin.testers.addSuccess"));
      setEmail("");
      fetchTesters();
    } catch (error) {
      console.error("Error adding tester:", error);
      toast.error(t("admin.testers.errorAdding"));
    } finally {
      setAdding(false);
    }
  };

  const inviteTester = async () => {
    if (!inviteEmail.trim()) {
      toast.error(tx("Veuillez entrer une adresse email"));
      return;
    }

    const emailLower = inviteEmail.trim().toLowerCase();

    // Vérifier si l'utilisateur existe déjà
    const { data: existingProfile } = await supabase
      .from("profiles")
      .select("user_id")
      .eq("email", emailLower)
      .maybeSingle();

    if (existingProfile) {
      toast.error(tx("Cet utilisateur a déjà un compte. Ajoutez-le directement comme testeur."));
      return;
    }

    // Vérifier si une invitation existe déjà
    const existingInvitation = pendingInvitations.find(inv => inv.email === emailLower);
    if (existingInvitation) {
      toast.error(tx("Une invitation est déjà en attente pour cet email."));
      return;
    }

    setInviting(true);
    try {
      // Récupérer l'ID de l'admin
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error(tx("Non authentifié"));

      // Créer l'invitation dans la base de données avec date limite au 15 février 2025
      const { error: insertError } = await supabase
        .from("tester_invitations")
        .insert({
          email: emailLower,
          invited_by: user.id,
          status: "pending",
          trial_end_date: "2025-02-15",
        });

      if (insertError) throw insertError;

      // Envoyer l'email d'invitation - toujours utiliser l'URL publiée
      const appUrl = "https://jungle-keeper-app.lovable.app";
      const response = await supabase.functions.invoke("invite-tester", {
        body: {
          email: emailLower,
          appUrl,
        },
      });

      if (response.error) {
        // Supprimer l'invitation si l'email échoue
        await supabase.from("tester_invitations").delete().eq("email", emailLower);
        throw new Error(response.error.message);
      }

      toast.success(tx("Invitation envoyée à {{email}}", { email: inviteEmail }));
      setInviteEmail("");
      fetchInvitations();
    } catch (error: any) {
      console.error("Error inviting tester:", error);
      toast.error(tx("Erreur lors de l'envoi : {{message}}", { message: error.message }));
    } finally {
      setInviting(false);
    }
  };

  const cancelInvitation = async (invitationId: string, invitationEmail: string) => {
    try {
      const { error } = await supabase
        .from("tester_invitations")
        .delete()
        .eq("id", invitationId);

      if (error) throw error;

      toast.success(tx("Invitation annulée pour {{email}}", { email: invitationEmail }));
      fetchInvitations();
    } catch (error) {
      console.error("Error canceling invitation:", error);
      toast.error(tx("Erreur lors de l'annulation"));
    }
  };

  const removeTester = async (testerId: string, testerEmail: string) => {
    try {
      const { error } = await supabase
        .from("user_roles")
        .delete()
        .eq("id", testerId);

      if (error) throw error;

      toast.success(t("admin.testers.removeSuccess", { email: testerEmail }));
      fetchTesters();
    } catch (error) {
      console.error("Error removing tester:", error);
      toast.error(t("admin.testers.errorRemoving"));
    }
  };

  const suspendTester = async (email: string) => {
    try {
      const { data: existing } = await supabase
        .from("tester_invitations")
        .select("id")
        .eq("email", email)
        .maybeSingle();

      if (existing) {
        const { error } = await supabase
          .from("tester_invitations")
          .update({ suspended: true, suspended_at: new Date().toISOString() })
          .eq("email", email);
        if (error) throw error;
      } else {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error(tx("Non authentifié"));
        const { error } = await supabase
          .from("tester_invitations")
          .insert({
            email,
            invited_by: user.id,
            status: "accepted",
            accepted_at: new Date().toISOString(),
            suspended: true,
            suspended_at: new Date().toISOString(),
          });
        if (error) throw error;
      }

      toast.success(tx("Testeur {{email}} suspendu", { email }));
      fetchTesters();
    } catch (error) {
      console.error("Error suspending tester:", error);
      toast.error(tx("Erreur lors de la suspension"));
    }
  };

  const reactivateTester = async (email: string) => {
    try {
      const { error } = await supabase
        .from("tester_invitations")
        .update({ 
          suspended: false, 
          suspended_at: null, 
          reactivated_at: new Date().toISOString() 
        })
        .eq("email", email)
        .eq("status", "accepted");

      if (error) throw error;
      toast.success(tx("Testeur {{email}} réactivé", { email }));
      fetchTesters();
    } catch (error) {
      console.error("Error reactivating tester:", error);
      toast.error(tx("Erreur lors de la réactivation"));
    }
  };

  return (
    <Card className="min-w-0">
      <CardHeader className="p-4 sm:p-6">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          <CardTitle>{t("admin.testers.title")}</CardTitle>
        </div>
        <CardDescription>{t("admin.testers.description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 p-4 pt-0 sm:p-6 sm:pt-0">
        <Tabs defaultValue="invite" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="invite" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              {tx("Inviter")}
            </TabsTrigger>
            <TabsTrigger value="add" className="flex items-center gap-2">
              <UserPlus className="h-4 w-4" />
              {tx("Ajouter")}
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="invite" className="space-y-3 mt-4">
            <p className="text-sm text-muted-foreground">
              {tx("Envoyez une invitation par email. Le testeur recevra un lien pour créer son compte et sera automatiquement ajouté comme testeur.")}
            </p>
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder={tx("Email du futur testeur")}
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && inviteTester()}
                className="min-w-0 flex-1"
              />
              <Button onClick={inviteTester} disabled={inviting} variant="default">
                {inviting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span className="ml-2 hidden sm:inline">{tx("Envoyer")}</span>
              </Button>
            </div>

            {/* Invitations en attente */}
            {pendingInvitations.length > 0 && (
              <div className="mt-4 pt-3 border-t">
                <h5 className="text-sm font-medium mb-2 flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  {tx("Invitations en attente")} ({pendingInvitations.length})
                </h5>
                <div className="space-y-2">
                  {pendingInvitations.map((inv) => (
                    <div
                      key={inv.id}
                      className="flex items-center justify-between gap-2 p-2 bg-yellow-500/10 rounded-lg text-sm"
                    >
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <span className="min-w-0 break-all">{inv.email}</span>
                        <Badge variant="outline" className="text-xs bg-yellow-500/20">
                          {tx("En attente")}
                        </Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => cancelInvitation(inv.id, inv.email)}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10 h-7 px-2"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="add" className="space-y-3 mt-4">
            <p className="text-sm text-muted-foreground">
              {tx("Ajoutez un utilisateur existant comme testeur (doit déjà avoir un compte).")}
            </p>
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder={t("admin.testers.emailPlaceholder")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTester()}
                className="min-w-0 flex-1"
              />
              <Button onClick={addTester} disabled={adding}>
                {adding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UserPlus className="h-4 w-4" />
                )}
                <span className="ml-2 hidden sm:inline">{t("admin.testers.add")}</span>
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        {/* Invitations acceptées */}
        {acceptedInvitations.length > 0 && (
          <div className="pt-4 border-t">
            <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
              <Mail className="h-4 w-4 text-green-500" />
              {tx("Invitations acceptées")} ({acceptedInvitations.length})
            </h4>
            <div className="space-y-2">
              {acceptedInvitations.map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between p-2 bg-green-500/10 rounded-lg text-sm"
                >
                  <div className="flex min-w-0 flex-col sm:flex-row sm:flex-wrap sm:items-center gap-1 sm:gap-2">
                    <span className="min-w-0 break-all font-medium">{inv.email}</span>
                    <Badge variant="outline" className="text-xs bg-green-500/20 text-green-600 w-fit">
                      {tx("Acceptée")}
                    </Badge>
                    {inv.accepted_at && (
                      <span className="text-xs text-muted-foreground">
                        {tx("le {{date}}", { date: new Date(inv.accepted_at).toLocaleDateString(uiLocale()) })}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Liste des testeurs */}
        <div className="pt-4 border-t">
          <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            {tx("Testeurs actuels")} ({testers.length})
          </h4>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : testers.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              {t("admin.testers.noTesters")}
            </p>
          ) : (
             <div className="space-y-3">
              {testers.map((tester) => {
                const isInactive = tester.inactiveDays === null || tester.inactiveDays >= 30;
                const activityColor = tester.suspended
                  ? "text-destructive"
                  : isInactive
                    ? "text-destructive"
                    : tester.inactiveDays! >= 20
                      ? "text-amber-500"
                      : "text-muted-foreground";

                return (
                  <div
                    key={tester.id}
                    className={`rounded-lg border p-4 ${
                      tester.suspended
                        ? "border-destructive/30 bg-destructive/5"
                        : isInactive
                          ? "border-destructive/20 bg-destructive/5"
                          : "border-border bg-muted/30"
                    }`}
                  >
                    {/* Ligne 1 : Email + Badge statut */}
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span className="w-full min-w-0 break-all text-sm font-semibold">{tester.email}</span>
                        {tester.suspended ? (
                          <Badge variant="destructive" className="text-xs shrink-0">
                            <Ban className="h-3 w-3 mr-1" />
                            {tx("Suspendu")}
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="text-xs shrink-0">
                            {t("admin.testers.tester")}
                          </Badge>
                        )}
                        {!tester.suspended && (
                          tester.trialExpired ? (
                            <Badge variant="outline" className="text-xs shrink-0 border-muted-foreground/50 text-muted-foreground">
                              Free
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs shrink-0 border-primary/50 text-primary">
                              Premium
                            </Badge>
                          )
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {tester.suspended ? (
                          <Button variant="outline" size="sm" onClick={() => reactivateTester(tester.email)} title={tx("Réactiver")} className="h-8 px-2">
                            <RefreshCw className="h-3.5 w-3.5 mr-1" />
                            <span className="hidden sm:inline text-xs">{tx("Réactiver")}</span>
                          </Button>
                        ) : (
                          <Button variant="outline" size="sm" onClick={() => suspendTester(tester.email)} title={tx("Suspendre")} className="h-8 px-2 border-amber-500/30 text-amber-600 hover:bg-amber-500/10">
                            <Ban className="h-3.5 w-3.5 mr-1" />
                            <span className="hidden sm:inline text-xs">{tx("Suspendre")}</span>
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => removeTester(tester.id, tester.email)} className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 px-2">
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>

                    {/* Ligne 2 : Infos date + activité */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-muted-foreground">
                        {tx("Inscrit le {{date}}", { date: new Date(tester.created_at).toLocaleDateString(uiLocale()) })}
                      </span>
                      <div className={`flex items-center gap-1 font-medium ${activityColor}`}>
                        {!tester.suspended && (
                          <>
                            {tester.inactiveDays === null ? (
                              <>
                                <AlertTriangle className="h-3.5 w-3.5" />
                                <span>{tx("Aucune activité")}</span>
                              </>
                            ) : tester.inactiveDays >= 30 ? (
                              <>
                                <AlertTriangle className="h-3.5 w-3.5" />
                                <span>{tx("Inactif depuis {{count}} j", { count: tester.inactiveDays })}</span>
                              </>
                            ) : (
                              <>
                                <Clock className="h-3.5 w-3.5" />
                                <span>{tx("Dernière activité il y a {{count}} j", { count: tester.inactiveDays })}</span>
                              </>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <p className="text-xs text-muted-foreground">
          {t("admin.testers.note")}
        </p>
      </CardContent>
    </Card>
  );
};

export default TesterManagement;
