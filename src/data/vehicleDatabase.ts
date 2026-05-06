import csvRaw from "../../sample-vehicles.csv?raw";

export interface VehicleRecord {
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
  insurance_company: string;
  insurance_policy: string;
  puc_status: string;
  puc_expiry: string;
  fitness_status: string;
  fitness_expiry: string;
  fuel_type: string;
  engine_number: string;
  chassis_number: string;
  rto_code: string;
}

// Parse a date that may be DD-MM-YYYY or YYYY-MM-DD into YYYY-MM-DD
const normalizeDate = (d: string): string => {
  if (!d) return "";
  d = d.trim();
  if (/^\d{2}-\d{2}-\d{4}$/.test(d)) {
    const [day, month, year] = d.split("-");
    return `${year}-${month}-${day}`;
  }
  return d;
};

const parseCSV = (): VehicleRecord[] => {
  const lines = csvRaw.split("\n").map((l) => l.trim()).filter(Boolean);
  const records: VehicleRecord[] = [];

  for (const line of lines) {
    // Split on comma or tab, handle mixed delimiters
    const cols = line.split(/,|\t/).map((c) => c.trim());
    if (cols.length < 19) continue;

    // First column may be "NUMBER OWNER" (space-separated) or just NUMBER
    let number = cols[0];
    let owner = cols[1];

    // Handle case where number and owner are merged in col[0] with a space
    const spaceIdx = number.search(/\s/);
    if (spaceIdx > 0 && spaceIdx < 12) {
      owner = number.slice(spaceIdx + 1).trim();
      number = number.slice(0, spaceIdx).trim();
    }

    // Skip header row
    if (number.toLowerCase() === "number") continue;

    const status = (cols[5] || "Active").trim() as "Active" | "Expired" | "Blacklisted";

    records.push({
      number: number.replace(/\s+/g, "").toUpperCase(),
      owner: owner || cols[1],
      model: cols[2] || "",
      type: cols[3] || "",
      registration_date: normalizeDate(cols[4]),
      status,
      rc_status: cols[6] || "Valid",
      rc_expiry: normalizeDate(cols[7]),
      insurance_status: cols[8] || "Valid",
      insurance_expiry: normalizeDate(cols[9]),
      insurance_company: cols[10] || "",
      insurance_policy: cols[11] || "",
      puc_status: cols[12] || "Valid",
      puc_expiry: normalizeDate(cols[13]),
      fitness_status: cols[14] || "Valid",
      fitness_expiry: normalizeDate(cols[15]),
      fuel_type: cols[16] || "",
      engine_number: cols[17] || "",
      chassis_number: cols[18] || "",
      rto_code: cols[19] || "",
    });
  }

  return records;
};

export const vehicleDatabase: VehicleRecord[] = parseCSV();

export const searchVehicle = (query: string): VehicleRecord | null => {
  const key = query.replace(/\s+/g, "").toUpperCase();
  return vehicleDatabase.find((v) => v.number === key) ?? null;
};
