// Data access layer. Swap the mock return for a real API call here; components stay unchanged.
import { queryOptions } from "@tanstack/react-query";
import { mockStudentDashboard } from "@/mocks/dashboard";
import type { StudentDashboard } from "@/types/campus";

export async function getStudentDashboard(): Promise<StudentDashboard> {
  // TODO(backend): replace with the real endpoint once the API contract is agreed.
  return mockStudentDashboard;
}

export const studentDashboardQuery = queryOptions({
  queryKey: ["student-dashboard"],
  queryFn: getStudentDashboard,
});
