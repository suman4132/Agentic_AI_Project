import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Award, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { User } from "@shared/schema";

export default function Leaderboard() {
  const { data: leaderboard } = useQuery<User[]>({
    queryKey: ["/api/leaderboard"],
  });

  const topThree = leaderboard?.slice(0, 3) || [];
  const restOfLeaderboard = leaderboard?.slice(3) || [];

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-5 w-5 text-yellow-500" />;
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />;
      case 3:
        return <Award className="h-5 w-5 text-orange-600" />;
      default:
        return null;
    }
  };

  const getRankBadgeVariant = (rank: number): "default" | "secondary" => {
    return rank <= 3 ? "default" : "secondary";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Leaderboard</h1>
        <p className="text-muted-foreground mt-1">Top performers in the class</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {topThree.map((student, index) => {
          const rank = index + 1;
          return (
            <Card
              key={student.id}
              className={cn(
                "hover-elevate",
                rank === 1 && "border-yellow-500/50 bg-gradient-to-br from-yellow-500/5 to-transparent"
              )}
            >
              <CardHeader className="text-center pb-4">
                <div className="flex justify-center mb-2">
                  {getRankIcon(rank)}
                </div>
                <div className="flex justify-center mb-4">
                  <Avatar className="h-20 w-20 ring-4 ring-background">
                    <AvatarImage src={student.avatar || undefined} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                      {student.fullName.split(" ").map(n => n[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <CardTitle className="text-lg">{student.fullName}</CardTitle>
                <CardDescription>Rank #{rank}</CardDescription>
              </CardHeader>
              <CardContent className="text-center space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <Badge variant="default" className="font-mono text-base px-3 py-1">
                    {student.points} pts
                  </Badge>
                </div>
                <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
                  <TrendingUp className="h-4 w-4" />
                  Level {student.level}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Full Rankings</CardTitle>
          <CardDescription>All students ranked by points</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {restOfLeaderboard.map((student, index) => {
              const rank = index + 4;
              return (
                <div key={student.id} className="flex items-center gap-4 p-3 rounded-lg hover-elevate">
                  <div className="flex items-center justify-center h-10 w-10 rounded-full bg-muted">
                    <span className="font-bold font-mono">{rank}</span>
                  </div>
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={student.avatar || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {student.fullName.split(" ").map(n => n[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-medium">{student.fullName}</p>
                    <p className="text-sm text-muted-foreground">Level {student.level}</p>
                  </div>
                  <Badge variant={getRankBadgeVariant(rank)} className="font-mono">
                    {student.points} pts
                  </Badge>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
