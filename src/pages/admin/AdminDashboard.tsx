import { useEffect, useState } from "react";
import { Car, Users, AlertCircle, TrendingUp, Activity, Database, CheckCircle, XCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { vehicleDatabase } from "@/data/vehicleDatabase";
import AdminLayout from "@/components/admin/AdminLayout";

const Stat = ({ icon: Icon, label, value, color }: any) => (
  <div className="rounded-2xl bg-white/5 border border-white/10 p-5 flex items-center gap-4">
    <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}><Icon className="w-5 h-5" /></div>
    <div>
      <p className="text-white/50 text-xs uppercase tracking-wider">{label}</p>
      <p className="text-white text-2xl font-bold font-display mt-0.5">{value}</p>
    </div>
  </div>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState({ saved: 0, fines: 0, users: 0 });
  const [activity, setActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [v, f, sh] = await Promise.all([
        supabase.from("vehicles").select("id", { count: "exact", head: true }),
        supabase.from("fines").select("id", { count: "exact", head: true }),
        supabase.from("vehicles").select("number, owner, created_at").order("created_at", { ascending: false }).limit(8),
      ]);
      setStats({ saved: v.count || 0, fines: f.count || 0, users: 0 });
      setActivity(sh.data || []);
      setLoading(false);
    };
    load();
  }, []);

  const active = vehicleDatabase.filter((v) => v.status === "Active").length;
  const expired = vehicleDatabase.filter((v) => v.status === "Expired").length;
  const expiredIns = vehicleDatabase.filter((v) => v.insurance_status === "Expired").length;

  return (
    <AdminLayout>
      <div className="space-y-6 animate-fade-up">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Stat icon={Database} label="CSV Vehicles" value={vehicleDatabase.length.toLocaleString()} color="bg-blue-500/20 text-blue-400" />
          <Stat icon={Car} label="Saved by Users" value={stats.saved} color="bg-green-500/20 text-green-400" />
          <Stat icon={AlertCircle} label="Pending Fines" value={stats.fines} color="bg-red-500/20 text-red-400" />
          <Stat icon={TrendingUp} label="Expired Insurance" value={expiredIns} color="bg-yellow-500/20 text-yellow-400" />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Stat icon={CheckCircle} label="Active Vehicles" value={active.toLocaleString()} color="bg-green-500/20 text-green-400" />
          <Stat icon={XCircle} label="Inactive Vehicles" value={expired.toLocaleString()} color="bg-red-500/20 text-red-400" />
          <Stat icon={Users} label="Registered Users" value="—" color="bg-purple-500/20 text-purple-400" />
          <Stat icon={Activity} label="Total Records" value={vehicleDatabase.length.toLocaleString()} color="bg-orange-500/20 text-orange-400" />
        </div>

        <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
          <div className="p-5 border-b border-white/10 flex items-center gap-2">
            <Activity className="w-5 h-5 text-orange-400" />
            <h2 className="text-white font-semibold font-display">Recent Activity</h2>
          </div>
          {loading ? (
            <div className="p-5 space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-10 rounded-xl bg-white/5 animate-pulse" />)}</div>
          ) : activity.length === 0 ? (
            <p className="text-white/40 text-sm text-center py-10">No activity yet</p>
          ) : (
            <div>
              {activity.map((a, i) => (
                <div key={i} className="flex items-center justify-between px-5 py-3 border-b border-white/5 hover:bg-white/5 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-500/20 border border-orange-500/30 flex items-center justify-center">
                      <Car className="w-4 h-4 text-orange-400" />
                    </div>
                    <div>
                      <p className="text-white text-sm font-mono font-bold">{a.number}</p>
                      <p className="text-white/40 text-xs">{a.owner} — saved to account</p>
                    </div>
                  </div>
                  <span className="text-white/30 text-xs">{new Date(a.created_at).toLocaleDateString("en-IN")}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
