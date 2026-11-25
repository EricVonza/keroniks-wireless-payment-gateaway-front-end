import { useState } from "react";
import { PackageCard } from "@/components/PackageCard";
import { PhoneModal } from "@/components/PhoneModal";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { SuccessAlert } from "@/components/SuccessAlert";
import {
  Wifi,
  ShieldCheck,
  Radio,
  ArrowRight,
  Clock3,
  UserRound,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://keroniks-wireless-payment-gateaway-back.onrender.com/";

interface Package {
  id: string;
  duration: string;
  price: number;
  isPopular?: boolean;
}

const packages: Package[] = [
  { id: "1", duration: "1 hour", price: 10 },
  { id: "2", duration: "2 hours", price: 15, isPopular: true },
  { id: "3", duration: "6 hours", price: 45 },
  { id: "4", duration: "24 hours", price: 150 },
];

type Status =
  | "idle"
  | "looking-up"
  | "confirm"
  | "selecting"
  | "processing"
  | "success";

interface AccountInfo {
  accountNumber: string;
  name: string;
  packageName: string;
  duration: string;
  amount: number;
  phoneNumber?: string;
  status?: string;
  subscriptionExpiry?: string | null;
}

interface IndexProps {
  initialTab?: "payg" | "renewal";
}

const Index = ({ initialTab = "payg" }: IndexProps) => {
  const [activeTab, setActiveTab] = useState<"payg" | "renewal">(initialTab);
  const [accountNumber, setAccountNumber] = useState("");
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [renewalError, setRenewalError] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [selectedPackage, setSelectedPackage] = useState<Package>();

  const handlePackageSelect = (pkg: Package) => {
    setSelectedPackage(pkg);
    setStatus("selecting");
  };

  const handlePayment = async (phoneNumber: string) => {
    setStatus("processing");

    if (activeTab === "renewal" && account) {
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/payments/initiate`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              accountNumber: account.accountNumber,
              phoneNumber,
              amount: account.amount,
            }),
          }
        );

        if (!res.ok) {
          const error = await res.json().catch(() => null);
          throw new Error(
            error?.message || "Payment could not be started."
          );
        }

        setStatus("success");
      } catch (error) {
        setRenewalError(
          error instanceof Error ? error.message : "Payment failed."
        );
        setStatus("confirm");
      }

      return;
    }

    // Implement this request for Pay As You Go packages when needed.
    setTimeout(() => setStatus("success"), 3000);
  };

  const handleSuccessClose = () => {
    setStatus("idle");
    setSelectedPackage(undefined);
    setAccount(null);
    setAccountNumber("");
  };

  const handleRenewalSubmit = async (
    event: React.FormEvent
  ) => {
    event.preventDefault();

    const number = accountNumber.trim();
    if (!number) return;

    setRenewalError("");
    setStatus("looking-up");

    try {
      const res = await fetch(
        `${API_BASE_URL}/api/accounts/${encodeURIComponent(number)}`
      );

      if (res.status === 404) {
        throw new Error(
          "We couldn't find that account number. Please check and try again."
        );
      }

      if (!res.ok) {
        const error = await res.json().catch(() => null);
        throw new Error(
          error?.message || "Something went wrong. Please try again."
        );
      }

      const data: AccountInfo = await res.json();

      setAccount(data);
      setSelectedPackage({
        id: "renewal",
        duration: data.duration,
        price: data.amount,
      });
      setStatus("confirm");
    } catch (error) {
      setRenewalError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
      setStatus("idle");
    }
  };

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
                <p className="text-[15px] font-bold leading-tight">
                  Keroniks Wireless
                </p>
                <p className="text-xs text-muted-foreground">
                  Internet access
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5 text-xs font-medium text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Network available
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
          <section className="mb-8">
            <p className="mb-2 text-sm font-semibold text-primary">
              {activeTab === "payg"
                ? "WiFi packages"
                : "Subscription renewal"}
            </p>

            <h1 className="max-w-xl text-3xl font-bold tracking-tight text-foreground sm:text-[40px] sm:leading-[1.12]">
              {activeTab === "payg"
                ? "Stay connected, however long you need"
                : "Renew your internet subscription"}
            </h1>

            <p className="mt-3 max-w-xl text-base leading-7 text-muted-foreground">
              {activeTab === "payg"
                ? "Choose a plan and pay securely with M-Pesa. Access starts after payment is confirmed."
                : "Keep enjoying smooth browsing and downloads by renewing the same account securely with M-Pesa."}
            </p>
          </section>

          <div
            className="mb-6 inline-flex rounded-lg border border-border bg-white p-1"
            role="tablist"
            aria-label="WiFi purchase type"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "payg"}
              onClick={() => setActiveTab("payg")}
              className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
                activeTab === "payg"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Pay as you go
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "renewal"}
              onClick={() => setActiveTab("renewal")}
              className={`rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
                activeTab === "renewal"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Renew subscription
            </button>
          </div>

          {activeTab === "payg" ? (
            <>
              <section aria-label="Available WiFi plans">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {packages.map((pkg) => (
                    <PackageCard
                      key={pkg.id}
                      duration={pkg.duration}
                      price={pkg.price}
                      isPopular={pkg.isPopular}
                      onSelect={() => handlePackageSelect(pkg)}
                    />
                  ))}
                </div>
              </section>

              <section
                className="mt-8 border-t border-border pt-5"
                aria-label="Service benefits"
              >
                <div className="flex flex-col gap-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    <span>Secure M-Pesa payment</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Radio className="h-4 w-4 text-primary" />
                    <span>Fast, reliable network</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Wifi className="h-4 w-4 text-primary" />
                    <span>Instant activation</span>
                  </div>
                </div>
              </section>
            </>
          ) : (
            <section
              aria-label="Subscription renewal"
              className="grid items-stretch gap-6 lg:grid-cols-[1fr_380px]"
            >
              <div className="flex min-h-72 flex-col justify-center rounded-xl border border-border bg-white p-6 sm:p-8">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Clock3 className="h-5 w-5" />
                </div>

                <h2 className="mt-5 text-2xl font-bold tracking-tight">
                  A simple renewal, without starting over
                </h2>

                <p className="mt-3 max-w-xl leading-7 text-muted-foreground">
                  Enter your existing account number and confirm one renewal
                  payment. Your connection remains tied to the same account.
                </p>

                <div className="mt-6 flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    Secure payment
                  </span>
                  <span className="flex items-center gap-2">
                    <Wifi className="h-4 w-4 text-primary" />
                    Instant activation
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-white p-5 shadow-sm sm:p-6">
                {account &&
                (
                  "confirm" === status ||
                  "processing" === status ||
                  "success" === status
                ) ? (
                  <>
                    <div className="mb-5 border-b border-border pb-5">
                      <p className="text-sm text-muted-foreground">
                        Account
                      </p>

                      <p className="mt-1 text-lg font-bold">
                        {account.name}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        #{account.accountNumber}
                      </p>

                      <div className="mt-4 flex items-end justify-between">
                        <div>
                          <p className="text-xs font-medium text-primary">
                            {account.duration} access
                          </p>
                          <p className="mt-1 text-base font-semibold">
                            {account.packageName}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">
                            Amount due
                          </p>
                          <p className="text-3xl font-bold tracking-tight">
                            Ksh {account.amount.toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    {renewalError && (
                      <p className="mb-3 text-sm text-destructive">
                        {renewalError}
                      </p>
                    )}

                    <Button
                      type="button"
                      onClick={() => setStatus("selecting")}
                      className="h-12 w-full gap-2 bg-primary font-semibold text-primary-foreground shadow-none"
                    >
                      Pay Ksh {account.amount.toLocaleString()}
                      <ArrowRight className="h-4 w-4" />
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => {
                        setAccount(null);
                        setSelectedPackage(undefined);
                        setRenewalError("");
                        setStatus("idle");
                      }}
                      className="mt-2 h-10 w-full text-muted-foreground"
                    >
                      Not you? Change account
                    </Button>
                  </>
                ) : (
                  <form
                    onSubmit={handleRenewalSubmit}
                    className="space-y-4"
                  >
                    <div className="space-y-2">
                      <Label htmlFor="account-number">
                        Account number
                      </Label>

                      <div className="relative">
                        <UserRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                        <Input
                          id="account-number"
                          type="text"
                          autoComplete="off"
                          placeholder="Enter your account number"
                          value={accountNumber}
                          onChange={(event) =>
                            setAccountNumber(event.target.value)
                          }
                          className="h-11 pl-10"
                          disabled={status === "looking-up"}
                          required
                        />
                      </div>

                      <p className="text-xs text-muted-foreground">
                        Use the account number from your previous purchase.
                      </p>
                    </div>

                    {renewalError && (
                      <p className="text-sm text-red-500">
                        {renewalError}
                      </p>
                    )}

                    <Button
                      type="submit"
                      disabled={
                        !accountNumber.trim() ||
                        status === "looking-up"
                      }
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
          )}
        </main>
      </div>

      <PhoneModal
        isOpen={status === "selecting"}
        onClose={() =>
          setStatus(
            activeTab === "renewal" && account
              ? "confirm"
              : "idle"
          )
        }
        onPayment={handlePayment}
        selectedPackage={selectedPackage ?? null}
        isLoading={status === "processing"}
      />

      {status === "processing" && (
        <LoadingSpinner package={selectedPackage ?? null} />
      )}

      <SuccessAlert
        isVisible={status === "success"}
        onClose={handleSuccessClose}
        package={selectedPackage ?? null}
      />
    </>
  );
};

export default Index;