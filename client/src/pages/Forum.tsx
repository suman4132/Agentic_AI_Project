import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, Plus, ThumbsUp, MessageCircle, Tag, Clock } from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Discussion, User } from "@shared/schema";

export default function Forum() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const { currentUser } = useUser();
  const { toast } = useToast();

  const { data: discussions } = useQuery<Discussion[]>({
    queryKey: ["/api/discussions", searchQuery, selectedTags],
  });

  const { data: users } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const createDiscussionMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/discussions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/discussions", searchQuery, selectedTags] });
      setIsCreateOpen(false);
      toast({
        title: "Discussion created",
        description: "Your discussion has been posted successfully.",
      });
    },
  });

  const handleSubmitDiscussion = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    createDiscussionMutation.mutate({
      title: formData.get("title"),
      content: formData.get("content"),
      tags: (formData.get("tags") as string)?.split(",").map(t => t.trim()).filter(Boolean) || [],
      authorId: currentUser?.id,
      isPoll: false,
      isQuiz: false,
    });
  };

  const availableTags = ["Assignment", "Course", "General", "Help", "Project", "Quiz"];

  const getUserById = (id: string) => users?.find(u => u.id === id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Discussion Forum</h1>
          <p className="text-muted-foreground mt-1">Engage with peers and educators</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-create-discussion">
              <Plus className="h-4 w-4" />
              New Discussion
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Discussion</DialogTitle>
              <DialogDescription>Start a conversation with your class</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmitDiscussion} className="space-y-4">
              <div>
                <Input
                  name="title"
                  placeholder="Discussion title"
                  required
                  data-testid="input-discussion-title"
                />
              </div>
              <div>
                <Textarea
                  name="content"
                  placeholder="What would you like to discuss?"
                  rows={6}
                  required
                  data-testid="input-discussion-content"
                />
              </div>
              <div>
                <Input
                  name="tags"
                  placeholder="Tags (comma separated)"
                  data-testid="input-discussion-tags"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createDiscussionMutation.isPending} data-testid="button-submit-discussion">
                  {createDiscussionMutation.isPending ? "Creating..." : "Create Discussion"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-4 flex-wrap">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search discussions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-discussions"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {availableTags.map((tag) => (
            <Badge
              key={tag}
              variant={selectedTags.includes(tag) ? "default" : "outline"}
              className="cursor-pointer hover-elevate active-elevate-2"
              onClick={() => {
                setSelectedTags((prev) =>
                  prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
                );
              }}
              data-testid={`tag-${tag.toLowerCase()}`}
            >
              <Tag className="h-3 w-3 mr-1" />
              {tag}
            </Badge>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {discussions?.map((discussion) => {
          const author = getUserById(discussion.authorId);
          return (
            <Card key={discussion.id} className="hover-elevate">
              <CardHeader>
                <div className="flex items-start gap-4">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={author?.avatar || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {author?.fullName.split(" ").map(n => n[0]).join("") || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-lg">{discussion.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm text-muted-foreground">{author?.fullName}</span>
                          <span className="text-muted-foreground">•</span>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {new Date(discussion.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {discussion.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <p className="text-muted-foreground line-clamp-2">{discussion.content}</p>
                    <div className="flex items-center gap-4 pt-2">
                      <Button variant="ghost" size="sm" className="gap-2 h-8" data-testid={`button-like-${discussion.id}`}>
                        <ThumbsUp className="h-4 w-4" />
                        <span className="font-mono text-xs">{discussion.likes}</span>
                      </Button>
                      <Button variant="ghost" size="sm" className="gap-2 h-8" data-testid={`button-replies-${discussion.id}`}>
                        <MessageCircle className="h-4 w-4" />
                        <span className="font-mono text-xs">{discussion.replyCount}</span>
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
