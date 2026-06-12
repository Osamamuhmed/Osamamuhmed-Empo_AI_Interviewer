import { db } from '@/utils/db';
import { MockInterview } from '@/utils/schema';
import { eq } from 'drizzle-orm';

/**
 * GET /api/mock-interviews/[id]
 * Fetch a single mock interview by ID
 */
export async function GET(req, { params }) {
  try {
    const { id } = await params;

    const interview = await db
      .select()
      .from(MockInterview)
      .where(eq(MockInterview.id, parseInt(id)));

    if (!interview || interview.length === 0) {
      return Response.json(
        { success: false, error: 'Mock interview not found' },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      data: interview[0],
    });
  } catch (error) {
    console.error('GET /api/mock-interviews/[id] error:', error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/mock-interviews/[id]
 * Update a mock interview
 */
export async function PATCH(req, { params }) {
  try {
    const { id } = await params;
    const updates = await req.json();

    const updated = await db
      .update(MockInterview)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(MockInterview.id, parseInt(id)))
      .returning();

    if (!updated || updated.length === 0) {
      return Response.json(
        { success: false, error: 'Mock interview not found' },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      data: updated[0],
    });
  } catch (error) {
    console.error('PATCH /api/mock-interviews/[id] error:', error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/mock-interviews/[id]
 * Soft delete a mock interview (sets isDeleted to true)
 */
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;

    const deleted = await db
      .update(MockInterview)
      .set({
        isDeleted: true,
        updatedAt: new Date(),
      })
      .where(eq(MockInterview.id, parseInt(id)))
      .returning();

    if (!deleted || deleted.length === 0) {
      return Response.json(
        { success: false, error: 'Mock interview not found' },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      data: deleted[0],
      message: 'Mock interview soft-deleted successfully',
    });
  } catch (error) {
    console.error('DELETE /api/mock-interviews/[id] error:', error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
