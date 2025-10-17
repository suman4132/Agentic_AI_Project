import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUser } from "@/contexts/UserContext";
import { GraduationCap, Users, ChevronDown } from "lucide-react";
import { useLocation } from "wouter";

export function RoleSwitcher() {
  const { currentUser, switchRole } = useUser();
  const [, setLocation] = useLocation();

  const handleRoleSwitch = (role: "student" | "educator") => {
    switchRole(role);
    setLocation(role === "educator" ? "/educator" : "/");
  };

  if (!currentUser) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2" data-testid="button-role-switcher">
          {currentUser.role === "student" ? (
            <GraduationCap className="h-4 w-4" />
          ) : (
            <Users className="h-4 w-4" />
          )}
          <span className="capitalize">{currentUser.role}</span>
          <ChevronDown className="h-3 w-3 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>Switch Role</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => handleRoleSwitch("student")}
          className="gap-2"
          data-testid="option-student"
        >
          <GraduationCap className="h-4 w-4" />
          <span>Student View</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleRoleSwitch("educator")}
          className="gap-2"
          data-testid="option-educator"
        >
          <Users className="h-4 w-4" />
          <span>Educator View</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
