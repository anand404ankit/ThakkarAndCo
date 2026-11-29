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
  pan: string;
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
  const require = (key: keyof ClientFormValues, label: string) => {
    if (strict && !v[key]) errors[key] = `${label} is required to onboard.`;
  };

  const type = (CLIENT_TYPES as readonly string[]).includes(v.clientType)
    ? (v.clientType as ClientType)
    : null;
  if (!type) errors.clientType = "Choose a client type.";

  if (!v.name) errors.name = "Enter the legal name as per PAN.";

  // PAN
  if (!v.pan) errors.pan = "PAN is required.";
  else if (!PAN_RE.test(v.pan)) errors.pan = "PAN should look like ABCDE1234F.";
  else if (type && v.pan[3] !== PAN_HOLDER_CODE[type]) {
    errors.pan = `The 4th character of a ${CLIENT_TYPE_LABELS[type]} PAN should be "${PAN_HOLDER_CODE[type]}".`;
  }

  // Basic details
  require("dateOfBirth", type === "individual" ? "Date of birth" : "Date of incorporation");
  if (v.dateOfBirth && v.dateOfBirth > opts.today) errors.dateOfBirth = "Date can't be in the future.";

  require("email", "Email");
  if (v.email && !EMAIL_RE.test(v.email)) errors.email = "Enter a valid email address.";

  require("mobile", "Mobile");
  if (v.mobile && !MOBILE_RE.test(v.mobile)) errors.mobile = "Enter a 10-digit Indian mobile number.";

  // Address
  require("addressLine", "Address");
  require("city", "City");
  require("stateCode", "State");
  if (v.stateCode && !STATES.some((s) => s.code === v.stateCode)) errors.stateCode = "Choose a state.";
  require("pincode", "PIN code");
  if (v.pincode && !PINCODE_RE.test(v.pincode)) errors.pincode = "Enter a 6-digit PIN code.";

  // Aadhaar (individuals): validated, then only the last 4 digits are kept.
  if (v.aadhaar) {
    if (type !== "individual") errors.aadhaar = "Aadhaar applies to individuals only.";
    else if (!AADHAAR_RE.test(v.aadhaar)) errors.aadhaar = "Enter the 12-digit Aadhaar number.";
  } else if (strict && type === "individual" && !opts.hasAadhaarOnFile) {
    errors.aadhaar = "Aadhaar is required to onboard an individual.";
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
  if (strict && services.length === 0) errors.services = "Choose at least one service.";
  if (v.assignedTo && !UUID_RE.test(v.assignedTo)) errors.assignedTo = "Choose a team member.";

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
    pan: v.pan,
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
