import { z } from "zod";

export const roleSchema = z.enum(["administrator", "tester", "developer"]);
export type AppRole = z.infer<typeof roleSchema>;

export const roleHome: Record<AppRole, string> = {
  administrator: "/dashboard/administrator",
  tester: "/dashboard/tester",
  developer: "/dashboard/developer",
};
