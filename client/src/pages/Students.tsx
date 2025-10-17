import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Search, TrendingUp, TrendingDown, Mail } from "lucide-react";
import type { User } from "@shared/schema";

export default function Students() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: students } = useQuery<User[]>({
    queryKey: ["/api/students"],
  });

  const { data: studentMetrics } = useQuery<any[]>({
    queryKey: ["/api/educator/student-metrics"],
  });

  const filteredStudents = students?.filter((student) =>
    student.fullName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getMetricsForStudent = (studentId: string) => {
    return studentMetrics?.find((m) => m.studentId === studentId);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Students</h1>
        <p className="text-muted-foreground mt-1">Manage and monitor your students</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search students..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
          data-testid="input-search-students"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredStudents?.map((student) => {
          const metrics = getMetricsForStudent(student.id);
          return (
            <Card key={student.id} className="hover-elevate">
              <CardHeader>
                <div className="flex items-start gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={student.avatar || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {student.fullName.split(" ").map(n => n[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-base truncate">{student.fullName}</CardTitle>
                    <p className="text-sm text-muted-foreground truncate">{student.email}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Points</span>
                  <Badge variant="secondary" className="font-mono">
                    {student.points}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Level</span>
                  <Badge variant="outline" className="font-mono">
                    {student.level}
                  </Badge>
                </div>
                {metrics && (
                  <>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Completion Rate</span>
                      <div className="flex items-center gap-1">
                        {metrics.trend === "up" ? (
                          <TrendingUp className="h-3 w-3 text-chart-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3 text-destructive" />
                        )}
                        <span className="font-mono font-semibold">
                          {metrics.completionRate}%
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Engagement</span>
                      <span className="font-mono font-semibold">
                        {metrics.engagementScore}/10
                      </span>
                    </div>
                  </>
                )}
                <Button variant="outline" size="sm" className="w-full gap-2 mt-2" data-testid={`button-contact-${student.id}`}>
                  <Mail className="h-4 w-4" />
                  Contact Student
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
