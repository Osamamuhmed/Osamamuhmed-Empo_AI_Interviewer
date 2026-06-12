import { NextResponse } from 'next/server';
import { db } from '@/utils/db';
import { callInterview } from '@/utils/schema';
import { eq } from 'drizzle-orm';

/**
 * GET /api/call-interviews/[id]
 * Fetch a specific call interview by ID
 */
export async function GET(req, { params }) {
  try {
    const { id } = await params;

    if (!id || isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid interview ID' },
        { status: 400 }
      );
    }

    const interview = await db
      .select()
      .from(callInterview)
      .where(eq(callInterview.id, parseInt(id)))
      .limit(1);

    if (!interview || interview.length === 0) {
      return NextResponse.json(
        { error: 'Call interview not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: interview[0]
    });
  } catch (error) {
    console.error('Failed to fetch call interview:', error);
    return NextResponse.json(
      { error: 'Failed to fetch call interview', details: error.message },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/call-interviews/[id]
 * Update a call interview
 */
export async function PATCH(req, { params }) {
  try {
    const { id } = await params;
    const data = await req.json();

    if (!id || isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid interview ID' },
        { status: 400 }
      );
    }

    // Build update object - only include provided fields
    const updateData = {};

    const fieldMappings = {
      jobPosition: 'jobPosition',
      jobDescription: 'jobDescription',
      duration: 'duration',
      type: 'type',
      category: 'category',
      questionList: 'questionList',
      recruiterName: 'recruiterName',
      recruiterEmail: 'recruiterEmail',
      jobDetailsId: v => parseInt(v),
      job_id: 'job_id',
    };

    Object.entries(fieldMappings).forEach(([key, value]) => {
      if (key in data) {
        if (typeof value === 'function') {
          updateData[key] = value(data[key]);
        } else {
          updateData[key] = data[key];
        }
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
      .update(callInterview)
      .set(updateData)
      .where(eq(callInterview.id, parseInt(id)))
      .returning();

    if (!result || result.length === 0) {
      return NextResponse.json(
        { error: 'Call interview not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Call interview updated successfully',
      interview: result[0]
    });
  } catch (error) {
    console.error('Failed to update call interview:', error);
    return NextResponse.json(
      { error: 'Failed to update call interview', details: error.message },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/call-interviews/[id]
 * Soft-delete a call interview (marks as deleted instead of removing)
 */
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;

    if (!id || isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid interview ID' },
        { status: 400 }
      );
    }

    const result = await db
      .update(callInterview)
      .set({ isDeleted: true, updatedAt: new Date() })
      .where(eq(callInterview.id, parseInt(id)))
      .returning();

    if (!result || result.length === 0) {
      return NextResponse.json(
        { error: 'Call interview not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Call interview deleted successfully',
      interview: result[0]
    });
  } catch (error) {
    console.error('Failed to delete call interview:', error);
    return NextResponse.json(
      { error: 'Failed to delete call interview', details: error.message },
      { status: 500 }
    );
  }
}
