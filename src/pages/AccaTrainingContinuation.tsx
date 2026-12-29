import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Copy, Loader2, MessageCircle, ShieldCheck } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { buildContinuationUrl } from "@/lib/accaRegistration";

interface RegistrationDetails {
  registrationReference: string;
  delegateName: string;
  organisationName: string;
  officeAddress: string;
  designation: string;
  mobileNumber: string;
  emailAddress: string;
  professionalQualification: string;
  academicQualification: string;
  paymentDate: string;
  paymentStatus: string;
  registrationStatus: string;
}

const copyText = async (text: string, label: string, toast: ReturnType<typeof useToast>["toast"]) => {
  try {
    await navigator.clipboard.writeText(text);
    toast({ title: `${label} copied` });
  } catch {
    toast({ title: "Unable to copy", description: "Select and copy the text manually.", variant: "destructive" });
  }
};

const AccaTrainingContinuation = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [registration, setRegistration] = useState<RegistrationDetails | null>(null);
  const [declaringPayment, setDeclaringPayment] = useState(false);
  const [paymentDeclared, setPaymentDeclared] = useState(false);
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [showNoPayment, setShowNoPayment] = useState(false);
  const [showCongratulations, setShowCongratulations] = useState(false);

  useEffect(() => {
    let active = true;
    const loadRegistration = async () => {
      if (!token) {
        setError("This continuation link is incomplete.");
        setLoading(false);
        return;
      }

      try {
        const { data, error: invokeError } = await supabase.functions.invoke<{
          registration?: RegistrationDetails;
          error?: string;
        }>("adrac-training-registration", {
          body: { action: "continue", continuationToken: token },
        });
        if (!active) return;
        if (invokeError || !data?.registration) {
          throw new Error(data?.error || invokeError?.message || "This continuation link is invalid or has expired.");
        }
        setRegistration(data.registration);
        const declared = data.registration.registrationStatus === "AWAITING_PAYMENT_VERIFICATION";
        setPaymentDeclared(declared);
        setPaymentCompleted(
          data.registration.registrationStatus === "COMPLETED" &&
          data.registration.paymentStatus === "PAYMENT_VERIFIED",
        );
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "This continuation link is invalid or has expired.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadRegistration();
    return () => {
      active = false;
    };
  }, [token]);

  const declarePayment = async () => {
    setDeclaringPayment(true);
    try {
      const { data, error: invokeError } = await supabase.functions.invoke<{ success?: boolean; error?: string }>(
        "adrac-training-registration",
        {
          body: { action: "declare-payment", continuationToken: token },
        },
      );
      if (invokeError || !data?.success) {
        throw new Error(data?.error || invokeError?.message || "Payment declaration could not be saved.");
      }
      setPaymentDeclared(true);
      setShowNoPayment(false);
      setShowCongratulations(true);
    } catch (declareError) {
      toast({
        title: "Unable to record payment declaration",
        description: declareError instanceof Error ? declareError.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setDeclaringPayment(false);
    }
  };

  const continuationUrl = token ? buildContinuationUrl(token) : "";

  return (
    <Layout>
      <section className="section-padding bg-gradient-to-br from-[#eef6df] via-white to-[#e5f2ff]">
        <div className="container-narrow mx-auto max-w-4xl">
          {loading && (
            <div className="rounded-2xl border bg-card p-10 text-center">
              <Loader2 className="w-8 h-8 mx-auto animate-spin text-primary" />
              <p className="mt-3 text-muted-foreground">Validating your secure continuation link...</p>
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl border border-destructive/30 bg-card p-8 text-center">
              <h1 className="text-2xl text-destructive">CONTINUATION LINK INVALID</h1>
              <p className="mt-3 text-muted-foreground">{error}</p>
            </div>
          )}

          {!loading && registration && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-primary text-primary-foreground p-6 md:p-8">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-7 h-7 text-gold" />
                  <div>
                    <p className="text-xs text-primary-foreground/70">Saved registration</p>
                    <h1 className="text-2xl font-heading font-bold">Your registration details</h1>
                  </div>
                </div>
                <p className="mt-4 text-sm text-primary-foreground/80">
                  Review your saved registration details below. This secure link is valid only until its expiry time.
                </p>
              </div>

              <div className="rounded-2xl border bg-card p-6 md:p-8">
                <h2 className="text-xl font-heading font-bold">Your submitted registration details</h2>
                <dl className="mt-5 grid md:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                  {[
                    ["Delegate's Name", registration.delegateName],
                    ["Organisation Name", registration.organisationName],
                    ["Office Address", registration.officeAddress],
                    ["Designation", registration.designation],
                    ["Mobile Number", registration.mobileNumber],
                    ["Email Address", registration.emailAddress],
                    ["Professional Qualification", registration.professionalQualification],
                    ["Academic Qualification", registration.academicQualification],
                    ["Payment Date", registration.paymentDate],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className="mt-1 font-medium whitespace-pre-wrap">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {paymentCompleted ? (
                <div className="rounded-2xl border border-primary/20 bg-card p-6 md:p-8 text-center">
                  <h2 className="text-3xl text-primary">REGISTRATION COMPLETED</h2>
                  <p className="mt-4 text-sm text-muted-foreground">
                    ADRAC has verified your payment. Your registration is complete.
                  </p>
                </div>
              ) : paymentDeclared ? (
                <div className="rounded-2xl border border-primary/20 bg-card p-6 md:p-8 text-center">
                  <h2 className="text-3xl text-primary">PAYMENT DECLARED</h2>
                  <p className="mt-4 text-sm text-muted-foreground">
                    Your payment declaration has been recorded. Your registration is awaiting payment verification.
                  </p>
                  <Button className="mt-5" onClick={() => setShowCongratulations(true)}>View registrant ID</Button>
                </div>
              ) : showNoPayment ? (
                <div className="rounded-2xl border bg-card p-6 md:p-8 text-center">
                  <h2 className="text-2xl">REGISTRATION NOT COMPLETE</h2>
                  <p className="mt-3 text-sm text-muted-foreground">
                    Your registration information has been saved, but payment has not yet been confirmed. Your registration details have been retained securely.
                  </p>
                  <p className="mt-4 text-sm font-heading font-semibold">Save this continuation link for later:</p>
                  <div className="mt-2 rounded-lg border bg-muted/30 p-3 break-all text-xs">{continuationUrl}</div>
                  <Button className="mt-4" onClick={() => copyText(continuationUrl, "Continuation link", toast)}>
                    <Copy className="w-4 h-4 mr-2" /> COPY CONTINUATION LINK
                  </Button>
                </div>
              ) : (
                <div className="rounded-2xl border bg-card p-6 md:p-8 text-center">
                  <h2 className="text-xl font-heading font-bold">
                    HAS PAYMENT BEEN MADE FOR THE ACCA SUSTAINABILITY CERTIFICATION AND PROFESSIONAL DIPLOMA PREPARATION PROGRAMME?
                  </h2>
                  <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
                    <Button onClick={declarePayment} disabled={declaringPayment} className="bg-primary hover:bg-primary/90">
                      {declaringPayment ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null} YES
                    </Button>
                    <Button variant="outline" onClick={() => setShowNoPayment(true)}>NO</Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <Dialog open={showCongratulations} onOpenChange={setShowCongratulations}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-3xl text-primary">CONGRATULATIONS!</DialogTitle>
            <DialogDescription className="text-base font-heading font-semibold">
              Your payment declaration has been recorded.
            </DialogDescription>
          </DialogHeader>
          {registration && (
            <div className="mt-5 rounded-xl border border-primary/20 bg-primary/5 p-5 text-center">
              <p className="text-sm text-muted-foreground">Your unique registrant ID</p>
              <div className="mt-2 flex items-center justify-center gap-2">
                <p className="text-xl md:text-2xl font-heading font-bold text-primary break-all">
                  {registration.registrationReference}
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => copyText(registration.registrationReference, "Registrant ID", toast)}
                >
                  <Copy className="w-3 h-3" />
                </Button>
              </div>
            </div>
          )}
          <p className="mt-5 text-sm text-muted-foreground text-center">
            Keep your registrant ID safe. Your registration is now awaiting payment verification.
          </p>
          <div className="mt-4 rounded-lg border border-amber-400/60 bg-amber-50 p-4 text-left text-sm text-amber-950">
            <p className="font-heading font-bold">IMPORTANT:</p>
            <p className="mt-1">
              Present this unique registrant ID at the registration stand at the training venue.
              It will be used to verify the proof of payment you made.
            </p>
          </div>
          {registration && (
            <a
              href={`https://wa.me/2348035487820?text=${encodeURIComponent(
                `Hello ADRAC, I have made payment for my ACCA Sustainability Programme registration. My registrant ID is ${registration.registrationReference}.`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 py-3 font-heading font-semibold text-white hover:bg-[#1ebe5d]"
            >
              <MessageCircle className="w-5 h-5" />
              Send proof of payment to 08035487820
            </a>
          )}
          <Button className="mt-5 w-full" onClick={() => setShowCongratulations(false)}>Close</Button>
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default AccaTrainingContinuation;
