export type VehicleStatus = "Active" | "Expired" | "Blacklisted";

export interface VehicleData {
  number: string;
  owner: string;
  model: string;
  type: string;
  registrationDate: string;
  status: VehicleStatus;
  rc: { status: string; expiry: string };
  insurance: { status: string; expiry: string };
  puc: { status: string; expiry: string };
  pendingFines: number;
  fitness: { status: string; expiry: string };
  fines: { id: number; date: string; location: string; amount: number; status: string }[];
}

export const mockVehicle: VehicleData = {
  number: "MH 12 AB 1234",
  owner: "Rahul Sharma",
  model: "Toyota Innova Crysta",
  type: "SUV",
  registrationDate: "2021-06-15",
  status: "Active",
  rc: { status: "Valid", expiry: "2031-06-14" },
  insurance: { status: "Valid", expiry: "2025-04-10" },
  puc: { status: "Expired", expiry: "2024-12-01" },
  pendingFines: 2,
  fitness: { status: "Valid", expiry: "2026-06-14" },
  fines: [
    { id: 1, date: "2024-11-10", location: "Pune Highway", amount: 1500, status: "Unpaid" },
    { id: 2, date: "2024-09-22", location: "Mumbai Expressway", amount: 500, status: "Paid" },
    { id: 3, date: "2024-07-05", location: "Nashik Road", amount: 2000, status: "Unpaid" },
  ],
};

export const sahilVehicle: VehicleData = {
  number: "KA 22 ME 0790",
  owner: "Sahil Astekar",
  model: "Mahindra XUV700",
  type: "SUV",
  registrationDate: "2024-09-01",
  status: "Active",
  rc: { status: "Valid", expiry: "2034-08-31" },
  insurance: { status: "Valid", expiry: "2025-09-01" },
  puc: { status: "Valid", expiry: "2025-09-01" },
  pendingFines: 0,
  fitness: { status: "Valid", expiry: "2027-08-31" },
  fines: [],
};

export const ka22cd9125Vehicle: VehicleData = {
  number: "KA 22 CD 9125",
  owner: "Vehicle Owner",
  model: "Unknown Model",
  type: "Car",
  registrationDate: "2020-01-01",
  status: "Active",
  rc: { status: "Valid", expiry: "2030-01-01" },
  insurance: { status: "Valid", expiry: "2026-01-01" },
  puc: { status: "Valid", expiry: "2025-12-01" },
  pendingFines: 1,
  fitness: { status: "Valid", expiry: "2027-01-01" },
  fines: [
    { id: 1, date: "2025-01-15", location: "Signal Jumping", amount: 500, status: "Unpaid" },
  ],
};

// Vehicle lookup map — normalize by removing spaces and uppercasing
export const vehicleDB: Record<string, VehicleData> = {
  "MH12AB1234": mockVehicle,
  "KA22ME0790": sahilVehicle,
  "KA22CD9125": ka22cd9125Vehicle,
};

export const lookupVehicle = (query: string): VehicleData | null => {
  const key = query.replace(/\s+/g, "").toUpperCase();
  return vehicleDB[key] ?? null;
};

export const recentSearches = [
  { number: "KA 22 ME 0790", model: "Mahindra XUV700", status: "Active" },
  { number: "DL 01 CA 5678", model: "Honda City", status: "Active" },
  { number: "TN 22 XY 3456", model: "Hyundai Creta", status: "Active" },
];
