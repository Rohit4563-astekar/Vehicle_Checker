import { useEffect, useState, useMemo } from "react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis } from "recharts";
import { TrendingUp, Route, Plus, Loader2, X, ShieldCheck, BarChart2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { TripLog, Vehicle } from "@/lib/types";
import UserLayout from "@/components/layout/UserLayout";
import Toast from "@/components/dashboard/Toast";
import { useTheme } from "@/lib/ThemeContext";
import { getChartTheme } from "@/lib/chartTheme";

const COLORS = ["#22c55e", "#ef4444", "#f97316", "#3b82f6", "#a855f7"];

const Analytics = () => {
  const [trips, setTrips] = useState<TripLog[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [filter, setFilter] = useState<"weekly" | "monthly">("weekly");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [form, setForm] = useState({ vehicle_id: "", date: "", distance_km: "", trips: "" });
  const { theme } = useTheme();
  const ct = getChartTheme(theme === "dark");
  const tooltipStyle = ct.tooltip;
  const TICK = ct.tick;

  const load = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const [t, v] = await Promise.all([
      supabase.from("trip_logs").select("*").eq("user_id", user.id).order("date", { ascending: true }),
      supabase.from("vehicles").select("id, number").eq("user_id", user.id),
    ]);
    setTrips(t.data || []);
    setVehicles(v.data as any || []);
    if (v.data?.[0]) setForm((f) => ({ ...f, vehicle_id: v.data![0].id }));
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from("trip_logs").insert({ ...form, distance_km: parseInt(form.distance_km), trips: parseInt(form.trips), user_id: user!.id });
    setSaving(false);
    if (error) { setToast({ msg: error.message, type: "error" }); return; }
    setToast({ msg: "Trip log added!", type: "success" });
    setShowForm(false);
    load();
  };

  const weeklyData = trips.slice(-7).map((t) => ({ day: new Date(t.date).toLocaleDateString("en-IN", { weekday: "short" }), km: t.distance_km }));
  const monthlyData = trips.slice(-6).map((t) => ({ month: new Date(t.date).toLocaleDateString("en-IN", { month: "short" }), trips: t.trips }));

  const totalKm = trips.reduce((s, t) => s + t.distance_km, 0);
  const totalTrips = trips.reduce((s, t) => s + t.trips, 0);
  const avgKm = trips.length ? Math.round(totalKm / trips.length) : 0;

  // Fleet analytics from vehicles
  const statusPieData = useMemo(() => {
    const c: Record<string, number> = {};
    vehicles.forEach((v) => { c[v.status] = (c[v.status] || 0) + 1; });
    return Object.entries(c).map(([name, value]) => ({ name, value }));
  }, [vehicles]);

  const docRadarData = useMemo(() => [
    { doc: "RC",        valid: vehicles.filter((v) => v.rc_status === "Valid").length,        expired: vehicles.filter((v) => v.rc_status === "Expired").length },
    { doc: "Insurance", valid: vehicles.filter((v) => v.insurance_status === "Valid").length, expired: vehicles.filter((v) => v.insurance_status === "Expired").length },
    { doc: "PUC",       valid: vehicles.filter((v) => v.puc_status === "Valid").length,       expired: vehicles.filter((v) => v.puc_status === "Expired").length },
    { doc: "Fitness",   valid: vehicles.filter((v) => v.fitness_status === "Valid").length,   expired: vehicles.filter((v) => v.fitness_status === "Expired").length },
  ], [vehicles]);

  return (
    <UserLayout>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      <div className="space-y-6 animate-fade-up">
        <div className="grid grid-cols-3 gap-4">
          {[["Total Distance", `${totalKm} km`, "text-blue-400"], ["Total Trips", totalTrips, "text-orange-400"], ["Avg/Day", `${avgKm} km`, "text-green-400"]].map(([l, v, c]) => (
            <div key={l as string} className="rounded-2xl bg-white/5 border border-white/10 p-4 text-center">
              <p className="text-white/40 text-xs uppercase tracking-wider">{l}</p>
              <p className={`text-2xl font-bold font-display mt-1 ${c}`}>{v}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {(["weekly", "monthly"] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors capitalize ${filter === f ? "bg-orange-500/20 border-orange-500/30 text-orange-400" : "bg-white/5 border-white/10 text-white/50 hover:text-white"}`}>{f}</button>
            ))}
          </div>
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors">
            <Plus className="w-4 h-4" /> Log Trip
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">{[...Array(2)].map((_, i) => <div key={i} className="h-64 rounded-2xl bg-white/5 border border-white/10 animate-pulse" />)}</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
              <div className="flex items-center gap-2 mb-5">
                <Route className="w-5 h-5 text-orange-400" />
                <div>
                  <h2 className="text-white font-semibold font-display">{filter === "weekly" ? "Weekly Distance" : "Monthly Distance"}</h2>
                  <p className="text-white/40 text-xs">Kilometers driven</p>
                </div>
              </div>
              {weeklyData.length === 0 ? (
                <div className="h-44 flex items-center justify-center text-white/30 text-sm">No data yet — log a trip</div>
              ) : (
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={filter === "weekly" ? weeklyData : monthlyData.map((m) => ({ day: m.month, km: m.trips * 15 }))} barSize={28}>
                    <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} />
                    <XAxis dataKey="day" tick={TICK} axisLine={false} tickLine={false} />
                    <YAxis tick={TICK} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: ct.cursor }} />
                    <Bar dataKey="km" fill="hsl(25,100%,50%)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
              <div className="flex items-center gap-2 mb-5">
                <TrendingUp className="w-5 h-5 text-orange-400" />
                <div>
                  <h2 className="text-white font-semibold font-display">Usage Trend</h2>
                  <p className="text-white/40 text-xs">Monthly trips</p>
                </div>
              </div>
              {monthlyData.length === 0 ? (
                <div className="h-44 flex items-center justify-center text-white/30 text-sm">No data yet — log a trip</div>
              ) : (
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="month" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Line type="monotone" dataKey="trips" stroke="hsl(25,100%,50%)" strokeWidth={2.5} dot={{ fill: "hsl(25,100%,50%)", r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Fleet Analytics ── */}
      {!loading && vehicles.length > 0 && (
        <div className="space-y-4 mt-6">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-orange-400" />
            <h2 className="text-white font-semibold font-display">Fleet Analytics</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Fleet Status Donut */}
            <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
              <p className="text-white font-semibold font-display mb-0.5">Fleet Status</p>
              <p className="text-white/40 text-xs mb-4">Active vs Expired vs Blacklisted</p>
              {statusPieData.length === 0 ? (
                <div className="h-44 flex items-center justify-center text-white/30 text-sm">No vehicles added yet</div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={statusPieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                      {statusPieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend formatter={(v) => <span style={{ color: "rgba(255,255,255,0.6)", fontSize: 12 }}>{v}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Document Health Radar */}
            <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
              <div className="flex items-center gap-2 mb-0.5">
                <ShieldCheck className="w-4 h-4 text-orange-400" />
                <p className="text-white font-semibold font-display">Document Health</p>
              </div>
              <p className="text-white/40 text-xs mb-4">Valid vs Expired across all documents</p>
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={docRadarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.08)" />
                  <PolarAngleAxis dataKey="doc" tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 12 }} />
                  <Radar name="Valid"   dataKey="valid"   stroke="#22c55e" fill="#22c55e" fillOpacity={0.25} />
                  <Radar name="Expired" dataKey="expired" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend formatter={(v) => <span style={{ color: "rgba(255,255,255,0.6)", fontSize: 12 }}>{v}</span>} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowForm(false)} />
          <div className="relative w-full max-w-sm rounded-2xl border border-white/10 shadow-2xl theme-modal">
            <div className="flex items-center justify-between p-5 border-b border-white/10">
              <h2 className="text-white font-semibold font-display">Log Trip</h2>
              <button onClick={() => setShowForm(false)} className="text-white/40 hover:text-white p-1 rounded-lg hover:bg-white/10"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAdd} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="text-white/50 text-xs uppercase tracking-wider">Vehicle</label>
                <select value={form.vehicle_id} onChange={(e) => setForm({ ...form, vehicle_id: e.target.value })} required className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50">
                  {vehicles.map((v) => <option key={v.id} value={v.id} className="bg-[hsl(220,85%,10%)]">{(v as any).number}</option>)}
                </select>
              </div>
              {[["Date", "date", "date"], ["Distance (km)", "distance_km", "number"], ["Number of Trips", "trips", "number"]].map(([label, name, type]) => (
                <div key={name} className="space-y-1">
                  <label className="text-white/50 text-xs uppercase tracking-wider">{label}</label>
                  <input type={type} value={(form as any)[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} required
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50 placeholder:text-white/20" placeholder={label as string} />
                </div>
              ))}
              <button type="submit" disabled={saving} className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition-colors disabled:opacity-70 flex items-center justify-center gap-2">
                {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : "Save Trip"}
              </button>
            </form>
          </div>
        </div>
      )}
    </UserLayout>
  );
};

export default Analytics;
