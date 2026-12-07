import { parseDay, toDayISO } from "@/lib/localDate";
import { tx } from "@/lib/uiText";
import { useEffect, useState } from "react";
import { Users, Calendar, Activity, TrendingUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate, Navigate } from "react-router-dom";
import Navigation from "@/components/Navigation";
import StatsCard from "@/components/StatsCard";
import ReptileCard from "@/components/ReptileCard";
import AddReptileDialog from "@/components/AddReptileDialog";
import { HatchingCard } from "@/components/HatchingCard";
import TesterTrialBanner from "@/components/TesterTrialBanner";
import OnboardingChecklist from "@/components/OnboardingChecklist";
import PremiumNudges from "@/components/PremiumNudges";
import jungleHero from "@/assets/jungle-hero.jpg";
import { supabase } from "@/integrations/supabase/client";
import { useFormerTesterLock } from "@/hooks/useFormerTesterLock";
import { useAuth } from "@/hooks/useAuth";
import { AuthForm } from "@/components/AuthForm";
import { useAppStoreReview } from "@/hooks/useAppStoreReview";
import TodayPanel from "@/components/TodayPanel";
import { useQueryClient } from "@tanstack/react-query";

const Index = () => {
  useAppStoreReview();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, loading: authLoading } = useAuth();
  const [rawReptiles, setReptiles] = useState<any[]>([]);
  const { filterVisible } = useFormerTesterLock();
  const reptiles = filterVisible(rawReptiles);
  const [stats, setStats] = useState({
    total: 0,
    healthIssues: 0,
    reproduction: 0,
    feedingsDue: 0,
  });
  const [lastFeedings, setLastFeedings] = useState<Record<string, string>>({});
  const [upcomingHatchings, setUpcomingHatchings] = useState<any[]>([]);
  const [reptilesWithHealthIssues, setReptilesWithHealthIssues] = useState<Set<string>>(new Set());
  const [reptilesWithReproduction, setReptilesWithReproduction] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (user) {
      fetchReptiles();
      
      // Subscribe to real-time updates for all data tables
      const channel = supabase
        .channel('data-changes')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'feedings' },
          () => fetchReptiles()
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'reptiles' },
          () => fetchReptiles()
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'health_records' },
          () => fetchReptiles()
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'reproduction_observations' },
          () => fetchReptiles()
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'weight_records' },
          () => fetchReptiles()
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user]);

  const fetchReptiles = async () => {
    try {
      queryClient.invalidateQueries({ queryKey: ["daily-tasks"] });
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) return;

      const { data, error } = await supabase
        .from("reptiles")
        .select("*")
        .in("status", ["active", "for_sale"]) 
        .eq("user_id", authUser.id)
        .order("created_at", { ascending: false })
        .limit(6);

      if (error) throw error;
      
      const reptileData = data || [];
      setReptiles(reptileData);
      
      // Fetch last feeding for each reptile
      const feedingsMap: Record<string, string> = {};
      for (const reptile of reptileData) {
        const { data: feedingData } = await supabase
          .from("feedings")
          .select("feeding_date")
          .eq("reptile_id", reptile.id)
          .order("feeding_date", { ascending: false })
          .limit(1)
          .maybeSingle();
        
        if (feedingData) {
          const daysSince = calculateDaysSince(feedingData.feeding_date);
          feedingsMap[reptile.id] = daysSince;
        } else {
          feedingsMap[reptile.id] = "Jamais";
        }
      }
      setLastFeedings(feedingsMap);
      
      // Calculate stats without requiring a database foreign-key join on health_records.
      const { data: allActiveReptiles, error: activeReptilesError } = await supabase
        .from("reptiles")
        .select("id")
        .in("status", ["active", "for_sale"])
        .eq("user_id", authUser.id);

      if (activeReptilesError) throw activeReptilesError;
      const activeReptileIds = new Set((allActiveReptiles || []).map((r) => r.id));
      const total = activeReptileIds.size;

      // Count unresolved health issues belonging to the owner's visible animals.
      const { data: healthData, error: healthError } = await supabase
        .from("health_records")
        .select("reptile_id")
        .eq("resolved", false)
        .eq("user_id", authUser.id);

      if (healthError) throw healthError;
      const validHealthRecords = (healthData || []).filter((h) => activeReptileIds.has(h.reptile_id));
      const healthIssues = validHealthRecords.length;
      
      // Track reptiles with health issues
      const healthIssueReptileIds = new Set(validHealthRecords.map(h => h.reptile_id));
      setReptilesWithHealthIssues(healthIssueReptileIds);
      
      // Count reptiles with active hatching observations (only those with expected_hatch_date)
      const { data: reproductionData, error: reproductionError } = await supabase
        .from("reproduction_observations")
        .select("reptile_id, partner_id, action, reptiles!reproduction_observations_reptile_id_fkey(id, status, user_id)")
        .eq("user_id", authUser.id)
        .eq("closed", false)
        .not("expected_hatch_date", "is", null)
        .eq("reptiles.status", "active")
        .eq("reptiles.user_id", authUser.id);
      
      if (reproductionError) throw reproductionError;
      
      // Filter out observations where reptile is null (archived/deleted)
      const validObservations = (reproductionData || []).filter(r => r.reptiles !== null);
      const uniqueReproductionReptiles = new Set(validObservations.map(r => r.reptile_id));
      const reproduction = uniqueReproductionReptiles.size;
      
      // Get all active reproduction observations (en présence or accouplement)
      const { data: allReproData } = await supabase
        .from("reproduction_observations")
        .select("reptile_id, partner_id, action")
        .eq("user_id", authUser.id)
        .eq("closed", false);
      
      // Track reptiles with reproduction activity (both main reptile and partner)
      const reproReptileIds = new Set<string>();
      (allReproData || []).forEach(r => {
        reproReptileIds.add(r.reptile_id);
        if (r.partner_id) reproReptileIds.add(r.partner_id);
      });
      setReptilesWithReproduction(reproReptileIds);
      
      // Calculate feedings due - count reptiles to feed within 10 days
      const { data: reptilesWithInterval } = await supabase
        .from("reptiles")
        .select("id, feeding_interval_days")
        .eq("status", "active")
        .eq("user_id", authUser.id)
        .not("feeding_interval_days", "is", null);
      
      let feedingsDue = 0;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      for (const reptile of reptilesWithInterval || []) {
        const { data: lastFeeding } = await supabase
          .from("feedings")
          .select("feeding_date")
          .eq("reptile_id", reptile.id)
          .order("feeding_date", { ascending: false })
          .limit(1)
          .maybeSingle();
        
        let nextFeedingDate: Date;
        
        if (lastFeeding) {
          const lastFeedDate = parseDay(lastFeeding.feeding_date);
          lastFeedDate.setHours(0, 0, 0, 0);
          nextFeedingDate = new Date(lastFeedDate);
          nextFeedingDate.setDate(nextFeedingDate.getDate() + (reptile.feeding_interval_days || 0));
        } else {
          // No feeding recorded yet, consider as due today
          nextFeedingDate = today;
        }
        
        // Calculate days difference (negative = overdue, 0 = today, positive = upcoming)
        const daysDifference = Math.floor((nextFeedingDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        
        // Count only if feeding is due within 10 days or overdue
        if (daysDifference <= 10) {
          feedingsDue++;
        }
      }
      
      setStats({ total, healthIssues, reproduction, feedingsDue });

      // Fetch upcoming hatchings
      const hatchingToday = new Date();
      hatchingToday.setHours(0, 0, 0, 0);
      
      const { data: hatchingData, error: hatchingError } = await supabase
        .from("reproduction_observations")
        .select(`
          reptile_id, 
          expected_hatch_date,
          reptiles!reproduction_observations_reptile_id_fkey (
            id,
            name,
            species,
            image_url,
            status,
            sex
          )
        `)
        .eq("user_id", authUser.id)
        .not("expected_hatch_date", "is", null)
        .gte("expected_hatch_date", toDayISO(hatchingToday))
        .eq("reptiles.status", "active")
        .eq("reptiles.sex", "female")
        .eq("closed", false)
        .order("expected_hatch_date", { ascending: true })
        .limit(6);

      if (hatchingError) throw hatchingError;

      // Map reptile details for each hatching
      const hatchingsWithDetails = (hatchingData || [])
        .filter((hatching: any) => hatching.reptiles)
        .map((hatching: any) => {
          const reptileData = hatching.reptiles;
          const hatchDate = parseDay(hatching.expected_hatch_date);
          hatchDate.setHours(0, 0, 0, 0);
          const diffTime = hatchDate.getTime() - hatchingToday.getTime();
          const daysUntilHatch = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          return {
            id: reptileData.id,
            name: reptileData.name,
            species: reptileData.species,
            image_url: reptileData.image_url,
            status: reptileData.status,
            expectedHatchDate: hatching.expected_hatch_date,
            daysUntilHatch,
          };
        });

      setUpcomingHatchings(hatchingsWithDetails);
    } catch (error) {
      console.error("Error fetching reptiles:", error);
    }
  };

  const calculateDaysSince = (dateString: string) => {
    const feedDate = parseDay(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    feedDate.setHours(0, 0, 0, 0);
    
    const diffTime = today.getTime() - feedDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    // Day count only: the wording is chosen when displayed, in the current language.
        return String(diffDays);
  };

  const fedLabel = (reptileId: string) => {
    const stored = lastFeedings[reptileId];
    if (stored === undefined) return t("common.never");
    const days = Number(stored);
    if (days === 0) return t("timeAgo.today");
    if (days === 1) return t("timeAgo.yesterday");
    return t("timeAgo.daysAgo", { days });
  };

  const calculateAge = (birthDate: string) => {
    const birth = parseDay(birthDate);
    const today = new Date();
    const years = today.getFullYear() - birth.getFullYear();
    const months = today.getMonth() - birth.getMonth();
    
    if (years > 0) {
      return years > 1 ? t("timeAgo.yearsPlural", { count: years }) : t("timeAgo.years", { count: years });
    }
    return t("timeAgo.months", { count: months });
  };

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center">{t("common.loading")}</div>;
  }

  if (!user) {
    return <Navigate to="/welcome" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      {/* Hero Section */}
      <div className="relative h-64 md:h-80 overflow-hidden md:mt-16">
        <img 
          src={jungleHero} 
          alt="Jungle amazonienne"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        <div className="absolute bottom-8 left-4 right-4 md:left-8">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-2">
            {t("common.appName")} <span className="sr-only">{tx("— Tableau de bord d'élevage")}</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            {t("common.tagline")}
          </p>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 md:pb-8" style={{ paddingBottom: 'calc(6rem + env(safe-area-inset-bottom))' }}>
        {/* Tester Trial Banner */}
        <TesterTrialBanner />
        <PremiumNudges />
        <OnboardingChecklist refreshKey={reptiles.length} />
        <TodayPanel />
        
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          <StatsCard
            title={t("stats.totalReptiles")}
            value={stats.total.toString()}
            icon={Users}
            onClick={() => navigate("/all-reptiles")}
          />
          <StatsCard
            title={t("stats.feedingsDue")}
            value={stats.feedingsDue.toString()}
            icon={Calendar}
            onClick={() => navigate("/feedings-due")}
          />
          <StatsCard
            title={t("stats.health")}
            value={stats.healthIssues.toString()}
            icon={Activity}
            onClick={() => navigate("/health")}
          />
          <StatsCard
            title={tx("Reproduction et Éclosion")}
            value={stats.reproduction.toString()}
            icon={TrendingUp}
            onClick={() => navigate("/reproduction")}
          />
        </div>

        {/* Upcoming Hatchings */}
        {upcomingHatchings.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground">{tx("Éclosions en cours")}</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingHatchings.map((hatching) => (
                <HatchingCard
                  key={hatching.id}
                  reptileId={hatching.id}
                  reptileName={hatching.name}
                  reptileSpecies={hatching.species}
                  expectedHatchDate={hatching.expectedHatchDate}
                  daysUntilHatch={hatching.daysUntilHatch}
                  image={hatching.image_url}
                />
              ))}
            </div>
          </div>
        )}

        {/* Recent Reptiles */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">{t("reptile.recentReptiles")}</h2>
            <AddReptileDialog onReptileAdded={fetchReptiles} />
          </div>
          
          {reptiles.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-border rounded-lg">
              <p className="text-muted-foreground mb-4">{tx("Aucun reptile pour le moment")}</p>
              <AddReptileDialog onReptileAdded={fetchReptiles} />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reptiles.map((reptile) => (
                <ReptileCard
                  key={reptile.id}
                  id={reptile.id}
                  name={reptile.name}
                  species={reptile.species}
                  age={reptile.birth_date ? calculateAge(reptile.birth_date) : tx("Inconnu")}
                  weight={`${reptile.weight || 0}g`}
                  lastFed={fedLabel(reptile.id)}
                  image={reptile.image_url}
                  hasHealthIssue={reptilesWithHealthIssues.has(reptile.id)}
                  hasReproductionActivity={reptilesWithReproduction.has(reptile.id)}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Index;
