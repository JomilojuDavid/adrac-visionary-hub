CREATE TABLE public.adrac_training_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_reference text NOT NULL UNIQUE,
  delegate_name text NOT NULL,
  organisation_name text NOT NULL,
  office_address text NOT NULL,
  designation text NOT NULL,
  mobile_number text NOT NULL,
  email_address text NOT NULL,
  professional_qualification text NOT NULL,
  academic_qualification text NOT NULL,
  payment_date date NOT NULL,
  payment_status text NOT NULL DEFAULT 'PENDING_PAYMENT'
    CHECK (payment_status IN ('PENDING_PAYMENT', 'PAYMENT_DECLARED_BY_PARTICIPANT', 'PAYMENT_VERIFIED')),
  registration_status text NOT NULL DEFAULT 'INCOMPLETE'
    CHECK (registration_status IN ('INCOMPLETE', 'AWAITING_PAYMENT_VERIFICATION', 'COMPLETED')),
  payment_declaration_timestamp timestamptz,
  continuation_token_hash text NOT NULL UNIQUE,
  continuation_token_expiry timestamptz NOT NULL,
  idempotency_key text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT adrac_training_status_pair_check CHECK (
    (payment_status = 'PENDING_PAYMENT'
      AND registration_status = 'INCOMPLETE'
      AND payment_declaration_timestamp IS NULL)
    OR
    (payment_status = 'PAYMENT_DECLARED_BY_PARTICIPANT'
      AND registration_status = 'AWAITING_PAYMENT_VERIFICATION'
      AND payment_declaration_timestamp IS NOT NULL)
    OR
    (payment_status = 'PAYMENT_VERIFIED'
      AND registration_status = 'COMPLETED'
      AND payment_declaration_timestamp IS NOT NULL)
  )
);

CREATE INDEX adrac_training_registrations_reference_idx
  ON public.adrac_training_registrations (registration_reference);

CREATE INDEX adrac_training_registrations_delegate_name_idx
  ON public.adrac_training_registrations (lower(delegate_name));

CREATE INDEX adrac_training_registrations_payment_status_idx
  ON public.adrac_training_registrations (payment_status);

CREATE INDEX adrac_training_registrations_registration_status_idx
  ON public.adrac_training_registrations (registration_status);

CREATE INDEX adrac_training_registrations_continuation_hash_idx
  ON public.adrac_training_registrations (continuation_token_hash);

CREATE TABLE public.adrac_admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER adrac_training_registrations_set_updated_at
BEFORE UPDATE ON public.adrac_training_registrations
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.enforce_adrac_training_status_transition()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.payment_status <> 'PENDING_PAYMENT'
      OR NEW.registration_status <> 'INCOMPLETE'
      OR NEW.payment_declaration_timestamp IS NOT NULL THEN
      RAISE EXCEPTION 'Invalid initial ADRAC training registration status';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.payment_status = OLD.payment_status
    AND NEW.registration_status = OLD.registration_status THEN
    RETURN NEW;
  END IF;

  IF OLD.payment_status = 'PENDING_PAYMENT'
    AND OLD.registration_status = 'INCOMPLETE'
    AND NEW.payment_status = 'PAYMENT_DECLARED_BY_PARTICIPANT'
    AND NEW.registration_status = 'AWAITING_PAYMENT_VERIFICATION' THEN
    RETURN NEW;
  END IF;

  IF OLD.payment_status = 'PAYMENT_DECLARED_BY_PARTICIPANT'
    AND OLD.registration_status = 'AWAITING_PAYMENT_VERIFICATION'
    AND NEW.payment_status = 'PAYMENT_VERIFIED'
    AND NEW.registration_status = 'COMPLETED' THEN
    RETURN NEW;
  END IF;

  RAISE EXCEPTION 'Invalid ADRAC training status transition';
END;
$$;

CREATE TRIGGER adrac_training_registrations_enforce_status_transition
BEFORE INSERT OR UPDATE ON public.adrac_training_registrations
FOR EACH ROW EXECUTE FUNCTION public.enforce_adrac_training_status_transition();

ALTER TABLE public.adrac_training_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.adrac_admin_users ENABLE ROW LEVEL SECURITY;

-- No public policies are intentionally added. The Edge Function uses the service role
-- after validating the continuation token or authenticated administrator.
