import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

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
 * GET /api/projects/[id]
 * Retrieves a single project by ID with its tasks and members
 *
 * Query Parameters:
 * - includeTasks: Include tasks in response (default: true)
 * - includeMembers: Include members in response (default: true)
 */
export async function GET(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse<ApiResponse<unknown>>> {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);

    const includeTasks = searchParams.get('includeTasks') !== 'false';
    const includeMembers = searchParams.get('includeMembers') !== 'false';

    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        tasks: includeTasks
          ? {
              select: {
                id: true,
                title: true,
                description: true,
                status: true,
                priority: true,
                dueDate: true,
                assigneeId: true,
                createdAt: true,
                updatedAt: true,
                assignee: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    avatarUrl: true,
                  },
                },
              },
              orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
            }
          : false,
        members: includeMembers
          ? {
              select: {
                id: true,
                name: true,
                email: true,
                avatarUrl: true,
              },
            }
          : false,
        _count: {
          select: {
            tasks: true,
            members: true,
          },
        },
      },
    });

    if (!project) {
      return NextResponse.json(
        {
          success: false,
          error: 'Not found',
          message: 'Project not found',
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: project,
    });
  } catch (error) {
    console.error('Error fetching project:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch project',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/projects/[id]
 * Updates an existing project
 *
 * Request Body:
 * - name: string (optional) - Project name
 * - description: string (optional) - Project description
 * - color: string (optional) - Project color (hex code)
 * - memberIds: string[] (optional) - Array of user IDs to set as members (replaces existing)
 * - addMemberIds: string[] (optional) - Array of user IDs to add as members
 * - removeMemberIds: string[] (optional) - Array of user IDs to remove from members
 */
export async function PUT(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse<ApiResponse<unknown>>> {
  try {
    const { id } = await params;
    const body = await request.json();

    // Check if project exists
    const existingProject = await prisma.project.findUnique({
      where: { id },
      include: { members: { select: { id: true } } },
    });

    if (!existingProject) {
      return NextResponse.json(
        {
          success: false,
          error: 'Not found',
          message: 'Project not found',
        },
        { status: 404 }
      );
    }

    // Validate name if provided
    if (body.name !== undefined) {
      if (typeof body.name !== 'string' || body.name.trim() === '') {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation error',
            message: 'Name must be a non-empty string',
          },
          { status: 400 }
        );
      }
    }

    // Validate color format if provided
    if (body.color !== undefined) {
      const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
      if (!hexColorRegex.test(body.color)) {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation error',
            message: 'Color must be a valid hex color code (e.g., #3B82F6)',
          },
          { status: 400 }
        );
      }
    }

    // Build member update operations
    type MemberOperation = {
      connect?: { id: string }[];
      disconnect?: { id: string }[];
      set?: { id: string }[];
    };

    let memberOperation: MemberOperation | undefined;

    if (body.memberIds !== undefined) {
      // Replace all members
      if (Array.isArray(body.memberIds)) {
        // Validate all member IDs exist
        if (body.memberIds.length > 0) {
          const users = await prisma.user.findMany({
            where: { id: { in: body.memberIds } },
            select: { id: true },
          });
          if (users.length !== body.memberIds.length) {
            return NextResponse.json(
              {
                success: false,
                error: 'Validation error',
                message: 'One or more member IDs are invalid',
              },
              { status: 400 }
            );
          }
        }
        memberOperation = {
          set: body.memberIds.map((memberId: string) => ({ id: memberId })),
        };
      }
    } else {
      // Handle add/remove operations
      const addIds = body.addMemberIds || [];
      const removeIds = body.removeMemberIds || [];

      if (addIds.length > 0) {
        const users = await prisma.user.findMany({
          where: { id: { in: addIds } },
          select: { id: true },
        });
        if (users.length !== addIds.length) {
          return NextResponse.json(
            {
              success: false,
              error: 'Validation error',
              message: 'One or more member IDs to add are invalid',
            },
            { status: 400 }
          );
        }
      }

      if (addIds.length > 0 || removeIds.length > 0) {
        memberOperation = {};
        if (addIds.length > 0) {
          memberOperation.connect = addIds.map((memberId: string) => ({ id: memberId }));
        }
        if (removeIds.length > 0) {
          memberOperation.disconnect = removeIds.map((memberId: string) => ({ id: memberId }));
        }
      }
    }

    // Build update data
    const updateData: {
      name?: string;
      description?: string | null;
      color?: string;
      members?: MemberOperation;
    } = {};

    if (body.name !== undefined) updateData.name = body.name.trim();
    if (body.description !== undefined) updateData.description = body.description?.trim() || null;
    if (body.color !== undefined) updateData.color = body.color;
    if (memberOperation) updateData.members = memberOperation;

    // Update the project
    const project = await prisma.project.update({
      where: { id },
      data: updateData,
      include: {
        members: {
          select: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
          },
        },
        _count: {
          select: {
            tasks: true,
            members: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: project,
      message: 'Project updated successfully',
    });
  } catch (error) {
    console.error('Error updating project:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update project',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/projects/[id]
 * Deletes a project by ID
 *
 * Note: This will cascade delete all associated tasks (as defined in the schema)
 */
export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse<ApiResponse<unknown>>> {
  try {
    const { id } = await params;

    // Check if project exists
    const existingProject = await prisma.project.findUnique({
      where: { id },
      include: {
        _count: {
          select: { tasks: true },
        },
      },
    });

    if (!existingProject) {
      return NextResponse.json(
        {
          success: false,
          error: 'Not found',
          message: 'Project not found',
        },
        { status: 404 }
      );
    }

    // Delete the project (cascade deletes tasks due to onDelete: Cascade)
    await prisma.project.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: `Project deleted successfully. ${existingProject._count.tasks} associated task(s) were also deleted.`,
    });
  } catch (error) {
    console.error('Error deleting project:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to delete project',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
