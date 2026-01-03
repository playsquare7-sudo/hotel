import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string;
  trend?: string;
  icon: LucideIcon;
  trendUp?: boolean;
}

export function StatsCard({ title, value, trend, icon: Icon, trendUp }: StatsCardProps) {
  return (
    <div className="bg-card border border-border/50 p-6 rounded-2xl shadow-lg shadow-black/20 hover:border-primary/30 transition-all duration-300">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground tracking-wide uppercase">{title}</p>
          <h3 className="text-3xl font-serif font-bold text-foreground mt-2">{value}</h3>
          {trend && (
            <p className={cn("text-xs font-medium mt-1 flex items-center", trendUp ? "text-emerald-500" : "text-rose-500")}>
              {trendUp ? "↑" : "↓"} {trend}
            </p>
          )}
        </div>
        <div className="p-3 bg-white/5 rounded-xl border border-white/10 text-primary">
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}
