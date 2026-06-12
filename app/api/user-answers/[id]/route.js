import { db } from '@/utils/db';
import { UserAnswer } from '@/utils/schema';
import { eq } from 'drizzle-orm';

/**
 * GET /api/user-answers/[id]
 * Fetch a single user answer by ID
 */
export async function GET(req, { params }) {
  try {
    const { id } = await params;

    const answer = await db
      .select()
      .from(UserAnswer)
      .where(eq(UserAnswer.id, parseInt(id)));

    if (!answer || answer.length === 0) {
      return Response.json(
        { success: false, error: 'User answer not found' },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      data: answer[0],
    });
  } catch (error) {
    console.error('GET /api/user-answers/[id] error:', error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/user-answers/[id]
 * Update a user answer
 */
export async function PATCH(req, { params }) {
  try {
    const { id } = await params;
    const updates = await req.json();

    const updated = await db
      .update(UserAnswer)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(UserAnswer.id, parseInt(id)))
      .returning();

    if (!updated || updated.length === 0) {
      return Response.json(
        { success: false, error: 'User answer not found' },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      data: updated[0],
    });
  } catch (error) {
    console.error('PATCH /api/user-answers/[id] error:', error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/user-answers/[id]
 * Soft delete a user answer (sets isDeleted to true)
 */
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;

    const deleted = await db
      .update(UserAnswer)
      .set({
        isDeleted: true,
        updatedAt: new Date(),
      })
      .where(eq(UserAnswer.id, parseInt(id)))
      .returning();

    if (!deleted || deleted.length === 0) {
      return Response.json(
        { success: false, error: 'User answer not found' },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      data: deleted[0],
      message: 'User answer soft-deleted successfully',
    });
  } catch (error) {
    console.error('DELETE /api/user-answers/[id] error:', error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
