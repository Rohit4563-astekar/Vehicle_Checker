import { useState } from "react";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import VehicleSummaryCard from "@/components/dashboard/VehicleSummaryCard";
import StatusGrid from "@/components/dashboard/StatusGrid";
import MapSection from "@/components/dashboard/MapSection";
import VehicleTimeline from "@/components/dashboard/VehicleTimeline";
import FinesSection from "@/components/dashboard/FinesSection";
import AnalyticsSection from "@/components/dashboard/AnalyticsSection";
import RecentSearches from "@/components/dashboard/RecentSearches";
import { mockVehicle, lookupVehicle, VehicleData } from "@/data/mockVehicle";

const Skeleton = ({ className }: { className?: string }) => (
  <div className={`rounded-2xl bg-white/5 border border-white/10 animate-pulse ${className}`} />
);

const DashboardSkeleton = () => (
  <div className="space-y-6">
    <Skeleton className="h-40" />
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Skeleton className="h-72" />
      <Skeleton className="h-72" />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Skeleton className="h-64" />
      <Skeleton className="h-64" />
    </div>
    <div className="flex items-center justify-center gap-3 py-4 text-white/40 text-sm">
      <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
      <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
      <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
      <span>Fetching vehicle data...</span>
    </div>
  </div>
);

const VehicleDashboard = () => {
  const [vehicle, setVehicle] = useState<VehicleData>(mockVehicle);
  const [searching, setSearching] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const handleSearch = (query: string) => {
    setSearching(true);
    setNotFound(false);
    setTimeout(() => {
      const found = lookupVehicle(query);
      if (found) {
        setVehicle(found);
      } else {
        setNotFound(true);
      }
      setSearching(false);
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-[hsl(220,85%,6%)] text-white">
      <DashboardHeader onSearch={handleSearch} searching={searching} />
      <main className="max-w-7xl mx-auto px-4 md:px-6 pt-24 pb-12 space-y-6">
        {searching ? (
          <DashboardSkeleton />
        ) : notFound ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
              <span className="text-3xl">🚗</span>
            </div>
            <p className="text-white text-lg font-semibold">Vehicle not found</p>
            <p className="text-white/40 text-sm">No records found for that number. Try <span className="text-orange-400 font-mono">KA22ME0790</span>, <span className="text-orange-400 font-mono">MH12AB1234</span>, or <span className="text-orange-400 font-mono">KA22CD9125</span></p>
          </div>
        ) : (
          <div className={`space-y-6 transition-opacity duration-500 ${searching ? "opacity-0" : "opacity-100"}`}>
            <VehicleSummaryCard vehicle={vehicle} />
            <StatusGrid vehicle={vehicle} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <MapSection />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <VehicleTimeline />
              <FinesSection fines={vehicle.fines} />
            </div>
            <AnalyticsSection />
            <RecentSearches onLoad={handleSearch} />
          </div>
        )}
      </main>
    </div>
  );
};

export default VehicleDashboard;
