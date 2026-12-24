import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const FIELD_LIMITS = {
  delegateName: 180,
  organisationName: 180,
  officeAddress: 600,
  designation: 180,
  mobileNumber: 32,
  emailAddress: 254,
  professionalQualification: 600,
  academicQualification: 600,
} as const;

type RegistrationInput = {
  delegateName: string;
  organisationName: string;
  officeAddress: string;
  designation: string;
  mobileNumber: string;
  emailAddress: string;
  professionalQualification: string;
  academicQualification: string;
  paymentDate: string;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = await req.json();
    const action = body?.action;

    if (action === "create") {
      return await createRegistration(body);
    }
    if (action === "declare-payment") {
      return await declarePayment(body);
    }
    if (action === "continue") {
      return await continueRegistration(body);
    }
    if (action === "admin-list") {
      return await adminList(req);
    }
    if (action === "admin-verify") {
      return await adminVerify(req, body);
    }

    return json({ error: "Unsupported action" }, 400);
  } catch (error) {
    console.error("adrac-training-registration error", error);
    return json({ error: "The request could not be processed." }, 500);
  }
});

async function createRegistration(body: Record<string, unknown>) {
  const registration = validateRegistration(body.registration);
  if (!registration) {
    return json({ error: "One or more registration fields are invalid." }, 400);
  }

  const idempotencyKey = typeof body.idempotencyKey === "string"
    ? body.idempotencyKey.trim()
    : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(idempotencyKey)) {
    return json({ error: "Invalid idempotency key." }, 400);
  }

  const continuationToken = await createContinuationToken(idempotencyKey);
  const continuationTokenHash = await hashToken(continuationToken);
  const continuationTokenExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  const registrationReference = createRegistrationReference();
  const supabase = serviceClient();

  const { error } = await supabase.from("adrac_training_registrations").insert({
    registration_reference: registrationReference,
    delegate_name: registration.delegateName,
    organisation_name: registration.organisationName,
    office_address: registration.officeAddress,
    designation: registration.designation,
    mobile_number: registration.mobileNumber,
    email_address: registration.emailAddress,
    professional_qualification: registration.professionalQualification,
    academic_qualification: registration.academicQualification,
    payment_date: registration.paymentDate,
    payment_status: "PENDING_PAYMENT",
    registration_status: "INCOMPLETE",
    continuation_token_hash: continuationTokenHash,
    continuation_token_expiry: continuationTokenExpiry,
    idempotency_key: idempotencyKey,
  });

  if (error) {
    if (error.code === "23505") {
      const { data: existing, error: lookupError } = await supabase
        .from("adrac_training_registrations")
        .select("registration_reference")
        .eq("idempotency_key", idempotencyKey)
        .maybeSingle();

      if (!lookupError && existing) {
        return json({
          registrationReference: existing.registration_reference,
          continuationToken,
        });
      }

      return json({ error: "This registration could not be replayed." }, 409);
    }
    console.error("Registration insert failed", error);
    return json({ error: "The registration could not be saved." }, 500);
  }

  return json({
    registrationReference,
    continuationToken,
  });
}

async function declarePayment(body: Record<string, unknown>) {
  const token = typeof body.continuationToken === "string" ? body.continuationToken.trim() : "";
  if (!isContinuationToken(token)) return json({ error: "Invalid continuation token." }, 400);

  const hash = await hashToken(token);
  const supabase = serviceClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("adrac_training_registrations")
    .select("id, payment_status, registration_status")
    .eq("continuation_token_hash", hash)
    .gt("continuation_token_expiry", now)
    .maybeSingle();

  if (error || !data) {
    return json({ error: "This continuation link is invalid or has expired." }, 410);
  }

  if (
    data.payment_status === "PAYMENT_DECLARED_BY_PARTICIPANT" &&
    data.registration_status === "AWAITING_PAYMENT_VERIFICATION"
  ) {
    return json({ success: true });
  }

  if (
    data.payment_status !== "PENDING_PAYMENT" ||
    data.registration_status !== "INCOMPLETE"
  ) {
    return json({ error: "This registration cannot be declared for payment." }, 409);
  }

  const { data: updated, error: updateError } = await supabase
    .from("adrac_training_registrations")
    .update({
      payment_status: "PAYMENT_DECLARED_BY_PARTICIPANT",
      registration_status: "AWAITING_PAYMENT_VERIFICATION",
      payment_declaration_timestamp: now,
    })
    .eq("id", data.id)
    .eq("continuation_token_hash", hash)
    .eq("payment_status", "PENDING_PAYMENT")
    .eq("registration_status", "INCOMPLETE")
    .gt("continuation_token_expiry", now)
    .select("id")
    .maybeSingle();

  if (updateError) {
    console.error("Payment declaration update failed", updateError);
    return json({ error: "Payment declaration could not be saved." }, 500);
  }

  if (!updated) {
    return json({ error: "Payment declaration was not accepted." }, 409);
  }

  return json({ success: true });
}

async function continueRegistration(body: Record<string, unknown>) {
  const token = typeof body.continuationToken === "string" ? body.continuationToken.trim() : "";
  if (!isContinuationToken(token)) return json({ error: "Invalid continuation token." }, 400);

  const hash = await hashToken(token);
  const supabase = serviceClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("adrac_training_registrations")
    .select("*")
    .eq("continuation_token_hash", hash)
    .maybeSingle();

  if (error || !data) {
    return json({ error: "This continuation link is invalid." }, 410);
  }
  if (data.continuation_token_expiry <= now) {
    return json({ error: "This continuation link has expired." }, 410);
  }

  return json({
    registration: {
      registrationReference: data.registration_reference,
      delegateName: data.delegate_name,
      organisationName: data.organisation_name,
      officeAddress: data.office_address,
      designation: data.designation,
      mobileNumber: data.mobile_number,
      emailAddress: data.email_address,
      professionalQualification: data.professional_qualification,
      academicQualification: data.academic_qualification,
      paymentDate: data.payment_date,
      paymentStatus: data.payment_status,
      registrationStatus: data.registration_status,
    },
  });
}

async function adminList(req: Request) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;

  const supabase = serviceClient();
  const { data, error } = await supabase
    .from("adrac_training_registrations")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Admin list failed", error);
    return json({ error: "Registrations could not be loaded." }, 500);
  }

  return json({
    registrations: (data ?? []).map((row) => ({
      id: row.id,
      registrationReference: row.registration_reference,
      delegateName: row.delegate_name,
      organisationName: row.organisation_name,
      officeAddress: row.office_address,
      designation: row.designation,
      mobileNumber: row.mobile_number,
      emailAddress: row.email_address,
      professionalQualification: row.professional_qualification,
      academicQualification: row.academic_qualification,
      paymentDate: row.payment_date,
      paymentStatus: row.payment_status,
      registrationStatus: row.registration_status,
      paymentDeclarationTimestamp: row.payment_declaration_timestamp,
      createdAt: row.created_at,
    })),
  });
}

async function adminVerify(req: Request, body: Record<string, unknown>) {
  const admin = await requireAdmin(req);
  if (admin instanceof Response) return admin;

  const registrationId = typeof body.registrationId === "string" ? body.registrationId.trim() : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(registrationId)) {
    return json({ error: "Invalid registration identifier." }, 400);
  }

  const supabase = serviceClient();
  const { data, error } = await supabase
    .from("adrac_training_registrations")
    .select("payment_status, registration_status")
    .eq("id", registrationId)
    .maybeSingle();

  if (error || !data) return json({ error: "Registration not found." }, 404);
  if (
    data.payment_status !== "PAYMENT_DECLARED_BY_PARTICIPANT" ||
    data.registration_status !== "AWAITING_PAYMENT_VERIFICATION"
  ) {
    return json({ error: "Only participant-declared payments can be verified." }, 409);
  }

  const { error: updateError } = await supabase
    .from("adrac_training_registrations")
    .update({
      payment_status: "PAYMENT_VERIFIED",
      registration_status: "COMPLETED",
    })
    .eq("id", registrationId)
    .eq("payment_status", "PAYMENT_DECLARED_BY_PARTICIPANT")
    .eq("registration_status", "AWAITING_PAYMENT_VERIFICATION");

  if (updateError) {
    console.error("Admin payment verification failed", updateError);
    return json({ error: "Payment verification could not be saved." }, 500);
  }

  return json({ success: true });
}

async function requireAdmin(req: Request): Promise<true | Response> {
  const token = bearerToken(req);
  if (!token) return json({ error: "Authentication required." }, 401);

  const supabase = serviceClient();
  const { data: userData, error: userError } = await supabase.auth.getUser(token);
  if (userError || !userData.user) return json({ error: "Authentication required." }, 401);

  const { data: adminData, error: adminError } = await supabase
    .from("adrac_admin_users")
    .select("user_id")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (adminError || !adminData) return json({ error: "Administrator access required." }, 403);
  return true;
}

function validateRegistration(value: unknown): RegistrationInput | null {
  if (!value || typeof value !== "object") return null;
  const input = value as Record<string, unknown>;
  const result = {} as RegistrationInput;

  for (const field of Object.keys(FIELD_LIMITS) as Array<keyof typeof FIELD_LIMITS>) {
    const raw = input[field];
    if (typeof raw !== "string") return null;
    const normalized = raw.trim();
    if (!normalized || normalized.length > FIELD_LIMITS[field]) return null;
    result[field] = normalized;
  }

  const paymentDate = typeof input.paymentDate === "string" ? input.paymentDate.trim() : "";
  if (!isValidDate(paymentDate)) return null;
  result.paymentDate = paymentDate;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.emailAddress)) return null;
  if (!/^\+?[0-9()\s.-]{7,20}$/.test(result.mobileNumber)) return null;
  return result;
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isContinuationToken(value: string): boolean {
  return /^[A-Za-z0-9_-]{43}$/.test(value);
}

function createRegistrationReference(): string {
  const year = new Date().getUTCFullYear();
  const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
  return `ADRAC-ACCA-${year}-${suffix}`;
}

async function createContinuationToken(idempotencyKey: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(SERVICE_ROLE),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(idempotencyKey),
  );
  return btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function bearerToken(req: Request): string | null {
  const authorization = req.headers.get("Authorization") || "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || null;
}

function serviceClient() {
  return createClient(SUPABASE_URL, SERVICE_ROLE, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
