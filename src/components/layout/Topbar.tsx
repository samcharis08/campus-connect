import { Bell, Menu, Search, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Student, Workspace } from "@/types/campus";

interface TopbarProps {
  student: Student;
  workspace: Workspace;
  onOpenMenu: () => void;
}

export function SearchInput({ placeholder }: { placeholder: string }) {
  return (
    <label className="flex h-11 w-full max-w-sm items-center gap-3 rounded-lg bg-muted px-3 text-sm text-muted-foreground focus-within:ring-2 focus-within:ring-ring/40">
      <Search className="size-4 shrink-0" />
      <input
        type="search"
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-w-0 flex-1 bg-transparent text-foreground outline-hidden placeholder:text-muted-foreground"
      />
      <kbd className="hidden shrink-0 text-xs sm:inline">⌘ K</kbd>
    </label>
  );
}

export function Topbar({ student, workspace, onOpenMenu }: TopbarProps) {
  return (
    <header className="flex h-20 items-center gap-3 border-b bg-card px-4 sm:px-8">
      <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu" onClick={onOpenMenu}>
        <Menu />
      </Button>
      <SearchInput placeholder="Search events, clubs, and more" />
      <div className="ml-auto flex shrink-0 items-center gap-4 sm:gap-6">
        <span className="hidden text-sm text-muted-foreground md:inline">{workspace.semester}</span>
        <button type="button" aria-label="Notifications" className="relative text-muted-foreground hover:text-foreground">
          <Bell className="size-5" strokeWidth={1.75} />
          <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-brand ring-2 ring-card" />
        </button>
        <div className="hidden items-center gap-2 border-l pl-6 sm:flex">
          <UserRound className="size-5" strokeWidth={1.75} />
          <div className="leading-tight">
            <p className="text-sm font-semibold">{student.firstName} {student.lastName}</p>
            <p className="text-xs capitalize text-muted-foreground">{student.role}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
