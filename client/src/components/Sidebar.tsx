import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Bed, BookOpen, Utensils, CalendarDays, LogOut } from "lucide-react";
import { useUser, useLogout } from "@/hooks/use-auth";

export function Sidebar() {
  const [location] = useLocation();
  const { data: user } = useUser();
  const { mutate: logout } = useLogout();

  const links = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/rooms", label: "Rooms", icon: Bed },
    { href: "/bookings", label: "Bookings", icon: BookOpen },
    { href: "/restaurant", label: "Restaurant", icon: Utensils },
    { href: "/events", label: "Events", icon: CalendarDays },
  ];

  if (!user) return null;

  return (
    <div className="h-screen w-72 bg-card border-r border-border/50 flex flex-col fixed left-0 top-0 z-20 shadow-2xl shadow-black/50">
      <div className="p-8 pb-4">
        <h1 className="text-3xl font-serif font-bold text-primary tracking-tighter">
          Lumina<span className="text-foreground">.</span>
        </h1>
        <p className="text-xs text-muted-foreground uppercase tracking-widest mt-1">
          Hotel Management
        </p>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location === link.href;
          return (
            <Link key={link.href} href={link.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group cursor-pointer",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                )}
              >
                <Icon className={cn("w-5 h-5", isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-primary transition-colors")} />
                <span className="font-medium text-sm">{link.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border/50 bg-background/30 backdrop-blur-md">
        <div className="flex items-center gap-3 mb-4 px-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center text-primary-foreground font-bold shadow-lg">
            {user.name.charAt(0)}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-semibold truncate">{user.name}</p>
            <p className="text-xs text-muted-foreground truncate capitalize">{user.role}</p>
          </div>
        </div>
        <button
          onClick={() => logout()}
          className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
