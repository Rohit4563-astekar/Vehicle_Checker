import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Bell, User, LogOut, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";

interface Props {
  onSearch: (query: string) => void;
  searching?: boolean;
}

const DashboardHeader = ({ onSearch, searching }: Props) => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) onSearch(query.trim());
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[hsl(220,85%,8%)]/90 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-orange-400 flex items-center justify-center">
            <Search className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold text-white hidden sm:block font-display">VehicleCheck</span>
        </Link>

        <form onSubmit={handleSearch} className="flex-1 max-w-xl mx-auto flex gap-2">
          <div className="relative flex-1">
            {searching
              ? <Loader2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-400 animate-spin" />
              : <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            }
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value.toUpperCase())}
              placeholder="Enter vehicle number... MH 12 AB 1234"
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 plate-input text-sm outline-none focus:border-orange-500/50 focus:ring-2 focus:ring-orange-500/10 transition-all"
            />
          </div>
          <Button type="submit" disabled={searching} className="bg-orange-500 hover:bg-orange-600 text-white shrink-0 disabled:opacity-70">
            {searching ? "Searching..." : "Search"}
          </Button>
        </form>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="ghost" size="icon" className="text-white/60 hover:text-white hover:bg-white/10 relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-orange-500 rounded-full" />
          </Button>
          <Button variant="ghost" size="icon" className="text-white/60 hover:text-white hover:bg-white/10">
            <User className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleLogout} className="text-white/60 hover:text-red-400 hover:bg-red-500/10">
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Search loading bar */}
      {searching && (
        <div className="h-0.5 bg-white/5">
          <div className="h-full bg-orange-500 animate-[shimmer_1.5s_ease-in-out_infinite]" style={{ width: "60%", animation: "pulse 1s ease-in-out infinite" }} />
        </div>
      )}
    </header>
  );
};

export default DashboardHeader;
