// AdminReports — v2
import { useState, useMemo } from "react";
import {
  Download, FileText, Car, Users, ShieldAlert,
  Fuel, TrendingUp, Loader2, ShieldCheck, BarChart2,
} from "lucide-react";
import {
  BarChart, Bar, PieChart, Pie, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Legend,
} from "recharts";
import { vehicleDatabase } from "@/data/vehicleDatabase";
import AdminLayout from "@/components/admin/AdminLayout";
import Toast from "@/components/dashboard/Toast";
import { useTheme } from "@/lib/ThemeContext";
import { getChartTheme } from "@/lib/chartTheme";

const COLORS = ["#f97316", "#3b82f6", "#22c55e", "#a855f7", "#eab308", "#ef4444"];

const reportList = [
  { id: "all",     title: "Full Vehicle Database",  desc: "All vehicles with complete details",          icon: Car },
  { id: "active",  title: "Active Vehicles",         desc: "Vehicles with Active status",                 icon: TrendingUp },
  { id: "expired", title: "Expired Documents",       desc: "Vehicles with expired insurance/PUC/fitness", icon: ShieldAlert },
  { id: "fuel",    title: "Fuel Type Report",        desc: "Breakdown by fuel type",                      icon: Fuel },
  { id: "rto",     title: "RTO-wise Report",         desc: "Vehicles grouped by RTO code",                icon: Users },
  { id: "type",    title: "Vehicle Type Report",     desc: "Breakdown by vehicle type",                   icon: FileText },
];

const today = () => new Date().toISOString().split("T")[0];
const triggerDownload = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
};

export default function AdminReports() {
  const [generating, setGenerating] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const { theme } = useTheme();
  const ct = getChartTheme(theme === "dark");
  const TT = ct.tooltip;
  const TICK = ct.tick;

  /* ── chart data ── */
  const statusData = useMemo(() => {
    const c: Record<string, number> = {};
    vehicleDatabase.forEach((v) => { c[v.status] = (c[v.status] || 0) + 1; });
    return Object.entries(c).map(([name, value]) => ({ name, value }));
  }, []);

  const fuelData = useMemo(() => {
    const c: Record<string, number> = {};
    vehicleDatabase.forEach((v) => { const f = v.fuel_type || "Unknown"; c[f] = (c[f] || 0) + 1; });
    return Object.entries(c).map(([name, value]) => ({ name, value }));
  }, []);

  const typeData = useMemo(() => {
    const c: Record<string, number> = {};
    vehicleDatabase.forEach((v) => { const t = v.type || "Unknown"; c[t] = (c[t] || 0) + 1; });
    return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name, value]) => ({ name, value }));
  }, []);

  const rtoData = useMemo(() => {
    const c: Record<string, number> = {};
    vehicleDatabase.forEach((v) => { const r = v.rto_code || "Unknown"; c[r] = (c[r] || 0) + 1; });
    return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([name, value]) => ({ name, value }));
  }, []);

  const docExpiredData = useMemo(() => [
    { name: "Insurance", value: vehicleDatabase.filter((v) => v.insurance_status === "Expired").length },
    { name: "PUC",       value: vehicleDatabase.filter((v) => v.puc_status === "Expired").length },
    { name: "Fitness",   value: vehicleDatabase.filter((v) => v.fitness_status === "Expired").length },
    { name: "RC",        value: vehicleDatabase.filter((v) => v.rc_status === "Expired").length },
  ], []);

  const radarData = useMemo(() => [
    { doc: "RC",        valid: vehicleDatabase.filter((v) => v.rc_status === "Valid").length,        expired: vehicleDatabase.filter((v) => v.rc_status === "Expired").length },
    { doc: "Insurance", valid: vehicleDatabase.filter((v) => v.insurance_status === "Valid").length, expired: vehicleDatabase.filter((v) => v.insurance_status === "Expired").length },
    { doc: "PUC",       valid: vehicleDatabase.filter((v) => v.puc_status === "Valid").length,       expired: vehicleDatabase.filter((v) => v.puc_status === "Expired").length },
    { doc: "Fitness",   valid: vehicleDatabase.filter((v) => v.fitness_status === "Valid").length,   expired: vehicleDatabase.filter((v) => v.fitness_status === "Expired").length },
  ], []);

  const regTrend = useMemo(() => {
    const c: Record<string, number> = {};
    vehicleDatabase.forEach((v) => {
      const y = v.registration_date?.slice(0, 4);
      if (y && y >= "2015") c[y] = (c[y] || 0) + 1;
    });
    return Object.entries(c).sort((a, b) => a[0].localeCompare(b[0])).map(([year, count]) => ({ year, count }));
  }, []);

  /* ── download ── */
  const handleDownload = async (id: string, title: string) => {
    setGenerating(id);
    await new Promise((r) => setTimeout(r, 1000));

    const summaryCSV = (header: string, entries: [string, number][]) => {
      const blob = new Blob([`${header}\n` + entries.map(([k, v]) => `${k},${v}`).join("\n")], { type: "text/csv" });
      triggerDownload(blob, `${id}_report_${today()}.csv`);
    };

    if (id === "fuel") {
      const c: Record<string, number> = {};
      vehicleDatabase.forEach((v) => { const f = v.fuel_type || "Unknown"; c[f] = (c[f] || 0) + 1; });
      summaryCSV("Fuel Type,Count", Object.entries(c));
    } else if (id === "rto") {
      const c: Record<string, number> = {};
      vehicleDatabase.forEach((v) => { const r = v.rto_code || "Unknown"; c[r] = (c[r] || 0) + 1; });
      summaryCSV("RTO Code,Count", Object.entries(c));
    } else if (id === "type") {
      const c: Record<string, number> = {};
      vehicleDatabase.forEach((v) => { const t = v.type || "Unknown"; c[t] = (c[t] || 0) + 1; });
      summaryCSV("Vehicle Type,Count", Object.entries(c));
    } else {
      let data = vehicleDatabase;
      if (id === "active")  data = vehicleDatabase.filter((v) => v.status === "Active");
      if (id === "expired") data = vehicleDatabase.filter((v) => v.insurance_status === "Expired" || v.puc_status === "Expired" || v.fitness_status === "Expired");
      const headers = "Number,Owner,Model,Type,Status,RC,Insurance,PUC,Fitness,Fuel,RTO\n";
      const rows = data.map((v) => `${v.number},${v.owner},${v.model},${v.type},${v.status},${v.rc_status},${v.insurance_status},${v.puc_status},${v.fitness_status},${v.fuel_type || ""},${v.rto_code || ""}`).join("\n");
      triggerDownload(new Blob([headers + rows], { type: "text/csv" }), `${id}_report_${today()}.csv`);
    }

    setGenerating(null);
    setToast({ msg: `${title} downloaded!`, type: "success" });
  };

  const total      = vehicleDatabase.length;
  const active     = vehicleDatabase.filter((v) => v.status === "Active").length;
  const expired    = vehicleDatabase.filter((v) => v.status === "Expired").length;
  const expiredIns = vehicleDatabase.filter((v) => v.insurance_status === "Expired").length;

  return (
    <AdminLayout>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div className="space-y-6 animate-fade-up">
        <p className="text-white/50 text-sm">Generate and download reports from the vehicle database</p>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {([["Total Vehicles", total, "text-white"], ["Active", active, "text-green-400"], ["Expired", expired, "text-red-400"], ["Expired Insurance", expiredIns, "text-orange-400"]] as const).map(([label, val, color]) => (
            <div key={label} className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
              <p className="text-white/40 text-xs uppercase tracking-wider">{label}</p>
              <p className={`text-2xl font-bold font-display mt-1 ${color}`}>{(val as number).toLocaleString()}</p>
            </div>
          ))}
        </div>

        {/* Download cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reportList.map((r) => (
            <div key={r.id} className="rounded-2xl bg-white/5 border border-white/10 p-5 hover:border-orange-500/20 transition-colors">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-xl bg-orange-500/20 border border-orange-500/30 flex items-center justify-center shrink-0">
                  <r.icon className="w-5 h-5 text-orange-400" />
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">{r.title}</p>
                  <p className="text-white/40 text-xs mt-0.5">{r.desc}</p>
                </div>
              </div>
              <button onClick={() => handleDownload(r.id, r.title)} disabled={generating === r.id}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors disabled:opacity-70">
                {generating === r.id
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating...</>
                  : <><Download className="w-4 h-4" /> Download CSV</>}
              </button>
            </div>
          ))}
        </div>

        {/* ── GRAPHS SECTION ── */}
        <div className="flex items-center gap-3 pt-2">
          <BarChart2 className="w-5 h-5 text-orange-400" />
          <h2 className="text-white font-semibold font-display text-lg">Analytics & Charts</h2>
        </div>

        {/* Row 1 — Status Pie + Fuel Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
            <p className="text-white font-semibold font-display mb-0.5">Vehicle Status</p>
            <p className="text-white/40 text-xs mb-4">Distribution by registration status</p>
            <ResponsiveContainer width="100%" height={230}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" outerRadius={85} dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={TT} />
                <Legend formatter={(v) => <span style={{ color: ct.legendText, fontSize: 12 }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
            <p className="text-white font-semibold font-display mb-0.5">Fuel Type Breakdown</p>
            <p className="text-white/40 text-xs mb-4">Number of vehicles per fuel type</p>
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={fuelData} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} />
                <XAxis dataKey="name" tick={TICK} axisLine={false} tickLine={false} />
                <YAxis tick={TICK} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT} cursor={{ fill: ct.cursor }} />
                <Bar dataKey="value" name="Vehicles" radius={[6, 6, 0, 0]}>
                  {fuelData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Row 2 — Vehicle Types + Expired Docs */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
            <p className="text-white font-semibold font-display mb-0.5">Vehicle Types</p>
            <p className="text-white/40 text-xs mb-4">Top vehicle categories in database</p>
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={typeData} layout="vertical" barSize={18}>
                <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} horizontal={false} />
                <XAxis type="number" tick={TICK} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={TICK} axisLine={false} tickLine={false} width={80} />
                <Tooltip contentStyle={TT} cursor={{ fill: ct.cursor }} />
                <Bar dataKey="value" name="Vehicles" fill="#f97316" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
            <p className="text-white font-semibold font-display mb-0.5">Expired Documents</p>
            <p className="text-white/40 text-xs mb-4">Count of vehicles with expired documents</p>
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={docExpiredData} barSize={40}>
                <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} />
                <XAxis dataKey="name" tick={TICK} axisLine={false} tickLine={false} />
                <YAxis tick={TICK} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT} cursor={{ fill: ct.cursor }} />
                <Bar dataKey="value" name="Vehicles" fill="#ef4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Row 3 — RTO Bar (full width) */}
        <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
          <p className="text-white font-semibold font-display mb-0.5">Top RTO Zones</p>
          <p className="text-white/40 text-xs mb-4">Vehicles registered per RTO code (top 10)</p>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={rtoData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} />
              <XAxis dataKey="name" tick={TICK} axisLine={false} tickLine={false} />
              <YAxis tick={TICK} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TT} cursor={{ fill: ct.cursor }} />
              <Bar dataKey="value" name="Vehicles" fill="#3b82f6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Row 4 — Radar + Line */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
            <div className="flex items-center gap-2 mb-0.5">
              <ShieldCheck className="w-4 h-4 text-orange-400" />
              <p className="text-white font-semibold font-display">Document Compliance</p>
            </div>
            <p className="text-white/40 text-xs mb-4">Valid vs Expired across all document types</p>
            <ResponsiveContainer width="100%" height={250}>
              <RadarChart data={radarData}>
                <PolarGrid stroke={ct.polarGrid} />
                <PolarAngleAxis dataKey="doc" tick={{ fill: ct.polarAngleTick, fontSize: 12 }} />
                <Radar name="Valid"   dataKey="valid"   stroke="#22c55e" fill="#22c55e" fillOpacity={0.25} />
                <Radar name="Expired" dataKey="expired" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} />
                <Tooltip contentStyle={TT} />
                <Legend formatter={(v) => <span style={{ color: ct.legendText, fontSize: 12 }}>{v}</span>} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
            <div className="flex items-center gap-2 mb-0.5">
              <TrendingUp className="w-4 h-4 text-orange-400" />
              <p className="text-white font-semibold font-display">Registration Trend</p>
            </div>
            <p className="text-white/40 text-xs mb-4">New vehicles registered per year (2015+)</p>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={regTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke={ct.grid} />
                <XAxis dataKey="year" tick={TICK} axisLine={false} tickLine={false} />
                <YAxis tick={TICK} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT} />
                <Line type="monotone" dataKey="count" name="Registrations"
                  stroke="#f97316" strokeWidth={2.5}
                  dot={{ fill: "#f97316", r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </AdminLayout>
  );
}
