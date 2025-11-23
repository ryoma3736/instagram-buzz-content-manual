import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { TaskStatus, TaskPriority } from '@/types/task';

/**
 * API Response type for consistent error handling
 */
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Route parameters type
 */
type RouteParams = {
  params: Promise<{ id: string }>;
};

/**
 * GET /api/tasks/[id]
 * Retrieves a single task by ID
 */
export async function GET(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse<ApiResponse<unknown>>> {
  try {
    const { id } = await params;

    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        project: {
          select: {
            id: true,
            name: true,
            color: true,
            description: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
    });

    if (!task) {
      return NextResponse.json(
        {
          success: false,
          error: 'Not found',
          message: 'Task not found',
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: task,
    });
  } catch (error) {
    console.error('Error fetching task:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch task',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/tasks/[id]
 * Updates an existing task
 *
 * Request Body:
 * - title: string (optional) - Task title
 * - description: string (optional) - Task description
 * - status: TaskStatus (optional) - Task status
 * - priority: TaskPriority (optional) - Priority level
 * - projectId: string | null (optional) - Associated project ID
 * - assigneeId: string | null (optional) - Assigned user ID
 * - dueDate: string | null (optional) - Due date in ISO format
 */
export async function PUT(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse<ApiResponse<unknown>>> {
  try {
    const { id } = await params;
    const body = await request.json();

    // Check if task exists
    const existingTask = await prisma.task.findUnique({
      where: { id },
    });

    if (!existingTask) {
      return NextResponse.json(
        {
          success: false,
          error: 'Not found',
          message: 'Task not found',
        },
        { status: 404 }
      );
    }

    // Validate title if provided
    if (body.title !== undefined) {
      if (typeof body.title !== 'string' || body.title.trim() === '') {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation error',
            message: 'Title must be a non-empty string',
          },
          { status: 400 }
        );
      }
    }

    // Validate status if provided
    if (body.status !== undefined && !Object.values(TaskStatus).includes(body.status)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation error',
          message: `Invalid status. Must be one of: ${Object.values(TaskStatus).join(', ')}`,
        },
        { status: 400 }
      );
    }

    // Validate priority if provided
    if (body.priority !== undefined && !Object.values(TaskPriority).includes(body.priority)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation error',
          message: `Invalid priority. Must be one of: ${Object.values(TaskPriority).join(', ')}`,
        },
        { status: 400 }
      );
    }

    // Validate projectId if provided
    if (body.projectId !== undefined && body.projectId !== null) {
      const project = await prisma.project.findUnique({
        where: { id: body.projectId },
      });
      if (!project) {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation error',
            message: 'Project not found',
          },
          { status: 400 }
        );
      }
    }

    // Validate assigneeId if provided
    if (body.assigneeId !== undefined && body.assigneeId !== null) {
      const user = await prisma.user.findUnique({
        where: { id: body.assigneeId },
      });
      if (!user) {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation error',
            message: 'Assignee not found',
          },
          { status: 400 }
        );
      }
    }

    // Parse dueDate if provided
    let dueDate: Date | null | undefined;
    if (body.dueDate !== undefined) {
      if (body.dueDate === null) {
        dueDate = null;
      } else {
        dueDate = new Date(body.dueDate);
        if (isNaN(dueDate.getTime())) {
          return NextResponse.json(
            {
              success: false,
              error: 'Validation error',
              message: 'Invalid due date format',
            },
            { status: 400 }
          );
        }
      }
    }

    // Build update data
    const updateData: {
      title?: string;
      description?: string | null;
      status?: TaskStatus;
      priority?: TaskPriority;
      projectId?: string | null;
      assigneeId?: string | null;
      dueDate?: Date | null;
    } = {};

    if (body.title !== undefined) updateData.title = body.title.trim();
    if (body.description !== undefined) updateData.description = body.description?.trim() || null;
    if (body.status !== undefined) updateData.status = body.status;
    if (body.priority !== undefined) updateData.priority = body.priority;
    if (body.projectId !== undefined) updateData.projectId = body.projectId;
    if (body.assigneeId !== undefined) updateData.assigneeId = body.assigneeId;
    if (dueDate !== undefined) updateData.dueDate = dueDate;

    // Update the task
    const task = await prisma.task.update({
      where: { id },
      data: updateData,
      include: {
        project: {
          select: {
            id: true,
            name: true,
            color: true,
          },
        },
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: task,
      message: 'Task updated successfully',
    });
  } catch (error) {
    console.error('Error updating task:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update task',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/tasks/[id]
 * Deletes a task by ID
 */
export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse<ApiResponse<unknown>>> {
  try {
    const { id } = await params;

    // Check if task exists
    const existingTask = await prisma.task.findUnique({
      where: { id },
    });

    if (!existingTask) {
      return NextResponse.json(
        {
          success: false,
          error: 'Not found',
          message: 'Task not found',
        },
        { status: 404 }
      );
    }

    // Delete the task
    await prisma.task.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting task:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to delete task',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
