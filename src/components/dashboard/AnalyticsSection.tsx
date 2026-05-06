import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { TrendingUp, Route } from "lucide-react";

const distanceData = [
  { day: "Mon", km: 42 }, { day: "Tue", km: 78 }, { day: "Wed", km: 35 },
  { day: "Thu", km: 90 }, { day: "Fri", km: 55 }, { day: "Sat", km: 120 }, { day: "Sun", km: 30 },
];

const usageData = [
  { month: "Oct", trips: 18 }, { month: "Nov", trips: 24 }, { month: "Dec", trips: 15 },
  { month: "Jan", trips: 30 }, { month: "Feb", trips: 22 }, { month: "Mar", trips: 28 },
];

const tooltipStyle = {
  backgroundColor: "hsl(220,85%,12%)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "8px",
  color: "#fff",
  fontSize: "12px",
};

const AnalyticsSection = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-up" style={{ animationDelay: "0.4s" }}>
      {/* Distance chart */}
      <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
        <div className="flex items-center gap-2 mb-5">
          <Route className="w-5 h-5 text-orange-400" />
          <div>
            <h2 className="text-white font-semibold font-display">Weekly Distance</h2>
            <p className="text-white/40 text-xs">Kilometers driven per day</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={distanceData} barSize={28}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="day" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(255,255,255,0.05)" }} />
            <Bar dataKey="km" fill="hsl(25,100%,50%)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Usage trend */}
      <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
        <div className="flex items-center gap-2 mb-5">
          <TrendingUp className="w-5 h-5 text-orange-400" />
          <div>
            <h2 className="text-white font-semibold font-display">Usage Trend</h2>
            <p className="text-white/40 text-xs">Monthly trips over 6 months</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={usageData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="month" tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line type="monotone" dataKey="trips" stroke="hsl(25,100%,50%)" strokeWidth={2.5} dot={{ fill: "hsl(25,100%,50%)", r: 4 }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AnalyticsSection;
