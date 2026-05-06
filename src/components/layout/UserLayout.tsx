import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Car, History, AlertCircle, BarChart2,
  FileText, Bell, User, LogOut, Search, Menu, X, ChevronRight, Sun, Moon
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useTheme } from "@/lib/ThemeContext";

const navItems = [
  { name: "Dashboard", route: "/dashboard", icon: LayoutDashboard },
  { name: "My Vehicles", route: "/vehicles", icon: Car },
  { name: "Vehicle History", route: "/history", icon: History },
  { name: "Fines & Challans", route: "/fines", icon: AlertCircle },
  { name: "Analytics", route: "/analytics", icon: BarChart2 },
  { name: "Reports", route: "/reports", icon: FileText },
  { name: "Notifications", route: "/notifications", icon: Bell },
  { name: "Profile", route: "/profile", icon: User },
];

const UserLayout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userName, setUserName] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserName(data.user?.user_metadata?.full_name || data.user?.email || "User");
    });
    supabase
      .from("notifications")
      .select("id", { count: "exact" })
      .eq("read", false)
      .then(({ count }) => setUnreadCount(count || 0));
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const currentPage = navItems.find((n) => n.route === location.pathname)?.name || "Dashboard";

  return (
    <div className="min-h-screen panel-bg text-[hsl(var(--panel-text))] flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 z-50 h-full w-64 flex flex-col border-r panel-border transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
        style={{ background: "hsl(var(--panel-sidebar))", borderColor: "hsl(var(--panel-border))" }}>
        {/* Logo */}
        <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: "hsl(var(--panel-border))" }}>
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-orange-400 flex items-center justify-center">
              <Search className="w-4 h-4 text-white" />
            </div>
            <span className="text-base font-bold font-display" style={{ color: "hsl(var(--panel-text))" }}>VehicleCheck</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden panel-muted hover:panel-text">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User info */}
        <div className="p-4 border-b" style={{ borderColor: "hsl(var(--panel-border))" }}>
          <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: "hsl(var(--panel-hover))" }}>
            <div className="w-9 h-9 rounded-full bg-orange-500/20 border border-orange-500/30 flex items-center justify-center text-orange-400 font-bold text-sm">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate" style={{ color: "hsl(var(--panel-text))" }}>{userName}</p>
              <p className="text-xs" style={{ color: "hsl(var(--panel-text-muted))" }}>Vehicle Owner</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.route;
            return (
              <Link
                key={item.route}
                to={item.route}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  active ? "bg-orange-500/20 text-orange-400 border border-orange-500/20" : ""
                }`}
                style={!active ? { color: "hsl(var(--panel-text-muted))" } : {}}
                onMouseEnter={(e) => { if (!active) (e.currentTarget as HTMLElement).style.background = "hsl(var(--panel-hover))"; }}
                onMouseLeave={(e) => { if (!active) (e.currentTarget as HTMLElement).style.background = ""; }}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? "text-orange-400" : ""}`} />
                {item.name}
                {item.name === "Notifications" && unreadCount > 0 && (
                  <span className="ml-auto text-xs bg-red-500 text-white px-1.5 py-0.5 rounded-full font-bold">{unreadCount}</span>
                )}
                {active && <ChevronRight className="w-3.5 h-3.5 ml-auto text-orange-400" />}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t" style={{ borderColor: "hsl(var(--panel-border))" }}>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium hover:text-red-400 hover:bg-red-500/10 transition-all duration-200" style={{ color: "hsl(var(--panel-text-muted))" }}>
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-14 flex items-center gap-4 px-4 md:px-6 border-b" style={{ background: "hsl(var(--panel-sidebar))", borderColor: "hsl(var(--panel-border))", backdropFilter: "blur(16px)" }}>
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden" style={{ color: "hsl(var(--panel-text-muted))" }}>
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="font-semibold font-display" style={{ color: "hsl(var(--panel-text))" }}>{currentPage}</h1>
          <div className="ml-auto flex items-center gap-2">
            {/* Theme toggle */}
            <button onClick={toggle}
              className="p-2 rounded-lg transition-colors hover:bg-orange-500/10"
              style={{ color: "hsl(var(--panel-text-muted))" }}
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}>
              {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <Link to="/notifications" className="relative p-2 rounded-lg transition-colors hover:bg-orange-500/10" style={{ color: "hsl(var(--panel-text-muted))" }}>
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-orange-500 rounded-full" />}
            </Link>
            <Link to="/profile" className="p-2 rounded-lg transition-colors hover:bg-orange-500/10" style={{ color: "hsl(var(--panel-text-muted))" }}>
              <User className="w-5 h-5" />
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 md:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default UserLayout;
