import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { UserProvider, useUser } from "@/contexts/UserContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { RoleSwitcher } from "@/components/RoleSwitcher";
import NotFound from "@/pages/not-found";
import UserSelection from "@/pages/UserSelection";
import StudentDashboard from "@/pages/StudentDashboard";
import EducatorDashboard from "@/pages/EducatorDashboard";
import Forum from "@/pages/Forum";
import Chat from "@/pages/Chat";
import Assignments from "@/pages/Assignments";
import Leaderboard from "@/pages/Leaderboard";
import Announcements from "@/pages/Announcements";
import Alerts from "@/pages/Alerts";
import Students from "@/pages/Students";

function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const { currentUser } = useUser();

  if (!currentUser) {
    return <Redirect to="/select-user" />;
  }

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between gap-4 p-4 border-b">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <div className="flex items-center gap-2">
              <RoleSwitcher />
              <ThemeToggle />
            </div>
          </header>
          <main className="flex-1 overflow-auto">
            <div className="container max-w-7xl mx-auto p-6">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/select-user" component={UserSelection} />
      
      <Route path="/">
        <AuthenticatedLayout>
          <StudentDashboard />
        </AuthenticatedLayout>
      </Route>

      <Route path="/educator">
        <AuthenticatedLayout>
          <EducatorDashboard />
        </AuthenticatedLayout>
      </Route>

      <Route path="/forum">
        <AuthenticatedLayout>
          <Forum />
        </AuthenticatedLayout>
      </Route>

      <Route path="/chat">
        <AuthenticatedLayout>
          <Chat />
        </AuthenticatedLayout>
      </Route>

      <Route path="/assignments">
        <AuthenticatedLayout>
          <Assignments />
        </AuthenticatedLayout>
      </Route>

      <Route path="/leaderboard">
        <AuthenticatedLayout>
          <Leaderboard />
        </AuthenticatedLayout>
      </Route>

      <Route path="/announcements">
        <AuthenticatedLayout>
          <Announcements />
        </AuthenticatedLayout>
      </Route>

      <Route path="/alerts">
        <AuthenticatedLayout>
          <Alerts />
        </AuthenticatedLayout>
      </Route>

      <Route path="/students">
        <AuthenticatedLayout>
          <Students />
        </AuthenticatedLayout>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <UserProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </UserProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
