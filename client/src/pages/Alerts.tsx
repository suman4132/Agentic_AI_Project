import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { AlertCircle, TrendingDown, Clock, MessageSquare, Mail } from "lucide-react";
import type { User } from "@shared/schema";

interface Alert {
  id: string;
  studentId: string;
  studentName: string;
  severity: "high" | "medium" | "low";
  reason: string;
  metrics: {
    assignmentCompletion: number;
    forumParticipation: number;
    lastActive: string;
  };
  suggestions: string[];
}

export default function Alerts() {
  const { data: alerts } = useQuery<Alert[]>({
    queryKey: ["/api/educator/alerts"],
  });

  const { data: users } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const getUserById = (id: string) => users?.find(u => u.id === id);

  const highPriorityAlerts = alerts?.filter(a => a.severity === "high") || [];
  const mediumPriorityAlerts = alerts?.filter(a => a.severity === "medium") || [];
  const lowPriorityAlerts = alerts?.filter(a => a.severity === "low") || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Student Alerts</h1>
        <p className="text-muted-foreground mt-1">AI-powered insights on student engagement</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              High Priority
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-destructive">
              {highPriorityAlerts.length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Medium Priority
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-chart-4">
              {mediumPriorityAlerts.length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Low Priority
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-muted-foreground">
              {lowPriorityAlerts.length}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        {alerts?.map((alert) => {
          const student = getUserById(alert.studentId);
          return (
            <Card key={alert.id} className="hover-elevate">
              <CardHeader>
                <div className="flex items-start gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={student?.avatar || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {student?.fullName.split(" ").map(n => n[0]).join("") || "S"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-lg flex items-center gap-2">
                          {alert.studentName}
                          <Badge
                            variant={
                              alert.severity === "high"
                                ? "destructive"
                                : alert.severity === "medium"
                                ? "default"
                                : "secondary"
                            }
                            className="text-xs"
                          >
                            {alert.severity}
                          </Badge>
                        </h3>
                        <p className="text-muted-foreground mt-1">{alert.reason}</p>
                      </div>
                      <AlertCircle
                        className={`h-5 w-5 ${
                          alert.severity === "high"
                            ? "text-destructive"
                            : alert.severity === "medium"
                            ? "text-chart-4"
                            : "text-muted-foreground"
                        }`}
                      />
                    </div>

                    <Separator />

                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Assignment Completion</p>
                        <div className="flex items-center gap-2">
                          <TrendingDown className="h-4 w-4 text-destructive" />
                          <span className="font-mono font-semibold">
                            {alert.metrics.assignmentCompletion}%
                          </span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Forum Participation</p>
                        <div className="flex items-center gap-2">
                          <MessageSquare className="h-4 w-4 text-chart-2" />
                          <span className="font-mono font-semibold">
                            {alert.metrics.forumParticipation} posts
                          </span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Last Active</p>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="font-semibold text-sm">
                            {alert.metrics.lastActive}
                          </span>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <p className="text-sm font-medium">AI Suggestions:</p>
                      <ul className="space-y-1">
                        {alert.suggestions.map((suggestion, index) => (
                          <li key={index} className="text-sm text-muted-foreground pl-4 relative before:content-['•'] before:absolute before:left-0">
                            {suggestion}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button size="sm" variant="default" className="gap-2" data-testid={`button-send-reminder-${alert.id}`}>
                        <Mail className="h-4 w-4" />
                        Send Reminder
                      </Button>
                      <Button size="sm" variant="outline" data-testid={`button-view-profile-${alert.id}`}>
                        View Profile
                      </Button>
                      <Button size="sm" variant="ghost" data-testid={`button-dismiss-${alert.id}`}>
                        Dismiss
                      </Button>
                    </div>
                  </div>
                </div>
              </CardHeader>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
