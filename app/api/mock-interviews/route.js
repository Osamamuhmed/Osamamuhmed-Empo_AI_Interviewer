import { db } from '@/utils/db';
import { MockInterview } from '@/utils/schema';
import { eq, and } from 'drizzle-orm';

/**
 * GET /api/mock-interviews
 * Fetch mock interviews with optional filtering
 * Query params:
 *   - createdBy: Filter by creator email
 *   - status: 'active' (isDeleted=false) or 'all' (including deleted)
 *   - limit: number of results (default: 50)
 *   - offset: pagination offset (default: 0)
 */
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const createdBy = searchParams.get('createdBy');
    const mockId = searchParams.get('mockId');
    const id = searchParams.get('id'); // Numeric database ID
    const status = searchParams.get('status') || 'active';
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    console.log('GET /api/mock-interviews params:', { id, mockId, createdBy, status, limit, offset });

    let query = db.select().from(MockInterview);
    const conditions = [];

    // Filter by database ID (numeric)
    if (id) {
      console.log('Filtering by database id:', id);
      conditions.push(eq(MockInterview.id, parseInt(id)));
    }

    // Filter by creator
    if (createdBy) {
      conditions.push(eq(MockInterview.createdBy, createdBy));
    }

    // Public mock interview id (matches UserAnswer.mockIdRef)
    if (mockId) {
      console.log('Filtering by mockId:', mockId);
      conditions.push(eq(MockInterview.mockId, mockId));
    }

    // Filter by status (active = not deleted, all = all records)
    if (status === 'active') {
      conditions.push(eq(MockInterview.isDeleted, false));
    }

    // Apply conditions
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    console.log('Executing query with', conditions.length, 'conditions');
    const interviews = await query.offset(offset).limit(limit);
    
    console.log('Query result count:', interviews.length);
    if (mockId && interviews.length > 0) {
      console.log('First interview:', { 
        mockId: interviews[0].mockId, 
        jsonMockResp: interviews[0].jsonMockResp ? interviews[0].jsonMockResp.substring(0, 100) : 'NULL',
        jobPosition: interviews[0].jobPosition,
        id: interviews[0].id
      });
    }
    
    // Get total count for pagination
    let countQuery = db.select().from(MockInterview);
    if (conditions.length > 0) {
      countQuery = countQuery.where(and(...conditions));
    }
    const countResult = await countQuery;
    const total = countResult.length;

    return Response.json({
      success: true,
      data: interviews,
      pagination: { limit, offset, total },
    });
  } catch (error) {
    console.error('GET /api/mock-interviews error:', error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

/**
 * POST /api/mock-interviews
 * Create a new mock interview
 * Required: jobPosition, jobDesc, jobExperience, createdBy, mockId, jsonMockResp
 */
export async function POST(req) {
  try {
    const body = await req.json();
    const {
      jobPosition,
      jobDesc,
      jobExperience,
      createdBy,
      mockId,
      jsonMockResp,
      jobDetailsId,
      category,
      jobRes,
      jobReq,
      perfSkills,
      careerLevel,
      skills,
      education,
      achievements,
      projects,
      interviewType,
    } = body;

    // Validate required fields
    if (!jobPosition || !jobDesc || !jobExperience || !createdBy || !mockId || !jsonMockResp) {
      console.error('POST /api/mock-interviews - Missing required fields:', {
        jobPosition: !!jobPosition,
        jobDesc: !!jobDesc,
        jobExperience: !!jobExperience,
        createdBy: !!createdBy,
        mockId: !!mockId,
        jsonMockResp: !!jsonMockResp,
      });
      return Response.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    console.log('POST /api/mock-interviews - Creating interview:', {
      mockId,
      jobPosition,
      jsonMockRespLength: jsonMockResp.length,
      jsonMockRespPreview: jsonMockResp.substring(0, 100),
    });

    const newInterview = await db
      .insert(MockInterview)
      .values({
        jobPosition,
        jobDesc,
        jobExperience,
        createdBy,
        mockId,
        jsonMockResp,
        jobDetailsId,
        category,
        jobRes,
        jobReq,
        perfSkills,
        careerLevel,
        skills,
        education,
        achievements,
        projects,
        interviewType,
        isDeleted: false,
      })
      .returning();

    console.log('POST /api/mock-interviews - Created interview:', {
      id: newInterview[0]?.id,
      mockId: newInterview[0]?.mockId,
      jsonMockRespSaved: !!newInterview[0]?.jsonMockResp,
    });

    return Response.json(
      { success: true, data: newInterview[0] },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/mock-interviews error:', error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
