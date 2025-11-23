/**
 * Project Type Definitions
 */

/**
 * Enum representing the status of a project
 */
export enum ProjectStatus {
  ACTIVE = 'ACTIVE',
  ARCHIVED = 'ARCHIVED',
  COMPLETED = 'COMPLETED',
}

/**
 * Represents a project in the task management system
 */
export interface Project {
  /** Unique identifier for the project */
  id: string;

  /** Name of the project */
  name: string;

  /** Description of the project */
  description?: string;

  /** Current status of the project */
  status: ProjectStatus;

  /** ID of the user who owns this project */
  ownerId: string;

  /** IDs of users who are members of this project */
  memberIds: string[];

  /** Color associated with the project for UI purposes */
  color?: string;

  /** Icon associated with the project */
  icon?: string;

  /** Timestamp when the project was created */
  createdAt: Date;

  /** Timestamp when the project was last updated */
  updatedAt: Date;
}

/**
 * Input type for creating a new project
 */
export interface CreateProjectInput {
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  memberIds?: string[];
}

/**
 * Input type for updating an existing project
 */
export interface UpdateProjectInput {
  name?: string;
  description?: string;
  status?: ProjectStatus;
  color?: string;
  icon?: string;
  memberIds?: string[];
}
