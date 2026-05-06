import { VehicleRecord } from "@/data/vehicleDatabase";

const KEY = "vc_search_history";

export interface SearchEntry extends VehicleRecord {
  searched_at: string;
}

export const getSearchHistory = (): SearchEntry[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
};

export const addToSearchHistory = (vehicle: VehicleRecord) => {
  const history = getSearchHistory().filter((v) => v.number !== vehicle.number);
  const entry: SearchEntry = { ...vehicle, searched_at: new Date().toISOString() };
  const updated = [entry, ...history].slice(0, 50);
  localStorage.setItem(KEY, JSON.stringify(updated));
};

export const clearSearchHistory = () => {
  localStorage.removeItem(KEY);
};
