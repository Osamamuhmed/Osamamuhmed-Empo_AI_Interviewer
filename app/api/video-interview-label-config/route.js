import { NextResponse } from 'next/server';
import { db } from '@/utils/db';
import { VideoInterviewLabelConfig } from '@/utils/schema';
import { eq } from 'drizzle-orm';

/**
 * GET /api/video-interview-label-config?recruiterEmail=
 */
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const recruiterEmail = searchParams.get('recruiterEmail');
    if (!recruiterEmail) {
      return NextResponse.json(
        { success: false, error: 'recruiterEmail is required' },
        { status: 400 }
      );
    }

    const rows = await db
      .select()
      .from(VideoInterviewLabelConfig)
      .where(eq(VideoInterviewLabelConfig.recruiterEmail, recruiterEmail))
      .limit(1);

    if (!rows.length) {
      return NextResponse.json({ success: true, data: null }, { status: 200 });
    }

    return NextResponse.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('GET video-interview-label-config:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/video-interview-label-config
 * Body: { recruiterEmail, config }
 */
export async function PUT(req) {
  try {
    const body = await req.json();
    const { recruiterEmail, config } = body;
    if (!recruiterEmail || config == null) {
      return NextResponse.json(
        { success: false, error: 'recruiterEmail and config are required' },
        { status: 400 }
      );
    }

    const existing = await db
      .select()
      .from(VideoInterviewLabelConfig)
      .where(eq(VideoInterviewLabelConfig.recruiterEmail, recruiterEmail))
      .limit(1);

    const now = new Date();
    if (existing.length) {
      const updated = await db
        .update(VideoInterviewLabelConfig)
        .set({ config, updatedAt: now })
        .where(eq(VideoInterviewLabelConfig.recruiterEmail, recruiterEmail))
        .returning();
      return NextResponse.json({ success: true, data: updated[0] });
    }

    const inserted = await db
      .insert(VideoInterviewLabelConfig)
      .values({
        recruiterEmail,
        config,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    return NextResponse.json({ success: true, data: inserted[0] }, { status: 201 });
  } catch (error) {
    console.error('PUT video-interview-label-config:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
