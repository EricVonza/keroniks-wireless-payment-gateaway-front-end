import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Smartphone } from "lucide-react";
import LipaLogo from "../assets/lipa-na-mpesa.png";

interface PhoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPayment: (phoneNumber: string) => void;
  selectedPackage: { duration: string; price: number } | null;
  isLoading: boolean;
}

export const PhoneModal = ({
  isOpen,
  onClose,
  onPayment,
  selectedPackage,
  isLoading,
}: PhoneModalProps) => {
  const [phoneNumber, setPhoneNumber] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.trim()) {
      onPayment(phoneNumber);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setPhoneNumber("");
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md rounded-xl p-6">
        <DialogHeader className="space-y-4 text-left">
          <div>
            <img
              src={LipaLogo}
              alt="Lipa na M-Pesa"
              width={132}
              height={34}
              className="object-contain"
            />
          </div>
          <DialogTitle className="text-xl font-bold text-foreground">
            Confirm your purchase
          </DialogTitle>
        </DialogHeader>

        {selectedPackage && (
          <div className="my-5 flex items-center justify-between rounded-lg border border-border bg-muted/40 px-4 py-3">
            <div>
              <p className="text-xs text-muted-foreground">Selected plan</p>
              <p className="mt-0.5 font-semibold text-foreground">{selectedPackage.duration} access</p>
            </div>
            <p className="text-lg font-bold text-foreground">Ksh {selectedPackage.price}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="phone" className="text-sm font-medium">
              M-Pesa phone number
            </Label>
            <div className="relative">
              <Smartphone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="phone"
                type="tel"
                inputMode="tel"
                placeholder="07XX XXX XXX"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                disabled={isLoading}
                className="h-11 pl-10"
                required
              />
            </div>
            <p className="text-xs text-muted-foreground">
              We’ll send a secure payment request to this number.
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
              className="h-11 flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!phoneNumber.trim() || isLoading}
              className="h-11 flex-1 bg-primary font-semibold text-primary-foreground shadow-none"
            >
              {isLoading ? "Processing…" : "Pay now"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
