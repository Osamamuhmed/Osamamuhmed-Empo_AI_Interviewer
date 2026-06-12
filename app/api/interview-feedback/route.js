import { NextResponse } from 'next/server';
import { db } from '@/utils/db';
import { callInterviewFeedback } from '@/utils/schema';
import { eq, desc, and, sql } from 'drizzle-orm';

/**
 * GET /api/interview-feedback
 * List all interview feedback with optional filtering
 * Query params:
 *   - interviewId: filter by call interview ID
 *   - userEmail: filter by candidate email
 *   - limit: number of results (default: 50)
 *   - offset: pagination offset (default: 0)
 */
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const interviewId = searchParams.get('interviewId');
    const userEmail = searchParams.get('userEmail');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    let conditions = [];

    // Exclude soft-deleted feedback by default
    conditions.push(eq(callInterviewFeedback.isDeleted, false));

    // Filter by interview ID if provided
    if (interviewId) {
      conditions.push(eq(callInterviewFeedback.job_id, interviewId));
    }

    // Filter by user email if provided
    if (userEmail) {
      conditions.push(eq(callInterviewFeedback.userEmail, userEmail));
    }

    let query = db.select().from(callInterviewFeedback);

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    query = query.orderBy(desc(callInterviewFeedback.createdAt));
    const feedback = await query.limit(limit).offset(offset);

    return NextResponse.json({
      success: true,
      data: feedback,
      pagination: { limit, offset, total: feedback.length }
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
 * POST /api/interview-feedback
 * Create new interview feedback/results
 * 
 * Required fields:
 *   - job_id: interview ID (from job_id in localStorage)
 *   - userName: candidate name
 *   - userEmail: candidate email
 *   - feedback: feedback object with scores, assessment, etc.
 * 
 * Optional fields:
 *   - recommended: boolean
 */
export async function POST(req) {
  try {
    const data = await req.json();

    // Validate required fields
    if (!data.job_id || !data.userName || !data.userEmail || !data.feedback) {
      return NextResponse.json(
        { error: 'Missing required fields: job_id, userName, userEmail, feedback' },
        { status: 400 }
      );
    }

    // Get the next ID by finding the max ID in the table
    const maxResult = await db.select({ maxId: sql`max(${callInterviewFeedback.id})` }).from(callInterviewFeedback);
    const nextId = (maxResult[0]?.maxId || 0) + 1;

    const newFeedback = await db
      .insert(callInterviewFeedback)
      .values({
        id: nextId,
        userName: data.userName,
        userEmail: data.userEmail,
        job_id: data.job_id,
        feedback: data.feedback,
        recommended: data.recommended || false,
        callInterviewId: data.callInterviewId || 0, // Default to 0 if not provided
        isDeleted: false
      })
      .returning();

    return NextResponse.json({
      success: true,
      message: 'Interview feedback saved successfully',
      feedback: newFeedback[0]
    }, { status: 201 });
  } catch (error) {
    console.error('Failed to save interview feedback:', error);
    return NextResponse.json(
      { error: 'Failed to save interview feedback', details: error.message },
      { status: 500 }
    );
  }
}
