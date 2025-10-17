import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  BookOpen,
  MessageSquare,
  CheckSquare,
  Bell,
  Trophy,
  Users,
  TrendingUp,
  AlertCircle,
  Settings,
  GraduationCap,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useUser } from "@/contexts/UserContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export function AppSidebar() {
  const [location] = useLocation();
  const { currentUser } = useUser();

  const studentItems = [
    { title: "Dashboard", url: "/", icon: LayoutDashboard },
    { title: "Assignments", url: "/assignments", icon: CheckSquare },
    { title: "Forum", url: "/forum", icon: BookOpen },
    { title: "Chat & Q&A", url: "/chat", icon: MessageSquare },
    { title: "Leaderboard", url: "/leaderboard", icon: Trophy },
    { title: "Announcements", url: "/announcements", icon: Bell },
  ];

  const educatorItems = [
    { title: "Dashboard", url: "/educator", icon: TrendingUp },
    { title: "Students", url: "/students", icon: Users },
    { title: "Assignments", url: "/assignments", icon: CheckSquare },
    { title: "Forum", url: "/forum", icon: BookOpen },
    { title: "Chat & Q&A", url: "/chat", icon: MessageSquare },
    { title: "Alerts", url: "/alerts", icon: AlertCircle },
    { title: "Announcements", url: "/announcements", icon: Bell },
  ];

  const items = currentUser?.role === "educator" ? educatorItems : studentItems;

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary">
            <GraduationCap className="h-6 w-6 text-primary-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold">EduEngage</span>
            <span className="text-xs text-muted-foreground">Learning Platform</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const isActive = location === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive} data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, "-")}`}>
                      <Link href={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        {currentUser && (
          <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={currentUser.avatar || undefined} />
              <AvatarFallback className="bg-primary text-primary-foreground">
                {currentUser.fullName.split(" ").map(n => n[0]).join("")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{currentUser.fullName}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <Badge variant="secondary" className="text-xs px-1.5 py-0 h-5">
                  {currentUser.role}
                </Badge>
                {currentUser.role === "student" && (
                  <span className="text-xs text-muted-foreground font-mono">
                    {currentUser.points} pts
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
