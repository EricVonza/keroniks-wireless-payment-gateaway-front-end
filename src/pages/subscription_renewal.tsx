import { useState, useRef, useEffect } from "react";
import { PhoneModal } from "@/components/PhoneModal";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { SuccessAlert } from "@/components/SuccessAlert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRight, Clock3, Loader2, ShieldCheck, UserRound, Wifi } from "lucide-react";

type Status =
  | "idle"
  | "looking-up"
  | "confirm"
  | "selecting"
  | "processing"
  | "success";

// Shape the backend returns for an account lookup
interface AccountInfo {
  accountNumber: string;
  name: string;
  packageName: string; // e.g. "Full WiFi access"
  duration: string;    // e.g. "24 hours"
  amount: number;      // amount due, in Ksh
}

// CHANGE 1: helper used by the polling loop
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const POLL_INTERVAL_MS = 3000;
const MAX_POLLS = 30; // 30 x 3s = 90 seconds

const SubscriptionRenewal = () => {
  const [accountNumber, setAccountNumber] = useState("");
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  // CHANGE 2: lets us stop polling if the user leaves the page
  const stopPolling = useRef(false);
  useEffect(() => {
    return () => {
      stopPolling.current = true;
    };
  }, []);

  // What the child components expect (duration + price)
  const selectedPackage = account
    ? { duration: account.duration, price: account.amount }
    : { duration: "", price: 0 };

  const handleLookup = async (event: React.FormEvent) => {
    event.preventDefault();
    const number = accountNumber.trim();
    if (!number) return;

    setError("");
    setStatus("looking-up");

    try {
      const res = await fetch(`/api/accounts/${encodeURIComponent(number)}`);

      if (res.status === 404) {
        throw new Error("We couldn't find that account number. Please check and try again.");
      }
      if (!res.ok) {
        throw new Error("Something went wrong. Please try again.");
      }

      const data: AccountInfo = await res.json();
      setAccount(data);
      setStatus("confirm");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("idle");
    }
  };

  const handleChangeAccount = () => {
    setAccount(null);
    setError("");
    setStatus("idle");
  };

  // CHANGE 3: handlePayment now waits for the real payment result
  const handlePayment = async (phoneNumber: string) => {
    if (!account) return;
    setError("");
    setStatus("processing");
    stopPolling.current = false;

    try {
      const res = await fetch("/api/payments/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Send only identifiers; the backend decides the amount
        body: JSON.stringify({
          accountNumber: account.accountNumber,
          phoneNumber,
        }),
      });

      if (!res.ok) throw new Error("Payment could not be started. Please try again.");
      const { paymentId } = await res.json();

      // Poll until the M-Pesa result arrives (or we time out)
      for (let i = 0; i < MAX_POLLS && !stopPolling.current; i++) {
        await sleep(POLL_INTERVAL_MS);

        let data: { status: "PENDING" | "SUCCESS" | "FAILED"; reason?: string } | null = null;
        try {
          const s = await fetch(`/api/payments/${encodeURIComponent(paymentId)}/status`);
          if (s.ok) data = await s.json();
        } catch {
          // brief network hiccup: try again on the next loop
          continue;
        }

        if (data?.status === "SUCCESS") {
          setStatus("success");
          return;
        }
        if (data?.status === "FAILED") {
          throw new Error(data.reason || "Payment was not completed.");
        }
      }

      if (!stopPolling.current) {
        throw new Error(
          "We haven't received confirmation yet. If money was deducted, your subscription will renew automatically within a few minutes."
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed.");
      setStatus("confirm");
    }
  };

  const handleSuccessClose = () => {
    setAccount(null);
    setAccountNumber("");
    setStatus("idle");
  };

  const showSummary = account && status !== "idle" && status !== "looking-up";

  return (
    <>
      <div className="min-h-screen bg-[#f7f9fc] text-foreground">
        <header className="border-b border-border bg-white">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Wifi className="h-5 w-5" strokeWidth={2.25} />
              </div>
              <div>
                <p className="text-[15px] font-bold leading-tight">Keroniks Wireless</p>
                <p className="text-xs text-muted-foreground">Subscription renewal</p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5 text-xs font-medium text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Network available
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-16">
          <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div>
              <p className="mb-2 text-sm font-semibold text-primary">Welcome back</p>
              <h1 className="max-w-lg text-3xl font-bold tracking-tight text-foreground sm:text-[40px] sm:leading-[1.12]">
                Renew your internet subscription
              </h1>
              <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">
                Keep enjoying smooth browsing, streaming, and downloads. Enter your account number below and continue with a secure M-Pesa payment.
              </p>

              <div className="mt-7 grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-lg border border-border bg-white px-4 py-3">
                  <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />
                  <div>
                    <p className="text-sm font-semibold">Secure payment</p>
                    <p className="text-xs text-muted-foreground">Protected M-Pesa checkout</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-lg border border-border bg-white px-4 py-3">
                  <Clock3 className="h-5 w-5 shrink-0 text-primary" />
                  <div>
                    <p className="text-sm font-semibold">Instant access</p>
                    <p className="text-xs text-muted-foreground">Starts after confirmation</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-white p-5 shadow-sm sm:p-6">
              {showSummary ? (
                <>
                  <div className="mb-5 border-b border-border pb-5">
                    <p className="text-sm text-muted-foreground">Account</p>
                    <p className="mt-1 text-lg font-bold">{account.name}</p>
                    <p className="text-xs text-muted-foreground">
                      #{account.accountNumber}
                    </p>

                    <div className="mt-4 flex items-end justify-between">
                      <div>
                        <p className="text-xs font-medium text-primary">
                          {account.duration} access
                        </p>
                        <p className="mt-1 text-base font-semibold">{account.packageName}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Amount due</p>
                        <p className="text-3xl font-bold tracking-tight">
                          Ksh {account.amount.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {error && <p className="mb-3 text-sm text-destructive">{error}</p>}

                  <div className="space-y-2">
                    <Button
                      onClick={() => {
                        setError("");
                        setStatus("selecting");
                      }}
                      className="h-12 w-full gap-2 bg-primary font-semibold text-primary-foreground shadow-none"
                    >
                      Pay Ksh {account.amount.toLocaleString()}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={handleChangeAccount}
                      className="h-10 w-full text-muted-foreground"
                    >
                      Not you? Change account
                    </Button>
                  </div>
                </>
              ) : (
                <form onSubmit={handleLookup} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="account-number" className="text-sm font-medium">
                      Account number
                    </Label>
                    <div className="relative">
                      <UserRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="account-number"
                        type="text"
                        inputMode="text"
                        autoComplete="off"
                        placeholder="Enter your account number"
                        value={accountNumber}
                        onChange={(event) => setAccountNumber(event.target.value)}
                        className="h-11 pl-10"
                        disabled={status === "looking-up"}
                        required
                      />
                    </div>
                    {error ? (
                      <p className="text-xs text-destructive">{error}</p>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        We'll show your details and the amount due before you pay.
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={!accountNumber.trim() || status === "looking-up"}
                    className="h-12 w-full gap-2 bg-primary font-semibold text-primary-foreground shadow-none"
                  >
                    {status === "looking-up" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Checking account...
                      </>
                    ) : (
                      <>
                        Continue
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </form>
              )}
            </div>
          </section>
        </main>
      </div>

      <PhoneModal
        isOpen={status === "selecting"}
        onClose={() => setStatus("confirm")}
        onPayment={handlePayment}
        selectedPackage={selectedPackage}
        isLoading={status === "processing"}
      />

      {status === "processing" && <LoadingSpinner package={selectedPackage} />}

      <SuccessAlert
        isVisible={status === "success"}
        onClose={handleSuccessClose}
        package={selectedPackage}
      />
    </>
  );
};

export default SubscriptionRenewal;