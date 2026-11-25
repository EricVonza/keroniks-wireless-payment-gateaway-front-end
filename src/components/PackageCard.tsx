import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface PackageCardProps {
  duration: string;
  price: number;
  isPopular?: boolean;
  onSelect: () => void;
}

export const PackageCard = ({ duration, price, isPopular = false, onSelect }: PackageCardProps) => {
  return (
    <Card
      className={`relative flex min-h-52 flex-col rounded-xl p-5 transition-colors duration-200 ${
        isPopular
          ? "border-primary/50 bg-blue-50/50"
          : "border-border bg-card hover:border-primary/40"
      }`}
    >
      {isPopular && (
        <span className="absolute right-4 top-4 rounded-md bg-primary px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-primary-foreground">
          Most popular
        </span>
      )}

      <div className="mb-8">
        <p className="text-sm font-medium text-muted-foreground">WiFi access</p>
        <h2 className="mt-1 text-xl font-bold text-foreground">{duration}</h2>
      </div>

      <div className="mt-auto">
        <div className="mb-5 flex items-end gap-1">
          <span className="pb-1 text-sm font-semibold text-muted-foreground">Ksh</span>
          <span className="text-4xl font-bold tracking-tight text-foreground">{price}</span>
        </div>

        <Button
          type="button"
          onClick={onSelect}
          className="h-11 w-full rounded-lg bg-primary font-semibold text-primary-foreground shadow-none hover:bg-primary/90"
        >
          Select plan
        </Button>
      </div>
    </Card>
  );
};