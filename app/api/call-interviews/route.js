import { NextResponse } from 'next/server';
import { db } from '@/utils/db';
import { callInterview } from '@/utils/schema';
import { eq, desc, and } from 'drizzle-orm';

/**
 * GET /api/call-interviews
 * List all call interviews with optional filtering
 * Query params:
 *   - status: 'active' | 'all' (default: 'active')
 *   - recruiterEmail: filter by recruiter email
 *   - limit: number of results (default: 50)
 *   - offset: pagination offset (default: 0)
 */
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || 'active';
    const recruiterEmail = searchParams.get('recruiterEmail');
    const jobId = searchParams.get('jobId');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    let conditions = [];

    // Filter out deleted interviews unless 'all' status is requested
    if (status !== 'all') {
      conditions.push(eq(callInterview.isDeleted, false));
    }

    // Filter by recruiter if provided
    if (recruiterEmail) {
      conditions.push(eq(callInterview.recruiterEmail, recruiterEmail));
    }

    // Public interview link slug (CallInterview.job_id)
    if (jobId) {
      conditions.push(eq(callInterview.job_id, jobId));
    }

    let query = db.select().from(callInterview);

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    query = query.orderBy(desc(callInterview.createdAt));
    const interviews = await query.limit(limit).offset(offset);

    return NextResponse.json({
      success: true,
      data: interviews,
      pagination: { limit, offset, total: interviews.length }
    });
  } catch (error) {
    console.error('Failed to fetch call interviews:', error);
    return NextResponse.json(
      { error: 'Failed to fetch call interviews', details: error.message },
      { status: 500 }
    );
  }
}

/**
 * POST /api/call-interviews
 * Create a new call interview
 * 
 * Required fields:
 *   - jobPosition
 *   - type (Call Interview, Video Interview)
 *   - recruiterEmail
 * 
 * Optional fields:
 *   - jobDetailsId, jobDescription, duration, category
 *   - questionList, recruiterName
 */
export async function POST(req) {
  try {
    const data = await req.json();

    // Validate required fields
    if (!data.jobPosition || !data.type || !data.recruiterEmail) {
      return NextResponse.json(
        { error: 'Missing required fields: jobPosition, type, recruiterEmail' },
        { status: 400 }
      );
    }

    const newInterview = await db
      .insert(callInterview)
      .values({
        jobPosition: data.jobPosition,
        type: data.type,
        recruiterEmail: data.recruiterEmail,
        jobDetailsId: data.jobDetailsId || null,
        jobDescription: data.jobDescription || null,
        duration: data.duration || null,
        category: data.category || null,
        questionList: data.questionList || null,
        recruiterName: data.recruiterName || null,
        job_id: data.job_id || null,
        isDeleted: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    return NextResponse.json({
      success: true,
      message: 'Call interview created successfully',
      interview: newInterview[0]
    }, { status: 201 });
  } catch (error) {
    console.error('Failed to create call interview:', error);
    return NextResponse.json(
      { error: 'Failed to create call interview', details: error.message },
      { status: 500 }
    );
  }
}
