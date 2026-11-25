import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SuccessAlertProps {
  isVisible: boolean;
  onClose: () => void;
  package: { duration: string; price: number } | null;
}

export const SuccessAlert = ({ isVisible, onClose, package: selectedPackage }: SuccessAlertProps) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-5 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-xl border border-border bg-card p-7 shadow-lg">
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="absolute right-3 top-3 h-8 w-8 p-0 text-muted-foreground"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </Button>

        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <Check className="h-5 w-5" strokeWidth={3} />
        </div>

        <h2 className="mt-5 text-xl font-bold text-foreground">Payment confirmed</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Your internet access is now active.
        </p>

        {selectedPackage && (
          <div className="mt-5 flex items-center justify-between rounded-lg border border-border bg-muted/40 px-4 py-3">
            <div>
              <p className="text-xs text-muted-foreground">Active plan</p>
              <p className="mt-0.5 font-semibold text-foreground">{selectedPackage.duration}</p>
            </div>
            <p className="font-bold text-foreground">Ksh {selectedPackage.price}</p>
          </div>
        )}

        <Button
          onClick={onClose}
          className="mt-6 h-11 w-full bg-primary font-semibold text-primary-foreground shadow-none"
          size="lg"
        >
          Start browsing
        </Button>
      </div>
    </div>
  );
};