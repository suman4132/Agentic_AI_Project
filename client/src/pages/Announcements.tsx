import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Bell, Plus, Clock, AlertCircle } from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Announcement, User } from "@shared/schema";

export default function Announcements() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const { currentUser } = useUser();
  const { toast } = useToast();

  const { data: announcements } = useQuery<Announcement[]>({
    queryKey: ["/api/announcements"],
  });

  const { data: users } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const createAnnouncementMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/announcements", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/announcements"] });
      setIsCreateOpen(false);
      toast({
        title: "Announcement posted",
        description: "Your announcement has been shared successfully.",
      });
    },
  });

  const handleCreateAnnouncement = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createAnnouncementMutation.mutate({
      title: formData.get("title"),
      content: formData.get("content"),
      targetRole: formData.get("targetRole") || null,
      priority: formData.get("priority") || "normal",
      createdBy: currentUser?.id,
    });
  };

  const getUserById = (id: string) => users?.find(u => u.id === id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Announcements</h1>
          <p className="text-muted-foreground mt-1">Important updates and news</p>
        </div>
        {currentUser?.role === "educator" && (
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" data-testid="button-create-announcement">
                <Plus className="h-4 w-4" />
                New Announcement
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Announcement</DialogTitle>
                <DialogDescription>Share important updates with your class</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateAnnouncement} className="space-y-4">
                <div>
                  <Input
                    name="title"
                    placeholder="Announcement title"
                    required
                    data-testid="input-announcement-title"
                  />
                </div>
                <div>
                  <Textarea
                    name="content"
                    placeholder="Announcement content"
                    rows={6}
                    required
                    data-testid="input-announcement-content"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Select name="targetRole">
                      <SelectTrigger data-testid="select-target-role">
                        <SelectValue placeholder="Target audience" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="student">Students Only</SelectItem>
                        <SelectItem value="educator">Educators Only</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Select name="priority" defaultValue="normal">
                      <SelectTrigger data-testid="select-priority">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="high">High Priority</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createAnnouncementMutation.isPending} data-testid="button-submit-announcement">
                    {createAnnouncementMutation.isPending ? "Posting..." : "Post Announcement"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="space-y-4">
        {announcements?.map((announcement) => {
          const author = getUserById(announcement.createdBy);
          return (
            <Card key={announcement.id} className="hover-elevate">
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    {announcement.priority === "high" ? (
                      <AlertCircle className="h-5 w-5 text-destructive" />
                    ) : (
                      <Bell className="h-5 w-5 text-primary" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-lg">{announcement.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm text-muted-foreground">
                            Posted by {author?.fullName}
                          </span>
                          <span className="text-muted-foreground">•</span>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {new Date(announcement.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {announcement.priority === "high" && (
                          <Badge variant="destructive" className="text-xs">
                            High Priority
                          </Badge>
                        )}
                        {announcement.targetRole && (
                          <Badge variant="secondary" className="text-xs capitalize">
                            {announcement.targetRole}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-wrap">{announcement.content}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
