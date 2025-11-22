import { ReactNode } from "react";
import { Hotel, Calendar, Users, Bed, Settings, BarChart3 } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const navItems = [
    { icon: BarChart3, label: "لوحة التحكم", path: "/" },
    { icon: Calendar, label: "الحجوزات", path: "/bookings" },
    { icon: Bed, label: "الغرف", path: "/rooms" },
    { icon: Users, label: "النزلاء", path: "/guests" },
    { icon: Settings, label: "الإعدادات", path: "/settings" },
  ];

  return (
    <div className="flex min-h-screen bg-background" dir="rtl">
      {/* Sidebar */}
      <aside className="w-64 bg-sidebar border-l border-sidebar-border shadow-lg">
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-accent flex items-center justify-center shadow-glow">
              <Hotel className="w-6 h-6 text-accent-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-sidebar-foreground">فندق العقبة</h1>
              <p className="text-xs text-sidebar-foreground/70">نظام الإدارة</p>
            </div>
          </div>
        </div>
        
        <nav className="p-4 space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className="flex items-center gap-3 px-4 py-3 rounded-lg text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-all duration-200"
              activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-semibold shadow-sm"
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
