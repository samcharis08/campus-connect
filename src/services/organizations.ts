// Data access layer. Swap the mock return for a real API call here; components stay unchanged.
import { queryOptions } from "@tanstack/react-query";
import { mockOrganizationsData } from "@/mocks/organizations";
import type { OrganizationsData } from "@/types/campus";

export async function getOrganizationsData(): Promise<OrganizationsData> {
  // TODO(backend): replace with the real endpoint once the API contract is agreed.
  return mockOrganizationsData;
}

export const organizationsQuery = queryOptions({
  queryKey: ["organizations"],
  queryFn: getOrganizationsData,
});
