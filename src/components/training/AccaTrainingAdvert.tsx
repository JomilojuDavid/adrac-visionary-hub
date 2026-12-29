import { useRef, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clipboard,
  Copy,
  Loader2,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import flyerImage from "@/assets/FORM.jpeg";
import {
  ACCA_REGISTRATION_FIELDS,
  AccaRegistrationField,
  AccaRegistrationFormValues,
  buildContinuationUrl,
  emptyAccaRegistrationForm,
  validateAccaRegistration,
} from "@/lib/accaRegistration";

type RegistrationStage = "form" | "payment-question" | "no-payment" | "success";

interface RegistrationResponse {
  registrationReference?: string;
  continuationToken?: string;
  error?: string;
}

const certificates = [
  "Sustainability Frameworks and Ethics",
  "Sustainability Strategy and Management",
  "Sustainability Reporting",
  "Sustainability Assurance",
];

const objectives = [
  "Apply sustainability frameworks, principles and professional ethics.",
  "Develop sustainability strategies and management approaches.",
  "Identify and manage sustainability risks and opportunities.",
  "Prepare sustainability disclosures using IFRS S1 and IFRS S2.",
  "Understand and report Scope 1, Scope 2 and Scope 3 emissions.",
  "Assess the financial implications of sustainability matters.",
  "Evaluate sustainability data and internal controls.",
  "Apply sustainability assurance principles, including ISSA 5000.",
  "Prepare for the four ACCA Sustainability Certificate assessments.",
  "Understand the ACCA Professional Diploma and FRC registration pathway.",
];

const audience = [
  "Accountants, auditors and finance professionals",
  "ESG and sustainability professionals",
  "CFOs, directors and senior management",
  "Risk, compliance and internal audit professionals",
  "Environmental, energy and climate professionals",
  "Banking, insurance and investment professionals",
  "Public sector and regulatory officers",
  "Academics and career changers",
];

const copyText = async (text: string, label: string, toast: ReturnType<typeof useToast>["toast"]) => {
  try {
    await navigator.clipboard.writeText(text);
    toast({ title: `${label} copied` });
  } catch {
    toast({ title: "Unable to copy", description: "Select and copy the text manually.", variant: "destructive" });
  }
};

const AccaTrainingAdvert = () => {
  const { toast } = useToast();
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [stage, setStage] = useState<RegistrationStage>("form");
  const [formValues, setFormValues] = useState<AccaRegistrationFormValues>(emptyAccaRegistrationForm());
  const [errors, setErrors] = useState<Partial<Record<AccaRegistrationField, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [declaringPayment, setDeclaringPayment] = useState(false);
  const [registrationReference, setRegistrationReference] = useState("");
  const [continuationToken, setContinuationToken] = useState("");
  const [continuationUrl, setContinuationUrl] = useState("");
  const idempotencyKeyRef = useRef("");

  const resetRegistration = () => {
    setStage("form");
    setFormValues(emptyAccaRegistrationForm());
    setErrors({});
    setRegistrationReference("");
    setContinuationToken("");
    setContinuationUrl("");
  };

  const closeRegistration = () => {
    setRegistrationOpen(false);
    window.setTimeout(resetRegistration, 200);
  };

  const updateField = (key: AccaRegistrationField, value: string) => {
    setFormValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submitRegistration = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors = validateAccaRegistration(formValues);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast({ title: "Please complete all required fields", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      if (!idempotencyKeyRef.current) {
        idempotencyKeyRef.current = crypto.randomUUID();
      }
      const { data, error } = await supabase.functions.invoke<RegistrationResponse>(
        "adrac-training-registration",
        {
          body: {
            action: "create",
            idempotencyKey: idempotencyKeyRef.current,
            registration: formValues,
          },
        },
      );

      if (error || !data?.registrationReference || !data?.continuationToken) {
        throw new Error(data?.error || error?.message || "Registration could not be saved.");
      }

      setRegistrationReference(data.registrationReference);
      setContinuationToken(data.continuationToken);
      setContinuationUrl(buildContinuationUrl(data.continuationToken));
      idempotencyKeyRef.current = "";
      setStage("payment-question");
    } catch (error) {
      toast({
        title: "Registration not saved",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const declarePayment = async () => {
    setDeclaringPayment(true);
    try {
      const { data, error } = await supabase.functions.invoke<{ success?: boolean; error?: string }>(
        "adrac-training-registration",
        {
          body: {
            action: "declare-payment",
            continuationToken,
          },
        },
      );
      if (error || !data?.success) {
        throw new Error(data?.error || error?.message || "Payment declaration could not be saved.");
      }
      setStage("success");
    } catch (error) {
      toast({
        title: "Unable to record payment declaration",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setDeclaringPayment(false);
    }
  };

  return (
    <>
      <section id="acca-sustainability" className="section-padding bg-gradient-to-br from-[#eef6df] via-white to-[#e5f2ff]">
        <div className="container-narrow mx-auto">
          <div className="grid lg:grid-cols-[1.08fr_.92fr] gap-8 items-start">
            <div className="relative overflow-hidden rounded-2xl border border-primary/15 shadow-xl bg-white">
              <img
                src={flyerImage}
                alt="ADRAC ACCA Sustainability Certification and Professional Diploma Preparation Programme"
                className="w-full h-auto object-contain"
              />
            </div>

            <div className="rounded-2xl bg-primary text-primary-foreground p-6 md:p-8 shadow-xl flex flex-col">
              <span className="inline-flex items-center gap-2 self-start rounded-full bg-gold px-3 py-1 text-xs font-heading font-bold text-gold-foreground">
                <ShieldCheck className="w-4 h-4" /> 5-DAY INTENSIVE PROGRAMME
              </span>
              <h2 className="mt-5 text-3xl md:text-4xl font-heading font-bold leading-tight">
                SUSTAINABILITY PROFESSIONALS: ARE YOU QUALIFIED TO PRACTISE?
              </h2>
              <p className="mt-3 text-sm md:text-base text-primary-foreground/80 leading-relaxed">
                Acquire internationally recognised sustainability qualifications, prepare for FRC Nigeria registration requirements,
                and position yourself for opportunities in sustainability reporting, consulting and assurance.
              </p>

              <div className="mt-6 grid sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/10 p-4">
                  <CalendarDays className="w-5 h-5 text-gold mb-2" />
                  <p className="text-xs text-primary-foreground/70">Dates</p>
                  <p className="font-heading font-semibold">22–26 March 2027</p>
                </div>
                <div className="rounded-xl bg-white/10 p-4">
                  <Users className="w-5 h-5 text-gold mb-2" />
                  <p className="text-xs text-primary-foreground/70">Training fee</p>
                  <p className="font-heading font-semibold">₦650,000 per participant</p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 text-sm text-primary-foreground/80">
                <MapPin className="w-4 h-4 text-gold" />
                Arnold's Training & Retreat Centre, Mowe, Ogun State
              </div>

              <div className="mt-7 flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={() => setRegistrationOpen(true)}
                  className="bg-gold hover:bg-gold/90 text-gold-foreground font-heading font-bold"
                >
                  Register Now <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-8 grid md:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="text-xl font-heading font-bold text-card-foreground">Four ACCA Sustainability Certificates</h3>
              <div className="mt-4 grid sm:grid-cols-2 gap-3">
                {certificates.map((certificate) => (
                  <div key={certificate} className="flex gap-2 rounded-lg bg-primary/5 p-3 text-sm">
                    <Check className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                    <span>{certificate}</span>
                  </div>
                ))}
              </div>
            </div>

            <Accordion type="single" collapsible className="rounded-2xl border border-border bg-card px-6">
              <AccordionItem value="objectives">
                <AccordionTrigger>Learning objectives</AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-2 text-sm">
                    {objectives.map((item) => (
                      <li key={item} className="flex gap-2"><Check className="w-4 h-4 mt-0.5 text-primary shrink-0" />{item}</li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="audience">
                <AccordionTrigger>Target participants</AccordionTrigger>
                <AccordionContent>
                  <ul className="grid sm:grid-cols-2 gap-2 text-sm">
                    {audience.map((item) => (
                      <li key={item} className="flex gap-2"><Check className="w-4 h-4 mt-0.5 text-primary shrink-0" />{item}</li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="venue">
                <AccordionTrigger>Venue and accommodation</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">
                  <p>Arnold's Training & Retreat Centre, Caleb's Apartments & Suites, Bluestone Estate, Mowe-Ofada Road, Mowe, Ogun State.</p>
                  <p className="mt-2">Affordable accommodation is available at Caleb's Apartments & Suites. Residential and non-residential options are available. Accommodation is not included in the ₦650,000 fee.</p>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="payment">
                <AccordionTrigger>Payment information</AccordionTrigger>
                <AccordionContent className="text-sm">
                  <p><strong>Bank:</strong> GTBank</p>
                  <p><strong>Account Name:</strong> ADRAC Professional Services Consulting</p>
                  <p className="flex items-center gap-2"><strong>Account Number:</strong> 0225957502
                    <Button type="button" size="sm" variant="outline" onClick={() => copyText("0225957502", "Account number", toast)}>
                      <Copy className="w-3 h-3 mr-1" /> Copy
                    </Button>
                  </p>
                  <p className="mt-2 text-muted-foreground">Use your full name as the payment reference where supported. The fee excludes ACCA registration, certification and Professional Diploma examination fees, plus accommodation.</p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </section>

      <Dialog open={registrationOpen} onOpenChange={(open) => open ? setRegistrationOpen(true) : closeRegistration()}>
        <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto">
          {stage === "form" && (
            <>
              <DialogHeader>
                <DialogTitle>ACCA Sustainability Programme Registration</DialogTitle>
                <DialogDescription>Complete all nine required fields to save your registration.</DialogDescription>
              </DialogHeader>
              <form onSubmit={submitRegistration} className="space-y-4">
                {ACCA_REGISTRATION_FIELDS.map((field) => (
                  <div key={field.key}>
                    <Label htmlFor={field.key}>{field.label} <span className="text-destructive">*</span></Label>
                    {field.type === "textarea" ? (
                      <Textarea
                        id={field.key}
                        value={formValues[field.key]}
                        onChange={(event) => updateField(field.key, event.target.value)}
                        placeholder={field.placeholder}
                        rows={3}
                        aria-invalid={Boolean(errors[field.key])}
                        required
                      />
                    ) : (
                      <Input
                        id={field.key}
                        type={field.type || "text"}
                        value={formValues[field.key]}
                        onChange={(event) => updateField(field.key, event.target.value)}
                        placeholder={field.placeholder}
                        lang={field.type === "date" ? "en-GB" : undefined}
                        aria-invalid={Boolean(errors[field.key])}
                        required
                      />
                    )}
                    {errors[field.key] && <p className="mt-1 text-xs text-destructive">{errors[field.key]}</p>}
                  </div>
                ))}
                <Button type="submit" disabled={submitting} className="w-full bg-cta hover:bg-cta/90">
                  {submitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving registration...</> : "SUBMIT REGISTRATION"}
                </Button>
              </form>
            </>
          )}

          {stage === "payment-question" && (
            <div className="text-center py-4">
              <DialogHeader>
                <DialogTitle className="text-xl">HAS PAYMENT BEEN MADE FOR THE ACCA SUSTAINABILITY CERTIFICATION AND PROFESSIONAL DIPLOMA PREPARATION PROGRAMME?</DialogTitle>
                <DialogDescription>Confirm that your payment has been made.</DialogDescription>
              </DialogHeader>
              <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
                <Button onClick={declarePayment} disabled={declaringPayment} className="bg-primary hover:bg-primary/90">
                  {declaringPayment ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null} YES
                </Button>
                <Button variant="outline" onClick={() => setStage("no-payment")} disabled={declaringPayment}>NO</Button>
              </div>
            </div>
          )}

          {stage === "no-payment" && (
            <div className="text-center py-2">
              <DialogHeader>
                <DialogTitle className="text-2xl">REGISTRATION NOT COMPLETE</DialogTitle>
                <DialogDescription className="text-base">
                  Your registration information has been saved, but payment has not yet been confirmed.
                </DialogDescription>
              </DialogHeader>
              <p className="mt-4 text-sm text-muted-foreground">
                Your registration details have been retained securely. You can return later using your secure continuation link to continue your registration after making payment.
              </p>
              <p className="mt-4 text-sm font-heading font-semibold">Save this link for later:</p>
              <div className="mt-2 rounded-lg border bg-muted/30 p-3 break-all text-xs">{continuationUrl}</div>
              <Button className="mt-4" onClick={() => copyText(continuationUrl, "Continuation link", toast)}>
                <Clipboard className="w-4 h-4 mr-2" /> COPY CONTINUATION LINK
              </Button>
              <p className="mt-4 text-sm">We look forward to welcoming you to ADRAC.</p>
              <Button variant="outline" className="mt-5" onClick={closeRegistration}>Close</Button>
            </div>
          )}

          {stage === "success" && (
            <div className="text-center py-2">
              <DialogHeader>
                <DialogTitle className="text-3xl text-primary">CONGRATULATIONS!</DialogTitle>
                <DialogDescription className="text-base font-heading font-semibold">
                  Your payment declaration has been recorded.
                </DialogDescription>
              </DialogHeader>
              <div className="mt-5 rounded-xl border border-primary/20 bg-primary/5 p-5">
                <p className="text-sm text-muted-foreground">Your unique registrant ID</p>
                <div className="mt-2 flex items-center justify-center gap-2">
                  <p className="text-xl md:text-2xl font-heading font-bold text-primary break-all">{registrationReference}</p>
                  <Button type="button" size="sm" variant="outline" onClick={() => copyText(registrationReference, "Registrant ID", toast)}>
                    <Copy className="w-3 h-3" />
                  </Button>
                </div>
              </div>
              <p className="mt-5 text-sm text-muted-foreground">
                Keep your registrant ID safe. Your registration is now awaiting payment verification.
              </p>
              <div className="mt-4 rounded-lg border border-amber-400/60 bg-amber-50 p-4 text-left text-sm text-amber-950">
                <p className="font-heading font-bold">IMPORTANT:</p>
                <p className="mt-1">
                  Present this unique registrant ID at the registration stand at the training venue.
                  It will be used to verify the proof of payment you made.
                </p>
              </div>
              <a
                href={`https://wa.me/2348035487820?text=${encodeURIComponent(
                  `Hello ADRAC, I have made payment for my ACCA Sustainability Programme registration. My registrant ID is ${registrationReference}.`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 py-3 font-heading font-semibold text-white hover:bg-[#1ebe5d]"
              >
                <MessageCircle className="w-5 h-5" />
                Send proof of payment to 08035487820
              </a>
              <Button className="mt-6" onClick={closeRegistration}>Close</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AccaTrainingAdvert;
