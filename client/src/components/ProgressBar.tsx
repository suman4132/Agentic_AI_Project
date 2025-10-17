import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface ProgressBarProps {
  label: string;
  value: number;
  max: number;
  showPercentage?: boolean;
  className?: string;
}

export function ProgressBar({ label, value, max, showPercentage = true, className }: ProgressBarProps) {
  const percentage = Math.round((value / max) * 100);

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{label}</span>
        {showPercentage && (
          <span className="text-muted-foreground font-mono">
            {value}/{max}
          </span>
        )}
      </div>
      <Progress value={percentage} className="h-2" />
    </div>
  );
}
