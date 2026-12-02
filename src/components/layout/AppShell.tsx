import { useState, type ReactNode } from "react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useCampusStateOptional } from "@/context/CampusStateContext";
import type { Student, Workspace } from "@/types/campus";
import { SidebarContent } from "./Sidebar";
import { Topbar } from "./Topbar";

interface AppShellProps {
  student: Student;
  workspace: Workspace;
  children: ReactNode;
}

/** Page frame: fixed sidebar on desktop, slide-out menu on smaller screens, top bar above content. */
export function AppShell({ student, workspace, children }: AppShellProps) {
  const [open, setOpen] = useState(false);
  const campusState = useCampusStateOptional();
  const activeWorkspace = campusState?.activeWorkspace ?? workspace;

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-64 overflow-y-auto border-r bg-sidebar lg:block">
        <SidebarContent workspace={activeWorkspace} />
      </aside>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 overflow-y-auto bg-sidebar p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarContent workspace={activeWorkspace} onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
      <div className="lg:pl-64">
        <Topbar student={student} workspace={activeWorkspace} onOpenMenu={() => setOpen(true)} />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 text-muted-foreground">{description}</p>}
      </div>
      {actions}
    </div>
  );
}
