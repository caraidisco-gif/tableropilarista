import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  CalendarDays,
  Megaphone,
  GraduationCap,
  ChevronRight,
} from "lucide-react";

const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/eventos", label: "Eventos", icon: CalendarDays },
  { path: "/comunicados", label: "Comunicados", icon: Megaphone },
];

export default function Sidebar() {
  const [location] = useLocation();

  const isActive = (path: string) => {
    if (path === "/") return location === "/";
    return location.startsWith(path);
  };

  return (
    <aside
      data-testid="sidebar"
      className="hidden md:flex flex-col w-64 min-h-screen"
      style={{ backgroundColor: "#1E3A8A" }}
    >
      {/* Brand */}
      <div className="px-6 py-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
            style={{ backgroundColor: "#2563EB" }}
          >
            <GraduationCap size={18} />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">S.I.O.C.I.</p>
            <p className="text-white/60 text-xs leading-tight mt-0.5">El Tablero Pilarista</p>
          </div>
        </div>
        <p className="text-white/40 text-xs mt-3 leading-snug">
          I.E. Nuestra Señora del Pilar
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-1">
        {navItems.map(({ path, label, icon: Icon }) => {
          const active = isActive(path);
          return (
            <Link key={path} href={path}>
              <a
                data-testid={`nav-${label.toLowerCase()}`}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group ${
                  active
                    ? "bg-white/15 text-white"
                    : "text-white/65 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={18} className={active ? "text-white" : "text-white/60 group-hover:text-white"} />
                <span className="flex-1">{label}</span>
                {active && <ChevronRight size={14} className="text-white/50" />}
              </a>
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="px-4 py-5 border-t border-white/10">
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
            style={{ backgroundColor: "#2563EB" }}
          >
            EV
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-medium truncate">Prof. Erika Villafañe</p>
            <p className="text-white/50 text-xs truncate">Coordinadora Académica</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
