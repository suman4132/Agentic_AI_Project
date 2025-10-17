import { useQuery } from "@tanstack/react-query";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Users, TrendingUp, AlertCircle, CheckSquare, BookOpen, MessageSquare, ArrowRight } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { useUser } from "@/contexts/UserContext";

export default function EducatorDashboard() {
  const { currentUser } = useUser();

  const { data: stats } = useQuery({
    queryKey: [`/api/educator/stats?userId=${currentUser?.id}`],
    enabled: !!currentUser,
  });

  const { data: engagementData } = useQuery({
    queryKey: [`/api/educator/engagement-trends?userId=${currentUser?.id}`],
    enabled: !!currentUser,
  });

  const { data: alerts } = useQuery({
    queryKey: [`/api/educator/alerts?userId=${currentUser?.id}`],
    enabled: !!currentUser,
  });

  const { data: heatmapData } = useQuery({
    queryKey: [`/api/educator/heatmap?userId=${currentUser?.id}`],
    enabled: !!currentUser,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Educator Dashboard</h1>
        <p className="text-muted-foreground mt-1">Monitor student engagement and performance</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Students"
          value={stats?.totalStudents || 0}
          icon={Users}
          trend={{ value: 5, isPositive: true }}
        />
        <StatCard
          title="Avg. Engagement"
          value={`${stats?.avgEngagement || 0}%`}
          icon={TrendingUp}
          trend={{ value: 12, isPositive: true }}
        />
        <StatCard
          title="Active Assignments"
          value={stats?.activeAssignments || 0}
          icon={CheckSquare}
        />
        <StatCard
          title="Pending Reviews"
          value={stats?.pendingReviews || 0}
          icon={AlertCircle}
          trend={{ value: 8, isPositive: false }}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Engagement Trends</CardTitle>
            <CardDescription>Student participation over the past 14 days</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={engagementData || []}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="date"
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
                <Legend />
                <Line
                  type="monotone"
                  dataKey="assignments"
                  stroke="hsl(var(--chart-1))"
                  strokeWidth={2}
                  name="Assignments"
                />
                <Line
                  type="monotone"
                  dataKey="discussions"
                  stroke="hsl(var(--chart-2))"
                  strokeWidth={2}
                  name="Discussions"
                />
                <Line
                  type="monotone"
                  dataKey="messages"
                  stroke="hsl(var(--chart-3))"
                  strokeWidth={2}
                  name="Messages"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-chart-4" />
              AI-Powered Disengagement Alerts
            </CardTitle>
            <CardDescription>Students who may need attention</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px]">
              <div className="space-y-3">
                {alerts?.map((alert: any, index: number) => (
                  <div key={index}>
                    {index > 0 && <Separator className="my-3" />}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">{alert.studentName}</p>
                        <Badge
                          variant={alert.severity === "high" ? "destructive" : "secondary"}
                          className="text-xs"
                        >
                          {alert.severity}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{alert.reason}</p>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="h-7 text-xs" data-testid={`button-send-reminder-${index}`}>
                          Send Reminder
                        </Button>
                        <Button size="sm" variant="ghost" className="h-7 text-xs" data-testid={`button-view-profile-${index}`}>
                          View Profile
                        </Button>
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
          <CardTitle>Class Engagement Heatmap</CardTitle>
          <CardDescription>Activity levels by day and time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {heatmapData?.map((row: any, dayIndex: number) => (
              <div key={dayIndex} className="flex items-center gap-2">
                <span className="text-xs font-medium w-12 text-muted-foreground">
                  {row.day}
                </span>
                <div className="flex gap-1 flex-1">
                  {row.hours.map((value: number, hourIndex: number) => (
                    <div
                      key={hourIndex}
                      className="flex-1 h-8 rounded-sm transition-colors"
                      style={{
                        backgroundColor: `hsl(var(--primary) / ${value / 100})`,
                      }}
                      title={`${row.day} ${hourIndex}:00 - ${value}% active`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between mt-4 pt-4 border-t">
            <span className="text-xs text-muted-foreground">Less Active</span>
            <div className="flex gap-1">
              {[0.2, 0.4, 0.6, 0.8, 1].map((opacity, i) => (
                <div
                  key={i}
                  className="w-4 h-4 rounded-sm"
                  style={{ backgroundColor: `hsl(var(--primary) / ${opacity})` }}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">More Active</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Top Performers</CardTitle>
                <CardDescription>Students with highest engagement</CardDescription>
              </div>
              <Button variant="outline" size="sm" className="gap-2" data-testid="button-view-all-students">
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats?.topPerformers?.map((student: any, index: number) => (
                <div key={index}>
                  {index > 0 && <Separator className="my-3" />}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-xs font-bold text-primary">{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium">{student.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {student.completionRate}% completion
                        </p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="font-mono">
                      {student.points} pts
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest student submissions and posts</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[280px]">
              <div className="space-y-3">
                {stats?.recentActivity?.map((activity: any, index: number) => (
                  <div key={index}>
                    {index > 0 && <Separator className="my-3" />}
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        {activity.type === "assignment" && <CheckSquare className="h-4 w-4 text-chart-1" />}
                        {activity.type === "discussion" && <BookOpen className="h-4 w-4 text-chart-2" />}
                        {activity.type === "message" && <MessageSquare className="h-4 w-4 text-chart-3" />}
                      </div>
                      <div className="flex-1 space-y-1">
                        <p className="text-sm font-medium">{activity.studentName}</p>
                        <p className="text-sm text-muted-foreground">{activity.action}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(activity.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
