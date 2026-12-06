import { tx } from "@/lib/uiText";
import { Home, List, Tag, Settings, Waves, User, Shield, BarChart3, GitBranch, Bell, Dna, HeartPulse, BookOpen, Thermometer } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import LanguageSelector from "./LanguageSelector";
import ThemeToggle from "./ThemeToggle";
import { useIsMobile } from "@/hooks/use-mobile";
import { useBottomInset } from "@/hooks/useBottomInset";

import { Button } from "./ui/button";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { Badge } from "./ui/badge";
import { useUserRole } from "@/hooks/useUserRole";
import { useSubscription } from "@/hooks/useSubscription";
import { useFeedingNotifications } from "@/hooks/useFeedingNotifications";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Capacitor } from "@capacitor/core";
import { dailyT } from "@/lib/dailyI18n";

const isIOSWeb = (): boolean => {
  // Sur iOS natif (Capacitor), NFC fonctionne via le plugin Capawesome
  if (Capacitor.isNativePlatform()) return false;
  const userAgent = navigator.userAgent.toLowerCase();
  return /iphone|ipad|ipod/.test(userAgent);
};

const Navigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isMobile = useIsMobile();
  
  const { user } = useAuth();
  const { isAdmin } = useUserRole();
  const { subscribed } = useSubscription();
  const { totalDueCount, overdueCount, feedingsDue } = useFeedingNotifications();

  // Extraire le pseudo de l'email (partie avant @)
  const userDisplayName = user?.email?.split('@')[0] || null;
  
  const nfcButtonBottom = `calc(5rem + env(safe-area-inset-bottom))`;
  
  const navItems = [
    { icon: Home, label: t("common.home"), path: "/" },
    { icon: List, label: t("common.reptiles"), path: "/reptiles" },
    { icon: Tag, label: t("common.forSale"), path: "/for-sale" },
    { icon: Settings, label: t("common.settings"), path: "/settings" },
  ];

  const handleNFCClick = () => {
    if (isIOSWeb()) {
      toast.info(t("nfc.iosNotSupported"), {
        description: t("nfc.iosNotSupportedDescription"),
        duration: 6000,
      });
    } else {
      navigate("/nfc");
    }
  };

  return (
    <>
      <nav className="bg-card/80 backdrop-blur-lg border-t border-border/50 fixed left-0 right-0 bottom-0 z-50 md:top-0 md:bottom-auto pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-7xl mx-auto px-1 sm:px-2 pl-[max(0.25rem,env(safe-area-inset-left))] pr-[max(0.25rem,env(safe-area-inset-right))]">
          <div className="flex items-center justify-between h-16">
            <div className="flex min-w-0 items-center justify-around md:justify-start md:gap-2 lg:gap-8 flex-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex min-w-0 min-h-[44px] flex-col md:flex-row items-center justify-center gap-0.5 md:gap-2 px-0.5 md:px-1.5 py-2 rounded-lg transition-all duration-300 flex-1 max-w-[80px] md:flex-none md:max-w-none ${
                      isActive
                        ? "text-primary bg-primary/10"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    <span className="text-[9px] md:text-sm font-medium text-center leading-tight md:whitespace-nowrap">{item.label}</span>
                  </Link>
                );
              })}
              <LanguageSelector />
            </div>
            <div className="flex shrink-0 items-center gap-0 md:gap-1 lg:gap-2 [&_button]:h-11 [&_button]:w-7 [&_button]:px-0 md:[&_button]:w-auto md:[&_button]:px-2">
              {/* Feeding notifications bell */}
              {totalDueCount > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="relative" aria-label={tx("Notifications")}>
                      <Bell className={`w-4 h-4 ${overdueCount > 0 ? 'text-destructive' : 'text-primary'}`} />
                      <span className={`absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full text-[10px] font-bold flex items-center justify-center text-primary-foreground ${overdueCount > 0 ? 'bg-destructive' : 'bg-primary'}`}>
                        {totalDueCount}
                      </span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-72">
                    <div className="px-3 py-2 border-b border-border">
                      <p className="text-sm font-semibold">🍽️ {t("feedingSchedule.feedingsToSchedule")}</p>
                    </div>
                    {feedingsDue.slice(0, 5).map((item) => (
                      <DropdownMenuItem
                        key={item.reptileId}
                        onClick={() => navigate(`/reptile/${item.reptileId}?tab=feeding`)}
                        className="flex items-center justify-between"
                      >
                        <span className="text-sm truncate">{item.reptileName}</span>
                        <Badge
                          variant={item.daysUntil < 0 ? "destructive" : item.daysUntil === 0 ? "default" : "secondary"}
                          className="ml-2 text-[10px] flex-shrink-0"
                        >
                          {item.daysUntil < 0
                            ? t("feedingSchedule.overdueBy", { days: Math.abs(item.daysUntil) })
                            : item.daysUntil === 0
                            ? t("feedingSchedule.today")
                            : t("feedingSchedule.inDaysShort", { days: item.daysUntil })}
                        </Badge>
                      </DropdownMenuItem>
                    ))}
                    {feedingsDue.length > 5 && (
                      <DropdownMenuItem onClick={() => navigate("/feedings-due")} className="text-primary text-sm justify-center">
                        {t("feedingSchedule.seeAll", { count: feedingsDue.length })}
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              {subscribed && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="gap-1.5 text-primary">
                      <BarChart3 className="w-4 h-4" />
                      <span className="hidden lg:inline">Premium</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => navigate("/analytics")}>
                      <BarChart3 className="w-4 h-4 mr-2" />
                      {t("analytics.title")}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate("/genealogy")}>
                      <GitBranch className="w-4 h-4 mr-2" />
                      {t("genealogy.title")}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate("/morph-calculator")}>
                      <Dna className="w-4 h-4 mr-2" />
                      {t("morphCalculator.title")}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate("/health-dashboard")}>
                      <HeartPulse className="w-4 h-4 mr-2" />
                      {t("healthDashboard.title")}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate("/terrariums")}>
                      <Thermometer className="w-4 h-4 mr-2" />
                      {dailyT(i18n.language).terrariums}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate("/register")}>
                      <BookOpen className="w-4 h-4 mr-2" />
                      {tx("Registre entrées/sorties")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              {isAdmin && (
                <Link
                  to="/admin"
                  className={`flex min-h-[44px] w-7 md:w-auto items-center justify-center gap-1.5 md:px-2 py-1.5 rounded-lg transition-all ${
                    location.pathname === "/admin"
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  <Shield className="w-4 h-4" />
                  <span className="text-sm font-medium hidden lg:inline">Admin</span>
                </Link>
              )}
              {userDisplayName && !isMobile && (
                <Badge variant="outline" className="hidden lg:flex items-center gap-1.5 px-3 py-1.5">
                  <User className="w-3.5 h-3.5" />
                  <span className="text-sm font-medium max-w-[120px] truncate">{userDisplayName}</span>
                </Badge>
              )}
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>

      {isMobile && Capacitor.isNativePlatform() && (
        <Button
          onClick={handleNFCClick}
          size="icon"
          style={{ bottom: nfcButtonBottom }}
          className="fixed right-4 z-40 h-16 w-16 rounded-full shadow-lg hover:shadow-xl transition-all bg-gradient-to-br from-primary to-primary/80 border-2 border-primary-foreground/20"
          aria-label={tx("Lecteur NFC")}
        >
          <Waves className="h-7 w-7" />
        </Button>
      )}
    </>
  );
};

export default Navigation;
