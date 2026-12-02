import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCampusStateOptional } from "@/context/CampusStateContext";
import { authService } from "@/services/authService";
import type { WorkspaceMode } from "@/types/campus";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in · CampusConnect" },
      {
        name: "description",
        content: "Sign in with your Mountain Top University credentials to access CampusConnect.",
      },
      { property: "og:title", content: "Sign in · CampusConnect" },
      {
        property: "og:description",
        content: "Sign in with your Mountain Top University credentials to access CampusConnect.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: LoginPage,
});

const ROLE_REDIRECT: Record<WorkspaceMode, "/" | "/organiser" | "/admin"> = {
  student: "/",
  organiser: "/organiser",
  admin: "/admin",
};

const DEMO_BUTTONS: { role: WorkspaceMode; label: string; hint: string }[] = [
  { role: "student", label: "Student (Alex Morgan)", hint: "Student workspace" },
  { role: "organiser", label: "Club Organiser (NACOS)", hint: "Organiser workspace" },
  { role: "admin", label: "Campus Admin", hint: "Admin workspace" },
];

function LoginPage() {
  const navigate = useNavigate();
  const campusState = useCampusStateOptional();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError("Please enter a valid university email address.");
      return;
    }
    if (password.length < 6) {
      setFormError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const session = await authService.loginWithCredentials({
        email: trimmedEmail,
        password,
        rememberMe,
      });
      campusState?.signIn(session);
      toast.success(`Welcome back, ${session.user.fullName}.`);
      void navigate({ to: ROLE_REDIRECT[session.user.role] });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Unable to sign in right now.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (role: WorkspaceMode) => {
    setFormError(null);
    setSubmitting(true);
    try {
      const session = await authService.loginWithDemoRole(role);
      campusState?.signIn(session);
      toast.success(`Signed in as ${session.user.fullName}.`);
      void navigate({ to: ROLE_REDIRECT[role] });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordReset = async () => {
    setResetError(null);
    setResetMessage(null);
    try {
      const result = await authService.requestPasswordReset(resetEmail || email);
      setResetMessage(result.message);
      toast.success("Password reset link sent.");
    } catch (error) {
      setResetError(
        error instanceof Error ? error.message : "Enter a valid university email address.",
      );
    }
  };

  return (
    <AuthLayout
      title="Welcome back to CampusConnect"
      subtitle="Sign in with your university credentials to access your campus workspace."
    >
      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="login-email">University Email</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="alex.morgan@mtu.edu.ng"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setFormError(null);
              }}
              className="pl-9"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="login-password">Password</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setFormError(null);
              }}
              className="pl-9 pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-muted-foreground transition-colors hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor="login-remember"
            className="flex cursor-pointer items-center gap-2 text-sm text-foreground"
          >
            <Checkbox
              id="login-remember"
              checked={rememberMe}
              onCheckedChange={(checked) => setRememberMe(checked === true)}
            />
            <span>Remember me</span>
          </label>

          <button
            type="button"
            onClick={() => {
              setResetOpen((prev) => !prev);
              setResetEmail((prev) => prev || email);
              setResetError(null);
              setResetMessage(null);
            }}
            className="cursor-pointer text-sm font-medium text-brand hover:underline"
          >
            Forgot password?
          </button>
        </div>

        {resetOpen && (
          <div
            role="region"
            aria-label="Password reset"
            className="rounded-xl border bg-muted/50 p-3.5 text-sm"
          >
            <div className="flex items-center gap-2 font-semibold text-foreground">
              <KeyRound className="size-4 text-brand" />
              <span>Send password reset link</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Enter your university email and we will send a recovery link.
            </p>
            <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
              <Input
                type="email"
                aria-label="Reset email"
                placeholder="alex.morgan@mtu.edu.ng"
                value={resetEmail}
                onChange={(e) => {
                  setResetEmail(e.target.value);
                  setResetError(null);
                }}
                className="h-9 bg-background"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handlePasswordReset()}
                className="h-9 shrink-0"
              >
                Send reset link
              </Button>
            </div>
            {resetError && (
              <p role="alert" className="mt-2 text-xs font-medium text-destructive">
                {resetError}
              </p>
            )}
            {resetMessage && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-brand">
                <CheckCircle2 className="size-3.5 shrink-0" />
                {resetMessage}
              </p>
            )}
          </div>
        )}

        {formError && (
          <p
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {formError}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          Sign in <ArrowRight />
        </Button>
      </form>

      <div className="mt-6 border-t pt-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Quick Demo Login
        </p>
        <div className="mt-3 grid grid-cols-1 gap-2">
          {DEMO_BUTTONS.map((demo) => (
            <button
              key={demo.role}
              type="button"
              disabled={submitting}
              onClick={() => void handleDemoLogin(demo.role)}
              className="flex w-full cursor-pointer items-center justify-between rounded-xl border bg-background px-3.5 py-2.5 text-left text-sm transition-colors hover:border-brand/40 hover:bg-secondary/60 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="font-semibold text-foreground">{demo.label}</span>
              <span className="text-xs text-muted-foreground">{demo.hint}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link to="/signup" className="font-semibold text-brand hover:underline">
          Create one
        </Link>
      </p>
    </AuthLayout>
  );
}
