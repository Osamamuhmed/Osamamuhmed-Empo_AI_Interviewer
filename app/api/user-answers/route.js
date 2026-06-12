import { db } from '@/utils/db';
import { UserAnswer } from '@/utils/schema';
import { eq, and } from 'drizzle-orm';

/**
 * GET /api/user-answers
 * Fetch user answers with optional filtering
 * Query params:
 *   - mockId: Filter by mock interview ID
 *   - userEmail: Filter by user email
 *   - status: 'active' (isDeleted=false) or 'all' (including deleted)
 *   - limit: number of results (default: 50)
 *   - offset: pagination offset (default: 0)
 */
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const mockId = searchParams.get('mockId');
    const userEmail = searchParams.get('userEmail');
    const sessionId = searchParams.get('sessionId');
    const status = searchParams.get('status') || 'active';
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    let query = db.select().from(UserAnswer);
    const conditions = [];

    // Filter by mock interview
    if (mockId) {
      conditions.push(eq(UserAnswer.mockIdRef, mockId));
    }

    // Filter by user email
    if (userEmail) {
      conditions.push(eq(UserAnswer.userEmail, userEmail));
    }

    if (sessionId) {
      conditions.push(eq(UserAnswer.sessionId, sessionId));
    }

    // Filter by status (active = not deleted, all = all records)
    if (status === 'active') {
      conditions.push(eq(UserAnswer.isDeleted, false));
    }

    // Apply conditions
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const answers = await query.offset(offset).limit(limit);
    
    // Get total count for pagination
    let countQuery = db.select().from(UserAnswer);
    if (conditions.length > 0) {
      countQuery = countQuery.where(and(...conditions));
    }
    const countResult = await countQuery;
    const total = countResult.length;

    return Response.json({
      success: true,
      data: answers,
      pagination: { limit, offset, total },
    });
  } catch (error) {
    console.error('GET /api/user-answers error:', error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

/**
 * POST /api/user-answers
 * Create a new user answer
 * Required: mockIdRef, question, userEmail
 */
export async function POST(req) {
  try {
    const body = await req.json();
    const {
      mockIdRef,
      question,
      userEmail,
      correctAns,
      userAns,
      feedback,
      rating,
      suggestions,
      needsFollowUp,
      reason,
      suggestedFollowUp,
      interview_type,
      audioRecording,
      language,
      detailedEvaluation,
      evaluationScore,
      detailedScores,
      combinedScore,
      overallAssessment,
      sessionId,
      questionIndex,
      isAnswered,
      isSkipped,
      retryCount,
    } = body;

    // Validate required fields
    if (!mockIdRef || !question || !userEmail) {
      return Response.json(
        { success: false, error: 'Missing required fields: mockIdRef, question, userEmail' },
        { status: 400 }
      );
    }

    const qIdx =
      questionIndex === undefined || questionIndex === null
        ? null
        : Number(questionIndex);

    if (sessionId != null && sessionId !== '' && qIdx !== null && !Number.isNaN(qIdx)) {
      const existing = await db
        .select()
        .from(UserAnswer)
        .where(
          and(
            eq(UserAnswer.mockIdRef, mockIdRef),
            eq(UserAnswer.userEmail, userEmail),
            eq(UserAnswer.sessionId, sessionId),
            eq(UserAnswer.questionIndex, qIdx),
            eq(UserAnswer.isDeleted, false)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        const updated = await db
          .update(UserAnswer)
          .set({
            question,
            correctAns,
            userAns,
            feedback,
            rating,
            suggestions,
            needsFollowUp,
            reason,
            suggestedFollowUp,
            interview_type,
            audioRecording,
            language,
            detailedEvaluation,
            evaluationScore,
            detailedScores,
            combinedScore,
            overallAssessment,
            isAnswered,
            isSkipped,
            retryCount,
            lastAttemptAt: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(UserAnswer.id, existing[0].id))
          .returning();

        return Response.json({ success: true, data: updated[0] }, { status: 200 });
      }
    }

    const newAnswer = await db
      .insert(UserAnswer)
      .values({
        mockIdRef,
        question,
        userEmail,
        correctAns,
        userAns,
        feedback,
        rating,
        suggestions,
        needsFollowUp,
        reason,
        suggestedFollowUp,
        interview_type,
        audioRecording,
        language,
        detailedEvaluation,
        evaluationScore,
        detailedScores,
        combinedScore,
        overallAssessment,
        sessionId,
        questionIndex: qIdx !== null && !Number.isNaN(qIdx) ? qIdx : questionIndex,
        isAnswered,
        isSkipped,
        retryCount,
        isDeleted: false,
      })
      .returning();

    return Response.json(
      { success: true, data: newAnswer[0] },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/user-answers error:', error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
