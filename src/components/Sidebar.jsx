import { Brand } from '@/components/Brand';
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  Home, 
  MessageSquare, 
  Upload, 
  BookOpen, 
  Shield, 
  Settings, 
  LogOut,
  Users // Added Users icon for the Lawyer Search
} from "lucide-react";
import { Button } from "@/components/ui/button";

// Helper component for navigation links to maintain active state styling
const NavLink = ({ to, icon: Icon, children }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link
      to={to}
      aria-current={isActive ? "page" : undefined}
      className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-colors ${
        isActive ? "bg-neutral-950 text-white" : "text-muted-foreground hover:bg-neutral-100 hover:text-foreground"
      }`}
    >
      <Icon className="h-4 w-4" />
      {children}
    </Link>
  );
};

export function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token"); // Clear session
    navigate("/login"); // Redirect to login
  };

  return (
    <div className="hidden min-h-0 border-r bg-white md:block">
      <div className="flex h-full min-h-0 flex-col gap-2">
        {/* Sidebar Header/Logo */}
        <div className="flex h-16 shrink-0 items-center border-b px-6">
          <Link to="/dashboard" className="flex items-center gap-2 font-semibold">
            <Brand />
          </Link>
        </div>

        {/* Main Navigation */}
        <div className="min-h-0 flex-1 overflow-y-auto py-4">
          <nav className="grid items-start px-4 text-sm font-medium">
            <NavLink to="/dashboard" icon={Home}>Dashboard</NavLink>
            <NavLink to="/chat" icon={MessageSquare}>Ask NyaySetu</NavLink>
            <NavLink to="/upload" icon={Upload}>Upload Document</NavLink>
            <NavLink to="/cases" icon={BookOpen}>My Cases</NavLink>
            <NavLink to="/dictionary" icon={BookOpen}>Legal Dictionary</NavLink>
            
            {/* NEW: Find Specialist Lawyer Link */}
            <NavLink to="/find-lawyer" icon={Users}>Find Lawyer</NavLink>

            <NavLink to="/rights" icon={Shield}>Rights Awareness</NavLink>
          </nav>
        </div>

        {/* Bottom Navigation & Logout */}
        <div className="mt-auto shrink-0 p-4 border-t">
          <nav className="grid items-start px-0 text-sm font-medium">
            <NavLink to="/settings" icon={Settings}>Settings</NavLink>
            <Button
              variant="ghost"
              className="flex items-center justify-start gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-colors w-full"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </nav>
        </div>
      </div>
    </div>
  );
}