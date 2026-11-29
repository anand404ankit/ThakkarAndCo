"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canEdit, requireUser } from "@/lib/auth";
import {
  readClientForm,
  validateClient,
  type ClientFormValues,
  type FieldErrors,
} from "@/lib/clients/validation";
import { createClient } from "@/lib/supabase/server";

export type ClientFormState = {
  values?: ClientFormValues;
  errors?: FieldErrors;
  formError?: string;
};

/** Today's date in India, as YYYY-MM-DD. */
function todayInIndia() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

/** Creates a client (no `id` in the form) or updates one (`id` present). */
export async function saveClient(
  _prev: ClientFormState,
  formData: FormData,
): Promise<ClientFormState> {
  const user = await requireUser();
  if (!canEdit(user)) return { formError: "Viewers can't add or edit clients." };

  const id = String(formData.get("id") ?? "");
  const values = readClientForm(formData);
  if (!id) {
    // New clients: the button pressed decides whether this is a draft or a full onboarding.
    values.status = formData.get("intent") === "active" ? "active" : "draft";
  }

  const supabase = await createClient();

  let hasAadhaarOnFile = false;
  if (id) {
    const { data: existing } = await supabase
      .from("clients")
      .select("aadhaar_last4")
      .eq("id", id)
      .maybeSingle();
    if (!existing) return { values, formError: "This client no longer exists." };
    hasAadhaarOnFile = Boolean(existing.aadhaar_last4);
  }

  const { errors, data } = validateClient(values, {
    hasAadhaarOnFile,
    today: todayInIndia(),
  });
  if (!data) {
    return { values, errors, formError: "Please fix the highlighted fields." };
  }
  if (data.client_type !== "individual") data.aadhaar_last4 = null;

  const result = id
    ? await supabase.from("clients").update(data).eq("id", id).select("id").single()
    : await supabase.from("clients").insert(data).select("id").single();

  if (result.error) {
    if (result.error.code === "23505") {
      const field = result.error.message.includes("gstin") ? "gstin" : "pan";
      return {
        values,
        errors: {
          [field]: `A client with this ${field === "pan" ? "PAN" : "GSTIN"} is already onboarded.`,
        },
        formError: "This client already exists.",
      };
    }
    console.error("saveClient failed:", result.error);
    return { values, formError: `Could not save the client: ${result.error.message}` };
  }

  revalidatePath("/clients");
  redirect(`/clients/${result.data.id}`);
}
