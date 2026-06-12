import { NextResponse } from 'next/server';
import { db } from '@/utils/db';
import { callInterviewFeedback } from '@/utils/schema';
import { eq } from 'drizzle-orm';

/**
 * GET /api/interview-feedback/[id]
 * Fetch specific feedback by ID
 */
export async function GET(req, { params }) {
  try {
    const { id } = await params;

    if (!id || isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid feedback ID' },
        { status: 400 }
      );
    }

    const feedback = await db
      .select()
      .from(callInterviewFeedback)
      .where(eq(callInterviewFeedback.id, parseInt(id)))
      .limit(1);

    if (!feedback || feedback.length === 0) {
      return NextResponse.json(
        { error: 'Interview feedback not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: feedback[0]
    });
  } catch (error) {
    console.error('Failed to fetch interview feedback:', error);
    return NextResponse.json(
      { error: 'Failed to fetch interview feedback', details: error.message },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/interview-feedback/[id]
 * Update interview feedback
 */
export async function PATCH(req, { params }) {
  try {
    const { id } = await params;
    const data = await req.json();

    if (!id || isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid feedback ID' },
        { status: 400 }
      );
    }

    // Build update object
    const updateData = {};

    const fieldMappings = {
      feedback: 'feedback',
      recommended: 'recommended',
      userName: 'userName',
      userEmail: 'userEmail',
      job_id: 'job_id',
    };

    Object.entries(fieldMappings).forEach(([key, value]) => {
      if (key in data) {
        updateData[key] = data[key];
      }
    });

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: 'No fields to update' },
        { status: 400 }
      );
    }

    // Add updatedAt timestamp
    updateData.updatedAt = new Date();

    const result = await db
      .update(callInterviewFeedback)
      .set(updateData)
      .where(eq(callInterviewFeedback.id, parseInt(id)))
      .returning();

    if (!result || result.length === 0) {
      return NextResponse.json(
        { error: 'Interview feedback not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Interview feedback updated successfully',
      feedback: result[0]
    });
  } catch (error) {
    console.error('Failed to update interview feedback:', error);
    return NextResponse.json(
      { error: 'Failed to update interview feedback', details: error.message },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/interview-feedback/[id]
 * Soft-delete interview feedback
 */
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;

    if (!id || isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid feedback ID' },
        { status: 400 }
      );
    }

    const result = await db
      .update(callInterviewFeedback)
      .set({ isDeleted: true, updatedAt: new Date() })
      .where(eq(callInterviewFeedback.id, parseInt(id)))
      .returning();

    if (!result || result.length === 0) {
      return NextResponse.json(
        { error: 'Interview feedback not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Interview feedback deleted successfully',
      feedback: result[0]
    });
  } catch (error) {
    console.error('Failed to delete interview feedback:', error);
    return NextResponse.json(
      { error: 'Failed to delete interview feedback', details: error.message },
      { status: 500 }
    );
  }
}
