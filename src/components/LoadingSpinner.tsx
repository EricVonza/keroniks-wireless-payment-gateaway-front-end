import { Loader2 } from "lucide-react";

interface LoadingSpinnerProps {
  package: { duration: string; price: number } | null;
}

export const LoadingSpinner = ({ package: selectedPackage }: LoadingSpinnerProps) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-5 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-7 text-center shadow-lg">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />

        <h3 className="mt-5 text-lg font-bold text-foreground">
          Processing M-Pesa payment
        </h3>

        {selectedPackage && (
          <p className="mt-2 text-sm text-muted-foreground">
            {selectedPackage.duration} access · Ksh {selectedPackage.price}
          </p>
        )}

        <p className="mt-4 text-xs text-muted-foreground">
          Keep this window open while we confirm the transaction.
        </p>
      </div>
    </div>
  );
};