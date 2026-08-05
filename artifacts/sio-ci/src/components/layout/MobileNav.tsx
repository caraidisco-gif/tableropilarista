import { Link, useLocation } from "wouter";
import { LayoutDashboard, CalendarDays, Megaphone } from "lucide-react";

const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/eventos", label: "Eventos", icon: CalendarDays },
  { path: "/comunicados", label: "Comunicados", icon: Megaphone },
];

export default function MobileNav() {
  const [location] = useLocation();

  const isActive = (path: string) => {
    if (path === "/") return location === "/";
    return location.startsWith(path);
  };

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-border z-50"
      data-testid="mobile-nav"
    >
      <div className="flex">
        {navItems.map(({ path, label, icon: Icon }) => {
          const active = isActive(path);
          return (
            <Link key={path} href={path}>
              <a
                className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium transition-colors ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
                data-testid={`mobile-nav-${label.toLowerCase()}`}
              >
                <Icon size={20} />
                <span>{label}</span>
              </a>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
