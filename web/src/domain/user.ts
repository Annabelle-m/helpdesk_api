export const USER_ROLES_LIST = ["USER", "ADMIN"] as const;
export type UserRole = (typeof USER_ROLES_LIST)[number];

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  permissions: string;
  customPermissions: boolean;
}

