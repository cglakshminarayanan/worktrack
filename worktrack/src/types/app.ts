export const PERMISSIONS = {
  org_settings: "Change Organization Settings (including deletion)",
  add_employee: "Add Employees",
  remove_employee: "Remove Employees",
  modify_employee: "Modify Employees",
  grant_leave_wfh: "Grant Leave/WFH Permissions",
  retain_activity: "Retain Activity Logs Beyond 90 Days",
  verify_attendance: "Verify Attendance of All Employees",
  verify_activity: "Verify Activity of All Employees",
} as const;

export type PermissionKey = keyof typeof PERMISSIONS;

// Always-on for every employee, per spec — never shown as togglable.
export const PERMANENT_CLIENT_PERMISSIONS = [
  "view_client",
  "add_client",
  "modify_client",
  "remove_client",
] as const;

export type Role = "employer" | "employee";

export type SessionProfile = {
  id: string;
  org_id: string;
  role: Role;
  employee_code: string | null;
  name: string;
  email: string;
  designation: string | null;
  is_primary_admin: boolean;
  is_active: boolean;
  first_half_cutoff: string | null;
  second_half_cutoff: string | null;
};
