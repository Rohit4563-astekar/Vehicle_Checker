import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, Car, FileText, AlertCircle,
  BarChart2, Bell, Settings, LogOut, Shield, Menu, X, ChevronRight, Sun, Moon
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useTheme } from "@/lib/ThemeContext";

const ADMIN_EMAIL = "admin@gmail.com";

const navItems = [
  { name: "Dashboard", route: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Users", route: "/admin/users", icon: Users },
  { name: "Vehicles", route: "/admin/vehicles", icon: Car },
  { name: "Records", route: "/admin/records", icon: FileText },
  { name: "Fines", route: "/admin/fines", icon: AlertCircle },
  { name: "Reports", route: "/admin/reports", icon: BarChart2 },
  { name: "Notifications", route: "/admin/notifications", icon: Bell },
  { name: "Settings", route: "/admin/settings", icon: Settings },
];

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const currentPage = navItems.find((n) => n.route === location.pathname)?.name || "Admin";

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user || data.user.email !== ADMIN_EMAIL) navigate("/login");
    });
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  return (
    <div className="min-h-screen panel-bg flex" style={{ color: "hsl(var(--panel-text))" }}>
      {sidebarOpen && <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <aside className={`fixed top-0 left-0 z-50 h-full w-64 flex flex-col border-r transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
        style={{ background: "hsl(var(--panel-sidebar))", borderColor: "hsl(var(--panel-border))" }}>
        <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: "hsl(var(--panel-border))" }}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-orange-400 flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-base font-bold font-display" style={{ color: "hsl(var(--panel-text))" }}>VehicleCheck</p>
              <p className="text-orange-400 text-xs font-semibold">Admin Panel</p>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden" style={{ color: "hsl(var(--panel-text-muted))" }}><X className="w-5 h-5" /></button>
        </div>

        <div className="p-4 border-b" style={{ borderColor: "hsl(var(--panel-border))" }}>
          <div className="flex items-center gap-3 p-3 rounded-xl bg-orange-500/10 border border-orange-500/20">
            <div className="w-9 h-9 rounded-full bg-orange-500/30 border border-orange-500/40 flex items-center justify-center text-orange-400 font-bold">A</div>
            <div>
              <p className="text-sm font-medium" style={{ color: "hsl(var(--panel-text))" }}>Administrator</p>
              <p className="text-orange-400/70 text-xs">{ADMIN_EMAIL}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.route;
            return (
              <Link key={item.route} to={item.route} onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${active ? "bg-orange-500/20 text-orange-400 border border-orange-500/20" : ""}`}
                style={!active ? { color: "hsl(var(--panel-text-muted))" } : {}}
                onMouseEnter={(e) => { if (!active) (e.currentTarget as HTMLElement).style.background = "hsl(var(--panel-hover))"; }}
                onMouseLeave={(e) => { if (!active) (e.currentTarget as HTMLElement).style.background = ""; }}>
                <Icon className={`w-4 h-4 shrink-0 ${active ? "text-orange-400" : ""}`} />
                {item.name}
                {active && <ChevronRight className="w-3.5 h-3.5 ml-auto text-orange-400" />}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t" style={{ borderColor: "hsl(var(--panel-border))" }}>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium hover:text-red-400 hover:bg-red-500/10 transition-all" style={{ color: "hsl(var(--panel-text-muted))" }}>
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-14 flex items-center gap-4 px-4 md:px-6 border-b" style={{ background: "hsl(var(--panel-sidebar))", borderColor: "hsl(var(--panel-border))", backdropFilter: "blur(16px)" }}>
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden" style={{ color: "hsl(var(--panel-text-muted))" }}><Menu className="w-5 h-5" /></button>
          <h1 className="font-semibold font-display" style={{ color: "hsl(var(--panel-text))" }}>{currentPage}</h1>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={toggle}
              className="p-2 rounded-lg transition-colors hover:bg-orange-500/10"
              style={{ color: "hsl(var(--panel-text-muted))" }}
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}>
              {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <span className="text-xs bg-orange-500/20 text-orange-400 border border-orange-500/30 px-3 py-1 rounded-full font-semibold">Admin</span>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
};

export default AdminLayout;
