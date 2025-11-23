/**
 * User Type Definitions
 */

/**
 * Enum representing user roles in the system
 */
export enum UserRole {
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER',
  VIEWER = 'VIEWER',
}

/**
 * Represents a user in the task management system
 */
export interface User {
  /** Unique identifier for the user */
  id: string;

  /** Email address of the user */
  email: string;

  /** Display name of the user */
  displayName: string;

  /** URL to the user's avatar image */
  avatarUrl?: string;

  /** Role of the user in the system */
  role: UserRole;

  /** Whether the user account is active */
  isActive: boolean;

  /** Timestamp when the user was created */
  createdAt: Date;

  /** Timestamp when the user was last updated */
  updatedAt: Date;

  /** Timestamp of the user's last login */
  lastLoginAt?: Date;
}

/**
 * Input type for creating a new user
 */
export interface CreateUserInput {
  email: string;
  displayName: string;
  avatarUrl?: string;
  role?: UserRole;
}

/**
 * Input type for updating an existing user
 */
export interface UpdateUserInput {
  displayName?: string;
  avatarUrl?: string;
  role?: UserRole;
  isActive?: boolean;
}

/**
 * Represents user preferences/settings
 */
export interface UserPreferences {
  /** User ID this preferences belong to */
  userId: string;

  /** Preferred theme (light/dark) */
  theme: 'light' | 'dark' | 'system';

  /** Whether to receive email notifications */
  emailNotifications: boolean;

  /** Default view for task lists */
  defaultTaskView: 'list' | 'board' | 'calendar';

  /** Timezone preference */
  timezone?: string;

  /** Language preference */
  language?: string;
}
