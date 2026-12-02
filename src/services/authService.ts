import type {
  AuthSession,
  AuthUser,
  LoginPayload,
  PasswordResetResult,
  SignupPayload,
  WorkspaceMode,
} from "@/types/campus";

export const DEMO_ACCOUNTS: Record<WorkspaceMode, AuthUser> = {
  student: {
    id: "usr_student_alex",
    fullName: "Alex Morgan",
    email: "alex.morgan@mtu.edu.ng",
    department: "Computer Science",
    role: "student",
  },
  organiser: {
    id: "usr_org_nacos",
    fullName: "Club Organiser (NACOS)",
    email: "nacos@mtu.edu.ng",
    department: "Computer Science",
    role: "organiser",
  },
  admin: {
    id: "usr_admin_mtu",
    fullName: "Campus Admin",
    email: "admin@mtu.edu.ng",
    department: "Student Affairs",
    role: "admin",
  },
};

export const DEPARTMENT_OPTIONS = [
  "Computer Science",
  "Basic & Applied Sciences",
  "Humanities & Management",
  "Allied Health Sciences",
  "Biological Sciences",
  "Accounting & Finance",
] as const;

function deriveNameFromEmail(email: string): string {
  const localPart = email.split("@")[0] ?? "Campus Member";
  const words = localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase());
  return words.length > 0 ? words.join(" ") : "Campus Member";
}

function inferRoleFromEmail(email: string): WorkspaceMode {
  const lower = email.toLowerCase();
  if (lower.startsWith("admin@") || lower.includes(".admin@")) return "admin";
  if (lower.startsWith("nacos@") || lower.includes("organiser")) return "organiser";
  return "student";
}

/**
 * Backend-ready authentication service.
 * Replace each method body with `fetch("/api/auth/...")` calls once the backend API is connected.
 */
export const authService = {
  async loginWithCredentials(payload: LoginPayload): Promise<AuthSession> {
    const trimmedEmail = payload.email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      throw new Error("Enter a valid university email address.");
    }
    if (payload.password.trim().length < 6) {
      throw new Error("Password must be at least 6 characters.");
    }

    const matchedDemo = Object.values(DEMO_ACCOUNTS).find(
      (account) => account.email.toLowerCase() === trimmedEmail,
    );

    const user: AuthUser = matchedDemo ?? {
      id: `usr_${Date.now()}`,
      fullName: deriveNameFromEmail(trimmedEmail),
      email: trimmedEmail,
      department: "Computer Science",
      role: inferRoleFromEmail(trimmedEmail),
    };

    return {
      isAuthenticated: true,
      user,
      rememberMe: payload.rememberMe,
      signedInAt: new Date().toISOString(),
    };
  },

  async loginWithDemoRole(role: WorkspaceMode): Promise<AuthSession> {
    const demoUser = DEMO_ACCOUNTS[role];
    return {
      isAuthenticated: true,
      user: demoUser,
      rememberMe: true,
      signedInAt: new Date().toISOString(),
    };
  },

  async signupAccount(payload: SignupPayload): Promise<AuthSession> {
    const trimmedName = payload.fullName.trim();
    const trimmedEmail = payload.email.trim().toLowerCase();
    if (trimmedName.length < 2) {
      throw new Error("Enter your full name.");
    }
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      throw new Error("Enter a valid university email address.");
    }
    if (payload.password.length < 6) {
      throw new Error("Password must be at least 6 characters.");
    }

    return {
      isAuthenticated: true,
      user: {
        id: `usr_${Date.now()}`,
        fullName: trimmedName,
        email: trimmedEmail,
        department: payload.department || "Computer Science",
        role: payload.role,
      },
      rememberMe: true,
      signedInAt: new Date().toISOString(),
    };
  },

  async requestPasswordReset(email: string): Promise<PasswordResetResult> {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      throw new Error("Enter a valid university email to receive a reset link.");
    }

    return {
      email: trimmedEmail,
      message: `Password reset instructions have been sent to ${trimmedEmail}.`,
    };
  },

  async logoutSession(): Promise<void> {
    return;
  },
};
