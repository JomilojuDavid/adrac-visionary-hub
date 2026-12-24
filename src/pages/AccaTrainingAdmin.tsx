import { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, LogOut, Search, ShieldCheck } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface RegistrationRow {
  id: string;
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
  paymentDeclarationTimestamp: string | null;
  createdAt: string;
}

const AccaTrainingAdmin = () => {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sessionReady, setSessionReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [registrations, setRegistrations] = useState<RegistrationRow[]>([]);
  const [search, setSearch] = useState("");
  const [verifyingId, setVerifyingId] = useState("");
  const [selectedRegistration, setSelectedRegistration] = useState<RegistrationRow | null>(null);

  const loadRegistrations = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke<{ registrations?: RegistrationRow[]; error?: string }>(
        "adrac-training-registration",
        { body: { action: "admin-list" } },
      );
      if (error || !data?.registrations) {
        throw new Error(data?.error || error?.message || "Unable to load registrations.");
      }
      setRegistrations(data.registrations);
      setAuthenticated(true);
    } catch (loadError) {
      setAuthenticated(false);
      toast({
        title: "Administrator access required",
        description: loadError instanceof Error ? loadError.message : "Sign in with an authorized ADRAC account.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSessionReady(true);
      if (data.session) loadRegistrations();
    });
    return () => {
      active = false;
    };
  }, [loadRegistrations]);

  const signIn = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      await loadRegistrations();
    } catch (signInError) {
      toast({
        title: "Sign-in failed",
        description: signInError instanceof Error ? signInError.message : "Check your credentials.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setAuthenticated(false);
    setRegistrations([]);
  };

  const verifyPayment = async (registrationId: string) => {
    setVerifyingId(registrationId);
    try {
      const { data, error } = await supabase.functions.invoke<{ success?: boolean; error?: string }>(
        "adrac-training-registration",
        {
          body: { action: "admin-verify", registrationId },
        },
      );
      if (error || !data?.success) {
        throw new Error(data?.error || error?.message || "Payment verification failed.");
      }
      toast({ title: "Payment verified", description: "Registration marked as completed." });
      await loadRegistrations();
    } catch (verifyError) {
      toast({
        title: "Unable to verify payment",
        description: verifyError instanceof Error ? verifyError.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setVerifyingId("");
    }
  };

  const filteredRegistrations = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return registrations;
    return registrations.filter((registration) =>
      registration.delegateName.toLowerCase().includes(term) ||
      registration.registrationReference.toLowerCase().includes(term)
    );
  }, [registrations, search]);

  return (
    <Layout>
      <section className="section-padding bg-background">
        <div className="container-narrow mx-auto">
          {!sessionReady ? (
            <div className="text-center"><Loader2 className="w-8 h-8 mx-auto animate-spin text-primary" /></div>
          ) : !authenticated ? (
            <div className="mx-auto max-w-md rounded-2xl border bg-card p-6 md:p-8">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-8 h-8 text-primary" />
                <div>
                  <h1 className="text-2xl font-heading font-bold">ADRAC Administrator</h1>
                  <p className="text-sm text-muted-foreground">ACCA training payment verification</p>
                </div>
              </div>
              <form onSubmit={signIn} className="mt-6 space-y-4">
                <div>
                  <Label htmlFor="admin-email">Email address</Label>
                  <Input id="admin-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
                </div>
                <div>
                  <Label htmlFor="admin-password">Password</Label>
                  <Input id="admin-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
                </div>
                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null} Sign in
                </Button>
              </form>
            </div>
          ) : (
            <div>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-heading font-bold">ACCA Training Registrations</h1>
                  <p className="text-sm text-muted-foreground">Review declarations and independently verify payments.</p>
                </div>
                <Button variant="outline" onClick={signOut}><LogOut className="w-4 h-4 mr-2" /> Sign out</Button>
              </div>

              <div className="mt-6 flex items-center gap-2 rounded-lg border px-3">
                <Search className="w-4 h-4 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search delegate name or registration reference"
                  className="border-0"
                />
              </div>

              {loading ? (
                <div className="py-12 text-center"><Loader2 className="w-8 h-8 mx-auto animate-spin text-primary" /></div>
              ) : (
                <div className="mt-6 overflow-x-auto rounded-xl border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Reference</TableHead>
                        <TableHead>Delegate</TableHead>
                        <TableHead>Organisation</TableHead>
                        <TableHead>Payment</TableHead>
                        <TableHead>Registration</TableHead>
                        <TableHead>Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredRegistrations.map((registration) => (
                        <TableRow key={registration.id}>
                          <TableCell className="font-medium">{registration.registrationReference}</TableCell>
                          <TableCell>
                            <p>{registration.delegateName}</p>
                            <p className="text-xs text-muted-foreground">{registration.emailAddress}</p>
                          </TableCell>
                          <TableCell>{registration.organisationName}</TableCell>
                          <TableCell>{registration.paymentStatus}</TableCell>
                          <TableCell>{registration.registrationStatus}</TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-2">
                              <Button size="sm" variant="outline" onClick={() => setSelectedRegistration(registration)}>View details</Button>
                              {registration.paymentStatus === "PAYMENT_DECLARED_BY_PARTICIPANT" && registration.registrationStatus === "AWAITING_PAYMENT_VERIFICATION" ? (
                                <Button size="sm" onClick={() => verifyPayment(registration.id)} disabled={verifyingId === registration.id}>
                                  {verifyingId === registration.id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify payment"}
                                </Button>
                              ) : (
                                <span className="text-xs text-muted-foreground">No action</span>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {filteredRegistrations.length === 0 && (
                    <p className="p-8 text-center text-sm text-muted-foreground">No registrations found.</p>
                  )}

                  {selectedRegistration && (
                    <div className="mt-6 rounded-xl border bg-card p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h2 className="text-xl font-heading font-bold">{selectedRegistration.registrationReference}</h2>
                          <p className="text-sm text-muted-foreground">{selectedRegistration.delegateName}</p>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => setSelectedRegistration(null)}>Close details</Button>
                      </div>
                      <dl className="mt-5 grid md:grid-cols-2 gap-4 text-sm">
                        {[
                          ["Organisation", selectedRegistration.organisationName],
                          ["Office Address", selectedRegistration.officeAddress],
                          ["Designation", selectedRegistration.designation],
                          ["Mobile Number", selectedRegistration.mobileNumber],
                          ["Email Address", selectedRegistration.emailAddress],
                          ["Professional Qualification", selectedRegistration.professionalQualification],
                          ["Academic Qualification", selectedRegistration.academicQualification],
                          ["Payment Date", selectedRegistration.paymentDate],
                          ["Payment Status", selectedRegistration.paymentStatus],
                          ["Registration Status", selectedRegistration.registrationStatus],
                        ].map(([label, value]) => (
                          <div key={label}>
                            <dt className="text-muted-foreground">{label}</dt>
                            <dd className="mt-1 font-medium whitespace-pre-wrap">{value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default AccaTrainingAdmin;
