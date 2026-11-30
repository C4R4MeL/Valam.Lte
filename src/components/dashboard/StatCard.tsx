import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type StatCardAccent = "green" | "gold" | "brown";

type StatCardProps = {
  title: string;
  value: string;
  subtitle?: string;
  icon?: ReactNode;
  accent?: StatCardAccent;
  className?: string;
};

const accentIconClasses: Record<StatCardAccent, string> = {
  green: "bg-valam-green-50 text-valam-green-500 border-valam-green-200",
  gold: "bg-valam-gold-50 text-valam-gold-600 border-valam-gold-200",
  brown: "bg-valam-brown-50 text-valam-brown-500 border-valam-brown-200",
};

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  accent = "green",
  className,
}: StatCardProps) {
  return (
    <Card className={cn("bg-white border-border", className)}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">{title}</p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-foreground truncate">
              {value}
            </p>
            {subtitle && (
              <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
            )}
          </div>
          {icon && (
            <div
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border",
                accentIconClasses[accent]
              )}
            >
              {icon}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
