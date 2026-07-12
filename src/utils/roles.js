/**
 * SINGLE SOURCE OF TRUTH for roles.
 * Using constants (not raw strings) everywhere prevents typo bugs
 * like checking for 'admin' when the value is 'ADMIN'.
 */
export const ROLES = {
  ADMIN: 'ADMIN',
  PROJECT_MANAGER: 'PROJECT_MANAGER',
  TEAM_MEMBER: 'TEAM_MEMBER',
};

export const ROLE_LABELS = {
  ADMIN: 'Admin',
  PROJECT_MANAGER: 'Project Manager',
  TEAM_MEMBER: 'Team Member',
};
