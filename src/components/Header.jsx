import { Link, useNavigate } from "react-router-dom";
// src/components/Header.jsx
import { Globe, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import useStore from "@/store/useStore";

const languageNames = {
  en: "English",
  hi: "हिन्दी (Hindi)",
  mr: "मराठी (Marathi)", // Corrected spelling
};

export function Header({ pageTitle }) { // Accept pageTitle as a prop
  const navigate = useNavigate();
  const { preferredLanguage, setPreferredLanguage } = useStore();

  return (
    <header className="relative z-20 flex min-h-16 shrink-0 gap-3 items-center justify-between border-b bg-white px-4 py-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" className="md:hidden" aria-label="Open navigation"><Menu className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {[['/dashboard','Dashboard'],['/chat','Ask NyaySetu'],['/upload','Upload Document'],['/cases','My Cases'],['/dictionary','Legal Dictionary'],['/find-lawyer','Find Lawyer'],['/rights','Rights Awareness'],['/settings','Settings']].map(([url, label]) => (
              <DropdownMenuItem key={url} asChild><Link to={url}>{label}</Link></DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => { localStorage.removeItem('token'); navigate('/login'); }}>Logout</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      {/* Page Title on the Left */}
      <h1 className="min-w-0 text-base font-semibold leading-tight sm:text-xl">{pageTitle}</h1>
      </div>

      {/* Language Selector in the Center/Right */}
      <div className="flex shrink-0 items-center gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1" aria-label="Select language">
              <Globe className="h-4 w-4" />
              <span className="hidden sm:inline">{languageNames[preferredLanguage]}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="center">
            <DropdownMenuLabel>Select Language</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setPreferredLanguage('en')}>English</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPreferredLanguage('hi')}>हिन्दी (Hindi)</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPreferredLanguage('mr')}>मराठी (Marathi)</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {/* We can add user profile icon here later if needed */}
      </div>
    </header>
  );
}