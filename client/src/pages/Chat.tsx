import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Send, HelpCircle } from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Message, User } from "@shared/schema";
import { cn } from "@/lib/utils";

export default function Chat() {
  const [messageInput, setMessageInput] = useState("");
  const [activeChannel, setActiveChannel] = useState("general");
  const [isQuestion, setIsQuestion] = useState(false);
  const { currentUser } = useUser();
  const { toast } = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: messages } = useQuery<Message[]>({
    queryKey: [`/api/messages?channelId=${activeChannel}`],
  });

  const { data: users } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/messages", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/messages?channelId=${activeChannel}`] });
      setMessageInput("");
      setIsQuestion(false);
    },
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !currentUser) return;

    sendMessageMutation.mutate({
      content: messageInput,
      senderId: currentUser.id,
      channelId: activeChannel,
      isQuestion,
    });
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const getUserById = (id: string) => users?.find(u => u.id === id);

  const channels = [
    { id: "general", name: "General" },
    { id: "assignments", name: "Assignments" },
    { id: "qa", name: "Q&A" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Chat & Q&A</h1>
        <p className="text-muted-foreground mt-1">Collaborate with your class in real-time</p>
      </div>

      <Tabs value={activeChannel} onValueChange={setActiveChannel} className="w-full">
        <TabsList className="w-full justify-start gap-2">
          {channels.map((channel) => (
            <TabsTrigger key={channel.id} value={channel.id} data-testid={`tab-${channel.id}`}>
              {channel.name}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeChannel} className="mt-6">
          <Card className="h-[600px] flex flex-col">
            <ScrollArea className="flex-1 p-4" ref={scrollRef}>
              <div className="space-y-4">
                {messages
                  ?.filter(m => m.channelId === activeChannel)
                  .map((message) => {
                    const sender = getUserById(message.senderId);
                    const isCurrentUser = message.senderId === currentUser?.id;

                    return (
                      <div
                        key={message.id}
                        className={cn(
                          "flex gap-3",
                          isCurrentUser && "flex-row-reverse"
                        )}
                      >
                        <Avatar className="h-8 w-8 mt-1">
                          <AvatarImage src={sender?.avatar || undefined} />
                          <AvatarFallback className={cn(
                            "text-xs",
                            isCurrentUser ? "bg-primary text-primary-foreground" : "bg-muted"
                          )}>
                            {sender?.fullName.split(" ").map(n => n[0]).join("") || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div className={cn(
                          "flex-1 max-w-[70%] space-y-1",
                          isCurrentUser && "items-end"
                        )}>
                          <div className={cn(
                            "flex items-center gap-2",
                            isCurrentUser && "flex-row-reverse"
                          )}>
                            <span className="text-sm font-medium">{sender?.fullName}</span>
                            <span className="text-xs text-muted-foreground">
                              {new Date(message.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                            {message.isQuestion && (
                              <Badge variant="outline" className="h-5 text-xs gap-1">
                                <HelpCircle className="h-3 w-3" />
                                Question
                              </Badge>
                            )}
                          </div>
                          <div className={cn(
                            "rounded-2xl px-4 py-2",
                            isCurrentUser
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted"
                          )}>
                            <p className="text-sm break-words">{message.content}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </ScrollArea>

            <div className="border-t p-4">
              <form onSubmit={handleSendMessage} className="space-y-3">
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant={isQuestion ? "default" : "outline"}
                    size="sm"
                    onClick={() => setIsQuestion(!isQuestion)}
                    className="gap-2"
                    data-testid="button-toggle-question"
                  >
                    <HelpCircle className="h-4 w-4" />
                    Question
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Input
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder={isQuestion ? "Ask a question..." : "Type a message..."}
                    data-testid="input-message"
                  />
                  <Button
                    type="submit"
                    size="icon"
                    disabled={!messageInput.trim() || sendMessageMutation.isPending}
                    data-testid="button-send-message"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </form>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
