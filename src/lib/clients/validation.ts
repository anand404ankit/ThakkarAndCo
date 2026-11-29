import {
  CLIENT_STATUSES,
  CLIENT_TYPE_LABELS,
  CLIENT_TYPES,
  PAN_HOLDER_CODE,
  SERVICES,
  STATES,
  type ClientStatus,
  type ClientType,
  type Service,
} from "./constants";

/** Raw form values, kept as strings so the form can be refilled after an error. */
export type ClientFormValues = {
  clientType: string;
  name: string;
  dateOfBirth: string;
  email: string;
  mobile: string;
  addressLine: string;
  city: string;
  stateCode: string;
  pincode: string;
  pan: string;
  aadhaar: string;
  gstin: string;
  tan: string;
  services: string[];
  assignedTo: string;
  status: string;
  notes: string;
};

export type FieldErrors = Partial<Record<keyof ClientFormValues, string>>;

/** Columns written to public.clients. */
export type ClientWrite = {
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
  gstin: string | null;
  tan: string | null;
  services: Service[];
  assigned_to: string | null;
  status: ClientStatus;
  notes: string | null;
  aadhaar_last4?: string | null;
};

export const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
export const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
export const TAN_RE = /^[A-Z]{4}[0-9]{5}[A-Z]$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_RE = /^[6-9][0-9]{9}$/;
const PINCODE_RE = /^[1-9][0-9]{5}$/;
const AADHAAR_RE = /^[2-9][0-9]{11}$/;
const UUID_RE = /^[0-9a-f-]{36}$/i;

const GSTIN_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Verifies the 15th (check) character of a GSTIN. */
export function isValidGstinChecksum(gstin: string) {
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const product = GSTIN_CHARS.indexOf(gstin[i]) * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(product / 36) + (product % 36);
  }
  return GSTIN_CHARS[(36 - (sum % 36)) % 36] === gstin[14];
}

export const FIELD_LABELS: Record<keyof ClientFormValues, string> = {
  clientType: "Client type",
  name: "Legal name",
  dateOfBirth: "Date of birth / incorporation",
  email: "Email",
  mobile: "Mobile",
  addressLine: "Address",
  city: "City",
  stateCode: "State",
  pincode: "PIN code",
  pan: "PAN",
  aadhaar: "Aadhaar",
  gstin: "GSTIN",
  tan: "TAN",
  services: "Services",
  assignedTo: "Assigned to",
  status: "Status",
  notes: "Notes",
};

/** Fields a draft needs: the "Basic details" section of the form. */
export const DRAFT_REQUIRED = ["clientType", "name", "dateOfBirth", "email", "mobile"] as const;

/** Fields an active (fully onboarded) client needs, besides Aadhaar for individuals. */
export const ONBOARD_REQUIRED = [
  ...DRAFT_REQUIRED,
  "pan",
  "addressLine",
  "city",
  "stateCode",
  "pincode",
  "services",
] as const;

/**
 * Which mandatory fields are still empty for the given status.
 * Only checks presence; format checks happen in validateClient.
 * Safe to use in the browser (enables/disables the form buttons) and on the server.
 */
export function missingRequired(
  v: ClientFormValues,
  level: "draft" | "active",
  hasAadhaarOnFile: boolean,
): (keyof ClientFormValues)[] {
  const fields: readonly (keyof ClientFormValues)[] =
    level === "active" ? ONBOARD_REQUIRED : DRAFT_REQUIRED;
  const missing = fields.filter((k) => {
    const value = v[k];
    return Array.isArray(value) ? value.length === 0 : !value;
  });
  if (level === "active" && v.clientType === "individual" && !v.aadhaar && !hasAadhaarOnFile) {
    missing.push("aadhaar");
  }
  return missing;
}

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();
const upper = (fd: FormData, key: string) => str(fd, key).toUpperCase().replace(/\s+/g, "");
const digits = (fd: FormData, key: string) => str(fd, key).replace(/[\s-]/g, "");

export function readClientForm(fd: FormData): ClientFormValues {
  let mobile = digits(fd, "mobile");
  if (mobile.startsWith("+91")) mobile = mobile.slice(3);
  else if (mobile.length === 12 && mobile.startsWith("91")) mobile = mobile.slice(2);
  else if (mobile.length === 11 && mobile.startsWith("0")) mobile = mobile.slice(1);

  return {
    clientType: str(fd, "clientType"),
    name: str(fd, "name").replace(/\s+/g, " "),
    dateOfBirth: str(fd, "dateOfBirth"),
    email: str(fd, "email").toLowerCase(),
    mobile,
    addressLine: str(fd, "addressLine"),
    city: str(fd, "city"),
    stateCode: str(fd, "stateCode"),
    pincode: digits(fd, "pincode"),
    pan: upper(fd, "pan"),
    aadhaar: digits(fd, "aadhaar"),
    gstin: upper(fd, "gstin"),
    tan: upper(fd, "tan"),
    services: fd.getAll("services").map(String),
    assignedTo: str(fd, "assignedTo"),
    status: str(fd, "status"),
    notes: str(fd, "notes"),
  };
}

/**
 * Validates a client. Drafts only need type, name and PAN; an active client
 * needs everything required for onboarding (see docs/04-client-onboarding.md).
 */
export function validateClient(
  v: ClientFormValues,
  opts: { hasAadhaarOnFile: boolean; today: string },
): { errors: FieldErrors; data?: ClientWrite } {
  const errors: FieldErrors = {};
  const status = (CLIENT_STATUSES as readonly string[]).includes(v.status)
    ? (v.status as ClientStatus)
    : "draft";
  const strict = status === "active";

  const type = (CLIENT_TYPES as readonly string[]).includes(v.clientType)
    ? (v.clientType as ClientType)
    : null;
  if (!type) errors.clientType = "Choose a client type.";

  // PAN (required to onboard; checked below with the other mandatory fields)
  if (!v.pan) {
    // nothing to check yet
  } else if (!PAN_RE.test(v.pan)) errors.pan = "PAN should look like ABCDE1234F.";
  else if (type && v.pan[3] !== PAN_HOLDER_CODE[type]) {
    const label = CLIENT_TYPE_LABELS[type];
    const article = /^[AEIOU]/.test(label) ? "an" : "a";
    errors.pan = `The 4th character of ${article} ${label} PAN should be "${PAN_HOLDER_CODE[type]}".`;
  }

  // Basic details
  if (v.dateOfBirth && v.dateOfBirth > opts.today) errors.dateOfBirth = "Date can't be in the future.";

  if (v.email && !EMAIL_RE.test(v.email)) errors.email = "Enter a valid email address.";

  if (v.mobile && !MOBILE_RE.test(v.mobile)) errors.mobile = "Enter a 10-digit Indian mobile number.";

  // Address
  if (v.stateCode && !STATES.some((s) => s.code === v.stateCode)) errors.stateCode = "Choose a state.";
  if (v.pincode && !PINCODE_RE.test(v.pincode)) errors.pincode = "Enter a 6-digit PIN code.";

  // Aadhaar (individuals): validated, then only the last 4 digits are kept.
  if (v.aadhaar) {
    if (type !== "individual") errors.aadhaar = "Aadhaar applies to individuals only.";
    else if (!AADHAAR_RE.test(v.aadhaar)) errors.aadhaar = "Enter the 12-digit Aadhaar number.";
  }

  // GSTIN
  if (v.gstin) {
    if (!GSTIN_RE.test(v.gstin)) errors.gstin = "GSTIN should be 15 characters, like 36ABCDE1234F1Z5.";
    else if (!isValidGstinChecksum(v.gstin)) errors.gstin = "This GSTIN's check digit is wrong; please re-check it.";
    else if (PAN_RE.test(v.pan) && v.gstin.slice(2, 12) !== v.pan)
      errors.gstin = "GSTIN doesn't contain this client's PAN.";
    else if (v.stateCode && v.gstin.slice(0, 2) !== v.stateCode)
      errors.gstin = `GSTIN state code ${v.gstin.slice(0, 2)} doesn't match the selected state.`;
  }

  if (v.tan && !TAN_RE.test(v.tan)) errors.tan = "TAN should look like ABCD12345E.";

  // Services & assignment
  const services = v.services.filter((s): s is Service =>
    (SERVICES as readonly string[]).includes(s),
  );
  if (v.assignedTo && !UUID_RE.test(v.assignedTo)) errors.assignedTo = "Choose a team member.";

  // Mandatory fields: Basic details for a draft, everything for an active client.
  // Format errors above take precedence.
  for (const key of missingRequired(v, strict ? "active" : "draft", opts.hasAadhaarOnFile)) {
    errors[key] ??=
      key === "services"
        ? "Choose at least one service."
        : strict && !(DRAFT_REQUIRED as readonly string[]).includes(key)
          ? `${FIELD_LABELS[key]} is required to onboard.`
          : `${FIELD_LABELS[key]} is required.`;
  }

  if (Object.keys(errors).length > 0 || !type) return { errors };

  const orNull = (s: string) => s || null;
  const data: ClientWrite = {
    client_type: type,
    name: v.name,
    date_of_birth: orNull(v.dateOfBirth),
    email: orNull(v.email),
    mobile: orNull(v.mobile),
    address_line: orNull(v.addressLine),
    city: orNull(v.city),
    state_code: orNull(v.stateCode),
    pincode: orNull(v.pincode),
    pan: orNull(v.pan),
    gstin: orNull(v.gstin),
    tan: orNull(v.tan),
    services,
    assigned_to: orNull(v.assignedTo),
    status,
    notes: orNull(v.notes),
  };
  if (v.aadhaar) data.aadhaar_last4 = v.aadhaar.slice(-4);
  return { errors, data };
}
