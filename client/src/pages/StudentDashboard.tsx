import { useQuery } from "@tanstack/react-query";
import { StatCard } from "@/components/StatCard";
import { ProgressBar } from "@/components/ProgressBar";
import { BadgeDisplay } from "@/components/BadgeDisplay";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { CheckSquare, BookOpen, MessageSquare, Trophy, TrendingUp, Clock, ArrowRight, Bell } from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { Achievement, Announcement } from "@shared/schema";

export default function StudentDashboard() {
  const { currentUser } = useUser();

  const { data: stats } = useQuery({
    queryKey: [`/api/student/stats?userId=${currentUser?.id}`],
    enabled: !!currentUser,
  });

  const { data: achievements } = useQuery<Achievement[]>({
    queryKey: [`/api/student/achievements?userId=${currentUser?.id}`],
    enabled: !!currentUser,
  });

  const { data: announcements } = useQuery<Announcement[]>({
    queryKey: ["/api/announcements"],
  });

  const { data: weeklyActivity } = useQuery({
    queryKey: [`/api/student/weekly-activity?userId=${currentUser?.id}`],
    enabled: !!currentUser,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome back, {currentUser?.fullName?.split(" ")[0]}!</h1>
        <p className="text-muted-foreground mt-1">Here's your learning progress and recent activity</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Assignments Due"
          value={stats?.assignmentsDue || 0}
          icon={CheckSquare}
          trend={{ value: 12, isPositive: false }}
        />
        <StatCard
          title="Completed This Week"
          value={stats?.completedThisWeek || 0}
          icon={TrendingUp}
          trend={{ value: 25, isPositive: true }}
        />
        <StatCard
          title="Forum Posts"
          value={stats?.forumPosts || 0}
          icon={BookOpen}
          trend={{ value: 8, isPositive: true }}
        />
        <StatCard
          title="Total Points"
          value={currentUser?.points || 0}
          icon={Trophy}
          trend={{ value: 15, isPositive: true }}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Weekly Activity</CardTitle>
            <CardDescription>Your engagement over the past 7 days</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={weeklyActivity || []}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="day"
                  className="text-xs"
                  tick={{ fill: "hsl(var(--muted-foreground))" }}
                />
                <YAxis
                  className="text-xs"
                  tick={{ fill: "hsl(var(--muted-foreground))" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "var(--radius)",
                  }}
                />
                <Bar dataKey="activities" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Progress Tracking</CardTitle>
            <CardDescription>Your current learning milestones</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ProgressBar label="Course Completion" value={stats?.courseProgress || 0} max={100} />
            <ProgressBar label="Assignment Completion" value={stats?.assignmentProgress || 0} max={100} />
            <ProgressBar label="Quiz Average" value={stats?.quizAverage || 0} max={100} />
            <div className="pt-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Current Level</span>
                <Badge variant="secondary" className="font-mono">
                  Level {currentUser?.level || 1}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Recent Achievements
            </CardTitle>
            <CardDescription>Your latest badges and milestones</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {achievements?.slice(0, 4).map((achievement) => (
                <BadgeDisplay key={achievement.id} achievement={achievement} />
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Recent Announcements
            </CardTitle>
            <CardDescription>Latest updates from your educators</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[240px]">
              <div className="space-y-3">
                {announcements?.slice(0, 5).map((announcement, index) => (
                  <div key={announcement.id}>
                    {index > 0 && <Separator className="my-3" />}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm">{announcement.title}</p>
                        {announcement.priority === "high" && (
                          <Badge variant="destructive" className="h-5 text-xs">High</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {announcement.content}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {new Date(announcement.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Upcoming Assignments</CardTitle>
              <CardDescription>Don't miss these deadlines</CardDescription>
            </div>
            <Button variant="outline" size="sm" className="gap-2" data-testid="button-view-all-assignments">
              View All
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats?.upcomingAssignments?.slice(0, 3).map((assignment: any, index: number) => (
              <div key={index}>
                {index > 0 && <Separator className="my-3" />}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-1">
                    <p className="font-medium">{assignment.title}</p>
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {assignment.description}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge variant="outline" className="font-mono text-xs">
                      {assignment.points} pts
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Due {new Date(assignment.dueDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
