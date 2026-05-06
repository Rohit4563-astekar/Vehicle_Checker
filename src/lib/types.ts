export interface Vehicle {
  id: string;
  user_id: string;
  number: string;
  owner: string;
  model: string;
  type: string;
  registration_date: string;
  status: "Active" | "Expired" | "Blacklisted";
  rc_status: string;
  rc_expiry: string;
  insurance_status: string;
  insurance_expiry: string;
  insurance_company?: string;
  insurance_policy?: string;
  puc_status: string;
  puc_expiry: string;
  fitness_status: string;
  fitness_expiry: string;
  fuel_type?: string;
  engine_number?: string;
  chassis_number?: string;
  rto_code?: string;
  created_at: string;
}

export interface Fine {
  id: string;
  vehicle_id: string;
  user_id: string;
  date: string;
  location: string;
  amount: number;
  status: "Paid" | "Unpaid";
  challan_number?: string;
  created_at: string;
}

export interface HistoryEvent {
  id: string;
  vehicle_id: string;
  user_id: string;
  type: string;
  detail: string;
  date: string;
  extra?: Record<string, string>;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  vehicle_id?: string;
  type: string;
  message: string;
  read: boolean;
  color: "red" | "yellow" | "green";
  created_at: string;
}

export interface TripLog {
  id: string;
  vehicle_id: string;
  user_id: string;
  date: string;
  distance_km: number;
  trips: number;
  created_at: string;
}
