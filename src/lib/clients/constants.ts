export const CLIENT_TYPES = ["individual", "huf", "firm", "llp", "company", "trust"] as const;
export type ClientType = (typeof CLIENT_TYPES)[number];

export const CLIENT_TYPE_LABELS: Record<ClientType, string> = {
  individual: "Individual",
  huf: "HUF",
  firm: "Partnership firm",
  llp: "LLP",
  company: "Company",
  trust: "Trust",
};

/** 4th character of a PAN identifies the holder type. */
export const PAN_HOLDER_CODE: Record<ClientType, string> = {
  individual: "P",
  huf: "H",
  firm: "F",
  llp: "F",
  company: "C",
  trust: "T",
};

export const SERVICES = ["itr", "gst"] as const;
export type Service = (typeof SERVICES)[number];
export const SERVICE_LABELS: Record<Service, string> = { itr: "ITR", gst: "GST" };

export const CLIENT_STATUSES = ["draft", "active", "inactive"] as const;
export type ClientStatus = (typeof CLIENT_STATUSES)[number];
export const CLIENT_STATUS_LABELS: Record<ClientStatus, string> = {
  draft: "Draft",
  active: "Active",
  inactive: "Inactive",
};

/** States and union territories with their GST state codes (first 2 digits of a GSTIN). */
export const STATES: { code: string; name: string }[] = [
  { code: "35", name: "Andaman and Nicobar Islands" },
  { code: "37", name: "Andhra Pradesh" },
  { code: "12", name: "Arunachal Pradesh" },
  { code: "18", name: "Assam" },
  { code: "10", name: "Bihar" },
  { code: "04", name: "Chandigarh" },
  { code: "22", name: "Chhattisgarh" },
  { code: "26", name: "Dadra and Nagar Haveli and Daman and Diu" },
  { code: "07", name: "Delhi" },
  { code: "30", name: "Goa" },
  { code: "24", name: "Gujarat" },
  { code: "06", name: "Haryana" },
  { code: "02", name: "Himachal Pradesh" },
  { code: "01", name: "Jammu and Kashmir" },
  { code: "20", name: "Jharkhand" },
  { code: "29", name: "Karnataka" },
  { code: "32", name: "Kerala" },
  { code: "38", name: "Ladakh" },
  { code: "31", name: "Lakshadweep" },
  { code: "23", name: "Madhya Pradesh" },
  { code: "27", name: "Maharashtra" },
  { code: "14", name: "Manipur" },
  { code: "17", name: "Meghalaya" },
  { code: "15", name: "Mizoram" },
  { code: "13", name: "Nagaland" },
  { code: "21", name: "Odisha" },
  { code: "34", name: "Puducherry" },
  { code: "03", name: "Punjab" },
  { code: "08", name: "Rajasthan" },
  { code: "11", name: "Sikkim" },
  { code: "33", name: "Tamil Nadu" },
  { code: "36", name: "Telangana" },
  { code: "16", name: "Tripura" },
  { code: "09", name: "Uttar Pradesh" },
  { code: "05", name: "Uttarakhand" },
  { code: "19", name: "West Bengal" },
];

export function stateName(code: string | null | undefined) {
  return STATES.find((s) => s.code === code)?.name ?? null;
}

/** A client row as stored in the database. */
export type Client = {
  id: string;
  client_type: ClientType;
  name: string;
  date_of_birth: string | null;
  email: string | null;
  mobile: string | null;
  address_line: string | null;
  city: string | null;
  state_code: string | null;
  pincode: string | null;
  pan: string | null;
  aadhaar_last4: string | null;
  gstin: string | null;
  tan: string | null;
  services: Service[];
  assigned_to: string | null;
  status: ClientStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
};
