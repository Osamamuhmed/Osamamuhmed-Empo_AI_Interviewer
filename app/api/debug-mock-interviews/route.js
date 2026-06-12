import { db } from '@/utils/db';
import { MockInterview } from '@/utils/schema';
import { eq } from 'drizzle-orm';

/**
 * GET /api/debug-mock-interviews
 * Debug endpoint to see all mock interviews and their questions
 */
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const mockId = searchParams.get('mockId');

    let query = db.select().from(MockInterview);

    if (mockId) {
      console.log('DEBUG: Looking for mockId:', mockId);
      query = query.where(eq(MockInterview.mockId, mockId));
    }

    const allInterviews = await query.limit(10);

    console.log('DEBUG: Found', allInterviews.length, 'interviews');

    const result = allInterviews.map(interview => ({
      id: interview.id,
      mockId: interview.mockId,
      jobPosition: interview.jobPosition,
      createdBy: interview.createdBy,
      isDeleted: interview.isDeleted,
      jsonMockRespLength: interview.jsonMockResp ? interview.jsonMockResp.length : 0,
      jsonMockRespPreview: interview.jsonMockResp ? interview.jsonMockResp.substring(0, 200) : 'NULL',
      createdAt: interview.createdAt,
    }));

    return Response.json({
      success: true,
      count: result.length,
      interviews: result,
    });
  } catch (error) {
    console.error('DEBUG error:', error);
    return Response.json(
      { success: false, error: error.message, stack: error.stack },
      { status: 500 }
    );
  }
}
