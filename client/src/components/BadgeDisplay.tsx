import { Card } from "@/components/ui/card";
import { Trophy, Star, Target, Zap, Award, Medal } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Achievement } from "@shared/schema";

const badgeIcons = {
  first_post: Star,
  top_contributor: Trophy,
  quiz_master: Target,
  early_bird: Zap,
  helping_hand: Award,
  perfect_score: Medal,
};

const badgeColors = {
  first_post: "from-blue-400 to-blue-600",
  top_contributor: "from-yellow-400 to-yellow-600",
  quiz_master: "from-purple-400 to-purple-600",
  early_bird: "from-orange-400 to-orange-600",
  helping_hand: "from-green-400 to-green-600",
  perfect_score: "from-pink-400 to-pink-600",
};

interface BadgeDisplayProps {
  achievement: Achievement;
  locked?: boolean;
  className?: string;
}

export function BadgeDisplay({ achievement, locked = false, className }: BadgeDisplayProps) {
  const Icon = badgeIcons[achievement.badgeType as keyof typeof badgeIcons] || Trophy;
  const gradientColor = badgeColors[achievement.badgeType as keyof typeof badgeColors] || "from-gray-400 to-gray-600";

  return (
    <Card className={cn("p-4 text-center hover-elevate", locked && "opacity-50", className)}>
      <div className="flex flex-col items-center gap-2">
        <div className={cn(
          "h-16 w-16 rounded-full flex items-center justify-center bg-gradient-to-br",
          locked ? "from-gray-300 to-gray-400" : gradientColor,
          "relative"
        )}>
          <Icon className="h-8 w-8 text-white" />
          {locked && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-full">
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
          )}
        </div>
        <div>
          <p className="font-semibold text-sm">{achievement.title}</p>
          <p className="text-xs text-muted-foreground mt-1">{achievement.description}</p>
        </div>
      </div>
    </Card>
  );
}
