import { useEffect, useState } from "react";
import { Car, AlertTriangle, CreditCard, TrendingUp, Search, Loader2, BookmarkPlus, BookmarkCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Vehicle, Fine, Notification } from "@/lib/types";
import { searchVehicle, VehicleRecord } from "@/data/vehicleDatabase";
import { addToSearchHistory } from "@/lib/searchHistory";
import UserLayout from "@/components/layout/UserLayout";
import Toast from "@/components/dashboard/Toast";
import StatusGrid from "@/components/dashboard/StatusGrid";
import MapSection from "@/components/dashboard/MapSection";
import AlertsSection from "@/components/dashboard/AlertsSection";
import VehicleTimeline from "@/components/dashboard/VehicleTimeline";
import FinesSection from "@/components/dashboard/FinesSection";
import AnalyticsSection from "@/components/dashboard/AnalyticsSection";

const StatCard = ({ icon: Icon, label, value, color }: { icon: any; label: string; value: string | number; color: string }) => (
  <div className="rounded-2xl p-5 border bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 flex items-center gap-4">
    <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
      <Icon className="w-5 h-5" />
    </div>
    <div>
      <p className="text-gray-500 dark:text-white/50 text-xs uppercase tracking-wider">{label}</p>
      <p className="text-gray-900 dark:text-white text-xl font-bold font-display mt-0.5">{value}</p>
    </div>
  </div>
);

const Skeleton = ({ className }: { className?: string }) => (
  <div className={`rounded-2xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 animate-pulse ${className}`} />
);

const Dashboard = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [fines, setFines] = useState<Fine[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResult, setSearchResult] = useState<VehicleRecord | null>(null);
  const [searchFines, setSearchFines] = useState<any[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const [v, n] = await Promise.all([
        supabase.from("vehicles").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("notifications").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(10),
      ]);
      setVehicles(v.data || []);
      setNotifications(n.data || []);

      // Fetch fines by vehicle_number for all saved vehicles
      if (v.data && v.data.length > 0) {
        const numbers = v.data.map((veh: any) => veh.number);
        const { data: fineData } = await supabase.from("fines").select("*").in("vehicle_number", numbers).order("created_at", { ascending: false });
        setFines(fineData || []);
      }
      setLoading(false);
    };
    load();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setNotFound(false);
    setSearchResult(null);
    setSearchFines([]);
    setSaved(false);
    await new Promise((r) => setTimeout(r, 600));
    const result = searchVehicle(searchQuery);
    if (result) {
      setSearchResult(result);
      addToSearchHistory(result);
      // Fetch admin-added fines for this plate
      const { data: plateFines } = await supabase
        .from("fines")
        .select("*")
        .eq("vehicle_number", result.number)
        .order("created_at", { ascending: false });
      setSearchFines(plateFines || []);
    } else {
      setNotFound(true);
    }
    setSearching(false);
  };

  const handleSaveVehicle = async () => {
    if (!searchResult) return;
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSaving(false); return; }

    // Check if already saved
    const { data: existing } = await supabase
      .from("vehicles")
      .select("id")
      .eq("user_id", user.id)
      .eq("number", searchResult.number)
      .maybeSingle();

    if (existing) {
      setSaving(false);
      setSaved(true);
      setToast({ msg: "Vehicle already in My Vehicles.", type: "success" });
      return;
    }

    const { error } = await supabase.from("vehicles").insert({
      user_id: user.id,
      number: searchResult.number,
      owner: searchResult.owner,
      model: searchResult.model,
      type: searchResult.type,
      registration_date: searchResult.registration_date,
      status: searchResult.status,
      rc_status: searchResult.rc_status,
      rc_expiry: searchResult.rc_expiry || null,
      insurance_status: searchResult.insurance_status,
      insurance_expiry: searchResult.insurance_expiry || null,
      insurance_company: searchResult.insurance_company,
      insurance_policy: searchResult.insurance_policy,
      puc_status: searchResult.puc_status,
      puc_expiry: searchResult.puc_expiry || null,
      fitness_status: searchResult.fitness_status,
      fitness_expiry: searchResult.fitness_expiry || null,
      fuel_type: searchResult.fuel_type,
      engine_number: searchResult.engine_number,
      chassis_number: searchResult.chassis_number,
      rto_code: searchResult.rto_code,
    });

    setSaving(false);
    if (error) {
      setToast({ msg: error.message, type: "error" });
    } else {
      setSaved(true);
      setToast({ msg: `${searchResult.number} added to My Vehicles!`, type: "success" });
      // Refresh vehicle count
      const { data } = await supabase.from("vehicles").select("*").eq("user_id", user.id);
      setVehicles(data || []);
    }
  };

  const primaryVehicle = searchResult || vehicles[0];
  const activeFines = fines;
  const unpaidFines = activeFines.filter((f) => f.status === "Unpaid");
  const unreadAlerts = notifications.filter((n) => !n.read);

  // Map to shape expected by dashboard components
  const vehicleForComponents = primaryVehicle ? {
    number: primaryVehicle.number,
    owner: primaryVehicle.owner,
    model: primaryVehicle.model,
    type: primaryVehicle.type,
    registrationDate: primaryVehicle.registration_date,
    status: primaryVehicle.status as "Active" | "Expired" | "Blacklisted",
    rc: { status: primaryVehicle.rc_status, expiry: primaryVehicle.rc_expiry },
    insurance: { status: primaryVehicle.insurance_status, expiry: primaryVehicle.insurance_expiry },
    puc: { status: primaryVehicle.puc_status, expiry: primaryVehicle.puc_expiry },
    pendingFines: searchResult
      ? searchFines.filter((f) => f.status === "Unpaid").length
      : activeFines.filter((f) => f.status === "Unpaid" && (f as any).vehicle_number === primaryVehicle.number).length,
    fitness: { status: primaryVehicle.fitness_status, expiry: primaryVehicle.fitness_expiry },
    fines: (searchResult ? searchFines : activeFines.filter((f) => (f as any).vehicle_number === primaryVehicle.number)).map((f) => ({
      id: f.id as any,
      date: f.date,
      location: f.location,
      amount: f.amount,
      status: f.status,
    })),
  } : null;

  if (loading) {
    return (
      <UserLayout>
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-20" />)}
          </div>
          <Skeleton className="h-36" />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-28" />)}
          </div>
        </div>
      </UserLayout>
    );
  }

  return (
    <UserLayout>
      {toast && <Toast message={toast.msg} type={toast.type === "error" ? "error" : "success"} onClose={() => setToast(null)} />}
      <div className="space-y-6 animate-fade-up">
        {/* Search bar */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            {searching
              ? <Loader2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-400 animate-spin" />
              : <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-white/30" />
            }
            <input
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value.toUpperCase()); setNotFound(false); setSearchResult(null); }}
              placeholder="Search vehicle number... e.g. KA22ME0790"
              className="w-full pl-9 pr-4 py-3 rounded-xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-white/25 plate-input text-sm outline-none focus:border-orange-500/50 focus:ring-2 focus:ring-orange-500/10 transition-all"
            />
          </div>
          <button type="submit" disabled={searching} className="px-5 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition-colors disabled:opacity-70 shrink-0">
            {searching ? "Searching..." : "Search"}
          </button>
          {searchResult && (
            <button type="button" onClick={() => { setSearchResult(null); setSearchQuery(""); setNotFound(false); }}
              className="px-4 py-3 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-600 dark:text-white/50 hover:text-gray-900 dark:hover:text-white text-sm transition-colors shrink-0">
              Clear
            </button>
          )}
        </form>

        {notFound && (
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            <Search className="w-4 h-4 shrink-0" />
            No vehicle found for <span className="font-mono font-bold">{searchQuery}</span>. Check the number and try again.
          </div>
        )}
        {/* Quick stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Car} label="My Vehicles" value={vehicles.length} color="bg-blue-500/20 text-blue-400" />
          <StatCard icon={CreditCard} label="Unpaid Fines" value={unpaidFines.length} color="bg-red-500/20 text-red-400" />
          <StatCard icon={AlertTriangle} label="Alerts" value={unreadAlerts.length} color="bg-yellow-500/20 text-yellow-400" />
          <StatCard icon={TrendingUp} label="Total Fines" value={`₹${fines.reduce((s, f) => s + f.amount, 0).toLocaleString()}`} color="bg-orange-500/20 text-orange-400" />
        </div>

        {/* Primary vehicle summary */}
        {primaryVehicle ? (
          <>
            <div className="relative rounded-2xl overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-[hsl(220,85%,15%)] to-[hsl(220,60%,10%)] border border-white/10" />
              <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
              <div className="relative p-6">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-orange-500/20 border border-orange-500/30 flex items-center justify-center shrink-0">
                    <Car className="w-7 h-7 text-orange-400" />
                  </div>
                  <div>
                    <p className="text-white text-2xl font-bold plate-input tracking-widest">{primaryVehicle.number}</p>
                    <p className="text-white/50 text-sm mt-1">{primaryVehicle.owner} · {primaryVehicle.model} · {primaryVehicle.type}</p>
                    <p className="text-white/30 text-xs mt-1">Registered {new Date(primaryVehicle.registration_date).toLocaleDateString("en-IN", { dateStyle: "long" })}</p>
                    {searchResult && (
                      <div className="flex flex-wrap gap-3 mt-2 text-xs text-white/40">
                        <span>Fuel: <span className="text-white/60">{searchResult.fuel_type}</span></span>
                        <span>RTO: <span className="text-white/60">{searchResult.rto_code}</span></span>
                        <span>Insurance: <span className="text-white/60">{searchResult.insurance_company}</span></span>
                        <span>Engine: <span className="text-white/60 font-mono">ENG••••{searchResult.engine_number.slice(-4)}</span></span>
                      </div>
                    )}
                  </div>
                  <span className={`ml-auto text-xs px-3 py-1 rounded-full font-semibold border ${primaryVehicle.status === "Active" ? "bg-green-500/20 text-green-400 border-green-500/30" : "bg-red-500/20 text-red-400 border-red-500/30"}`}>
                    {primaryVehicle.status}
                  </span>
                </div>
                {/* Save to My Vehicles — only show for search results */}
                {searchResult && (
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={handleSaveVehicle}
                      disabled={saving || saved}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                        saved
                          ? "bg-green-500/20 border border-green-500/30 text-green-400 cursor-default"
                          : "bg-orange-500/20 border border-orange-500/30 text-orange-400 hover:bg-orange-500/30"
                      } disabled:opacity-70`}
                    >
                      {saving ? (
                        <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
                      ) : saved ? (
                        <><BookmarkCheck className="w-4 h-4" /> Saved to My Vehicles</>
                      ) : (
                        <><BookmarkPlus className="w-4 h-4" /> Add to My Vehicles</>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <StatusGrid vehicle={vehicleForComponents} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <MapSection />
              <AlertsSection />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <VehicleTimeline />
              <FinesSection fines={vehicleForComponents!.fines} />
            </div>

            <AnalyticsSection />
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center rounded-2xl bg-white/5 border border-white/10">
            <div className="w-16 h-16 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
              <Car className="w-8 h-8 text-orange-400" />
            </div>
            <p className="text-white font-semibold text-lg">Search a vehicle</p>
            <p className="text-white/40 text-sm">Enter a vehicle number above to view its details</p>
          </div>
        )}
      </div>
    </UserLayout>
  );
};

export default Dashboard;
