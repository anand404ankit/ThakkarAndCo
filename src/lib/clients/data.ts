import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Client } from "./constants";
import type { ClientFormValues } from "./validation";

/** Active admins and staff, for the "Assigned to" dropdown. */
export async function getAssignableStaff() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("active", true)
    .in("role", ["admin", "staff"])
    .order("full_name");
  return (data ?? []).map((p) => ({ id: p.id as string, name: (p.full_name as string) || "Unnamed" }));
}

export async function getClient(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("clients")
    .select("*, assigned:profiles!clients_assigned_to_fkey(full_name)")
    .eq("id", id)
    .maybeSingle();
  return data as (Client & { assigned: { full_name: string | null } | null }) | null;
}

export const emptyClientValues: ClientFormValues = {
  clientType: "",
  name: "",
  dateOfBirth: "",
  email: "",
  mobile: "",
  addressLine: "",
  city: "",
  stateCode: "",
  pincode: "",
  pan: "",
  aadhaar: "",
  gstin: "",
  tan: "",
  services: [],
  assignedTo: "",
  status: "draft",
  notes: "",
};

export function clientToFormValues(c: Client): ClientFormValues {
  return {
    clientType: c.client_type,
    name: c.name,
    dateOfBirth: c.date_of_birth ?? "",
    email: c.email ?? "",
    mobile: c.mobile ?? "",
    addressLine: c.address_line ?? "",
    city: c.city ?? "",
    stateCode: c.state_code ?? "",
    pincode: c.pincode ?? "",
    pan: c.pan ?? "",
    aadhaar: "",
    gstin: c.gstin ?? "",
    tan: c.tan ?? "",
    services: c.services,
    assignedTo: c.assigned_to ?? "",
    status: c.status,
    notes: c.notes ?? "",
  };
}
