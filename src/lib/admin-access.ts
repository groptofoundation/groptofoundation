const sectionRoles = {
  cms: ["CONTENT_MANAGER", "OPERATIONS_ADMIN"],
  programmes: ["OPERATIONS_ADMIN", "CONTENT_MANAGER"],
  campaigns: ["FINANCE_MANAGER", "OPERATIONS_ADMIN"],
  donations: ["FINANCE_MANAGER"],
  crm: ["CRM_VOLUNTEER_MANAGER"],
  volunteers: ["CRM_VOLUNTEER_MANAGER", "OPERATIONS_ADMIN"],
  certificates: ["CRM_VOLUNTEER_MANAGER", "OPERATIONS_ADMIN"],
  csr: ["CRM_VOLUNTEER_MANAGER", "OPERATIONS_ADMIN"],
  impact: ["OPERATIONS_ADMIN"],
  audit: [],
  settings: [],
} as const;

export type AdminSection = keyof typeof sectionRoles;

export function canAccessAdminSection(role: string, section: AdminSection) {
  const allowed: readonly string[] = sectionRoles[section];
  return role === "SUPER_ADMIN" || allowed.includes(role);
}
