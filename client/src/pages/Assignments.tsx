import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Calendar, Clock, Plus, CheckCircle2, XCircle, FileText } from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Assignment, Submission } from "@shared/schema";
import { cn } from "@/lib/utils";

export default function Assignments() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const { currentUser } = useUser();
  const { toast } = useToast();

  const { data: assignments } = useQuery<Assignment[]>({
    queryKey: ["/api/assignments"],
  });

  const { data: submissions } = useQuery<Submission[]>({
    queryKey: [`/api/submissions?studentId=${currentUser?.id}`],
    enabled: !!currentUser && currentUser.role === "student",
  });

  const createAssignmentMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/assignments", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/assignments"] });
      setIsCreateOpen(false);
      toast({
        title: "Assignment created",
        description: "The assignment has been posted successfully.",
      });
    },
  });

  const submitAssignmentMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/submissions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/submissions?studentId=${currentUser?.id}`] });
      setSelectedAssignment(null);
      toast({
        title: "Assignment submitted",
        description: "Your work has been submitted successfully.",
      });
    },
  });

  const handleCreateAssignment = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createAssignmentMutation.mutate({
      title: formData.get("title"),
      description: formData.get("description"),
      dueDate: new Date(formData.get("dueDate") as string),
      points: parseInt(formData.get("points") as string),
      createdBy: currentUser?.id,
      status: "active",
    });
  };

  const handleSubmitAssignment = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedAssignment) return;
    const formData = new FormData(e.currentTarget);
    submitAssignmentMutation.mutate({
      assignmentId: selectedAssignment.id,
      studentId: currentUser?.id,
      content: formData.get("content"),
      status: "submitted",
    });
  };

  const getSubmissionStatus = (assignmentId: string) => {
    return submissions?.find(s => s.assignmentId === assignmentId);
  };

  const upcomingAssignments = assignments?.filter(a => new Date(a.dueDate) > new Date()) || [];
  const pastAssignments = assignments?.filter(a => new Date(a.dueDate) <= new Date()) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Assignments</h1>
          <p className="text-muted-foreground mt-1">Track and manage your coursework</p>
        </div>
        {currentUser?.role === "educator" && (
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" data-testid="button-create-assignment">
                <Plus className="h-4 w-4" />
                Create Assignment
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Assignment</DialogTitle>
                <DialogDescription>Add a new assignment for students</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateAssignment} className="space-y-4">
                <div>
                  <Input
                    name="title"
                    placeholder="Assignment title"
                    required
                    data-testid="input-assignment-title"
                  />
                </div>
                <div>
                  <Textarea
                    name="description"
                    placeholder="Assignment description and instructions"
                    rows={6}
                    required
                    data-testid="input-assignment-description"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Input
                      name="dueDate"
                      type="datetime-local"
                      required
                      data-testid="input-assignment-due-date"
                    />
                  </div>
                  <div>
                    <Input
                      name="points"
                      type="number"
                      placeholder="Points"
                      defaultValue={100}
                      required
                      data-testid="input-assignment-points"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createAssignmentMutation.isPending} data-testid="button-submit-assignment-create">
                    {createAssignmentMutation.isPending ? "Creating..." : "Create Assignment"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <Tabs defaultValue="upcoming" className="w-full">
        <TabsList>
          <TabsTrigger value="upcoming" data-testid="tab-upcoming">
            Upcoming ({upcomingAssignments.length})
          </TabsTrigger>
          <TabsTrigger value="past" data-testid="tab-past">
            Past ({pastAssignments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="mt-6 space-y-4">
          {upcomingAssignments.map((assignment) => {
            const submission = getSubmissionStatus(assignment.id);
            const daysUntilDue = Math.ceil(
              (new Date(assignment.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
            );

            return (
              <Card key={assignment.id} className="hover-elevate">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1 flex-1">
                      <CardTitle className="text-xl">{assignment.title}</CardTitle>
                      <CardDescription className="line-clamp-2">
                        {assignment.description}
                      </CardDescription>
                    </div>
                    <Badge
                      variant="outline"
                      className={cn(
                        "font-mono",
                        daysUntilDue <= 2 && "border-destructive text-destructive"
                      )}
                    >
                      {assignment.points} pts
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Due {new Date(assignment.dueDate).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {daysUntilDue} days left
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {submission ? (
                        <>
                          <Badge variant="secondary" className="gap-1">
                            <CheckCircle2 className="h-3 w-3" />
                            Submitted
                          </Badge>
                          {submission.grade !== null && (
                            <Badge variant="outline" className="font-mono">
                              {submission.grade}/{assignment.points}
                            </Badge>
                          )}
                        </>
                      ) : (
                        currentUser?.role === "student" && (
                          <Dialog open={selectedAssignment?.id === assignment.id} onOpenChange={(open) => setSelectedAssignment(open ? assignment : null)}>
                            <DialogTrigger asChild>
                              <Button variant="default" data-testid={`button-submit-${assignment.id}`}>
                                Submit Work
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Submit Assignment</DialogTitle>
                                <DialogDescription>{assignment.title}</DialogDescription>
                              </DialogHeader>
                              <form onSubmit={handleSubmitAssignment} className="space-y-4">
                                <Textarea
                                  name="content"
                                  placeholder="Paste your work or add notes here..."
                                  rows={8}
                                  required
                                  data-testid="input-submission-content"
                                />
                                <div className="flex justify-end gap-2">
                                  <Button type="button" variant="outline" onClick={() => setSelectedAssignment(null)}>
                                    Cancel
                                  </Button>
                                  <Button type="submit" disabled={submitAssignmentMutation.isPending} data-testid="button-submit-work">
                                    {submitAssignmentMutation.isPending ? "Submitting..." : "Submit"}
                                  </Button>
                                </div>
                              </form>
                            </DialogContent>
                          </Dialog>
                        )
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        <TabsContent value="past" className="mt-6 space-y-4">
          {pastAssignments.map((assignment) => {
            const submission = getSubmissionStatus(assignment.id);

            return (
              <Card key={assignment.id} className="opacity-75">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1 flex-1">
                      <CardTitle className="text-xl">{assignment.title}</CardTitle>
                      <CardDescription className="line-clamp-2">
                        {assignment.description}
                      </CardDescription>
                    </div>
                    <Badge variant="outline" className="font-mono">
                      {assignment.points} pts
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between gap-4">
                    <div className="text-sm text-muted-foreground">
                      Due date: {new Date(assignment.dueDate).toLocaleDateString()}
                    </div>
                    {submission ? (
                      <div className="flex items-center gap-2">
                        {submission.grade !== null ? (
                          <Badge variant="default" className="font-mono gap-1">
                            <CheckCircle2 className="h-3 w-3" />
                            {submission.grade}/{assignment.points}
                          </Badge>
                        ) : (
                          <Badge variant="secondary">Pending Review</Badge>
                        )}
                      </div>
                    ) : (
                      <Badge variant="destructive" className="gap-1">
                        <XCircle className="h-3 w-3" />
                        Not Submitted
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>
      </Tabs>
    </div>
  );
}
