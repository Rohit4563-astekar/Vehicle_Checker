import { useEffect, useState } from "react";
import { Users, Trash2, Loader2, Search, Car, Calendar, Mail, RefreshCw } from "lucide-react";
import { supabase } from "@/lib/supabase";
import AdminLayout from "@/components/admin/AdminLayout";
import Toast from "@/components/dashboard/Toast";

const AdminUsers = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const load = async () => {
    setLoading(true);

    // Fetch profiles
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name, email, created_at")
      .order("created_at", { ascending: false });

    // Fetch ALL vehicles (needs public read RLS policy)
    const { data: vehicles } = await supabase
      .from("vehicles")
      .select("user_id, number, owner, created_at")
      .order("created_at", { ascending: false });

    // Build vehicle map: user_id -> { numbers[], ownerName, earliest_join }
    const vehicleMap = new Map<string, { numbers: string[]; owner: string; joined: string }>();
    for (const v of vehicles || []) {
      if (!vehicleMap.has(v.user_id)) {
        vehicleMap.set(v.user_id, { numbers: [v.number], owner: v.owner, joined: v.created_at });
      } else {
        const entry = vehicleMap.get(v.user_id)!;
        if (!entry.numbers.includes(v.number)) entry.numbers.push(v.number);
      }
    }

    if (profiles && profiles.length > 0) {
      const merged = profiles.map((p: any) => {
        const vData = vehicleMap.get(p.id);
        return {
          id: p.id,
          name: p.full_name || vData?.owner || "—",
          email: p.email || "—",
          joined: p.created_at,
          vehicles: vData?.numbers || [],
          vehicleCount: vData?.numbers.length || 0,
        };
      });
      // Also add users who have vehicles but no profile
      for (const [uid, vData] of vehicleMap.entries()) {
        if (!merged.find((u: any) => u.id === uid)) {
          merged.push({ id: uid, name: vData.owner, email: "—", joined: vData.joined, vehicles: vData.numbers, vehicleCount: vData.numbers.length });
        }
      }
      setUsers(merged);
    } else {
      // Fallback: build entirely from vehicles
      const list: any[] = [];
      for (const [uid, vData] of vehicleMap.entries()) {
        list.push({ id: uid, name: vData.owner, email: "—", joined: vData.joined, vehicles: vData.numbers, vehicleCount: vData.numbers.length });
      }
      setUsers(list);
    }

    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleDeleteUserData = async (userId: string) => {
    setDeleting(userId);
    await Promise.all([
      supabase.from("vehicles").delete().eq("user_id", userId),
      supabase.from("notifications").delete().eq("user_id", userId),
      supabase.from("fines").update({ user_id: null }).eq("user_id", userId),
    ]);
    setDeleting(null);
    setToast({ msg: "User data cleared.", type: "success" });
    load();
  };

  const filtered = users.filter((u) =>
    !search ||
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.id?.toLowerCase().includes(search.toLowerCase()) ||
    u.vehicles?.some((v: string) => v.includes(search.toUpperCase()))
  );

  return (
    <AdminLayout>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      <div className="space-y-5 animate-fade-up">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-center">
            <p className="text-white/40 text-xs uppercase tracking-wider">Total Users</p>
            <p className="text-white text-2xl font-bold font-display mt-1">{users.length}</p>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-center">
            <p className="text-white/40 text-xs uppercase tracking-wider">With Vehicles</p>
            <p className="text-green-400 text-2xl font-bold font-display mt-1">
              {users.filter((u) => u.vehicleCount > 0).length}
            </p>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-center">
            <p className="text-white/40 text-xs uppercase tracking-wider">Total Saved</p>
            <p className="text-orange-400 text-2xl font-bold font-display mt-1">
              {users.reduce((s, u) => s + u.vehicleCount, 0)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email or vehicle..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 text-sm outline-none focus:border-orange-500/50"
            />
          </div>
          <button onClick={load} className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white/50 hover:text-white transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
          <span className="text-white/40 text-sm shrink-0">{filtered.length} users</span>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-white/5 border border-white/10 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 rounded-2xl bg-white/5 border border-white/10 text-center">
            <Users className="w-12 h-12 text-white/20" />
            <p className="text-white/50 font-medium">No users found</p>
            <p className="text-white/30 text-sm max-w-xs">
              Run the SQL schema in Supabase to create the profiles table and trigger. Users will appear here after signing up.
            </p>
            <div className="px-4 py-3 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-300 text-xs text-left max-w-sm">
              <p className="font-semibold mb-1">Quick fix — run in Supabase SQL Editor:</p>
              <code className="text-orange-200/70 text-xs">
                Run the full supabase-schema.sql file
              </code>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((u) => (
              <div key={u.id} className="rounded-2xl bg-white/5 border border-white/10 p-4 hover:border-white/20 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-500/20 border border-orange-500/30 flex items-center justify-center text-orange-400 font-bold text-sm shrink-0">
                      {(u.name !== "—" ? u.name : u.email)?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm">{u.name !== "—" ? u.name : "No name"}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Mail className="w-3 h-3 text-white/30" />
                        <p className="text-white/40 text-xs">{u.email}</p>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteUserData(u.id)}
                    disabled={deleting === u.id}
                    title="Clear user data"
                    className="p-1.5 rounded-lg bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 transition-colors disabled:opacity-50 shrink-0"
                  >
                    {deleting === u.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-3 text-xs text-white/40">
                  <span className="flex items-center gap-1">
                    <Car className="w-3.5 h-3.5 text-orange-400" />
                    {u.vehicleCount} vehicle{u.vehicleCount !== 1 ? "s" : ""} saved
                  </span>
                  {u.joined && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-orange-400" />
                      Joined {new Date(u.joined).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                    </span>
                  )}
                  <span className="text-white/20 font-mono text-xs">{u.id.slice(0, 12)}...</span>
                </div>

                {u.vehicles?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {u.vehicles.slice(0, 6).map((v: string) => (
                      <span key={v} className="text-xs px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 text-white/50 font-mono">
                        {v}
                      </span>
                    ))}
                    {u.vehicles.length > 6 && (
                      <span className="text-xs px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 text-white/30">
                        +{u.vehicles.length - 6} more
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminUsers;
