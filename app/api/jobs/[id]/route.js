import { NextResponse } from 'next/server';
import { db } from '@/utils/db';
import { JobDetails } from '@/utils/schema';
import { eq } from 'drizzle-orm';

/**
 * GET /api/jobs/[id]
 * Fetch a specific job by ID
 */
export async function GET(req, { params }) {
  try {
    const { id } = await params;

    if (!id || isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid job ID' },
        { status: 400 }
      );
    }

    const job = await db
      .select()
      .from(JobDetails)
      .where(eq(JobDetails.id, parseInt(id)))
      .limit(1);

    if (!job || job.length === 0) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: job[0]
    });
  } catch (error) {
    console.error('Failed to fetch job:', error);
    return NextResponse.json(
      { error: 'Failed to fetch job', details: error.message },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/jobs/[id]
 * Update a job posting
 * 
 * Supports partial updates - only send fields you want to change
 */
export async function PATCH(req, { params }) {
  try {
    const { id } = await params;
    const data = await req.json();

    if (!id || isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid job ID' },
        { status: 400 }
      );
    }

    // TODO: Add authorization check (ensure user owns this job)

    // Build update object - only include provided fields
    const updateData = {};

    const toNullableInt = (value) => {
      if (value === null || value === undefined || value === '') {
        return null;
      }

      const parsed = parseInt(value, 10);
      if (Number.isNaN(parsed)) {
        throw new Error(`Invalid numeric value: ${value}`);
      }

      return parsed;
    };

    const fieldMappings = {
      jobTitle: 'jobTitle',
      jobCategories: 'jobCategories',
      jobTypes: 'jobTypes',
      workplace: 'workplace',
      country: 'country',
      city: 'city',
      careerLevel: 'careerLevel',
      minExperience: toNullableInt,
      maxExperience: toNullableInt,
      minSalary: toNullableInt,
      maxSalary: toNullableInt,
      currency: 'currency',
      period: 'period',
      hideSalary: 'hideSalary',
      additionalSalary: 'additionalSalary',
      vacancies: toNullableInt,
      jobDescription: 'jobDescription',
      jobRequirements: 'jobRequirements',
      skills: 'skills',
      gender: 'gender',
      education: 'education',
      academicExcellence: 'academicExcellence',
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
      .update(JobDetails)
      .set(updateData)
      .where(eq(JobDetails.id, parseInt(id)))
      .returning();

    if (!result || result.length === 0) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Job updated successfully',
      job: result[0]
    });
  } catch (error) {
    console.error('Failed to update job:', error);
    return NextResponse.json(
      { error: 'Failed to update job', details: error.message },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/jobs/[id]
 * Soft-delete a job (marks as deleted instead of removing)
 */
export async function DELETE(req, { params }) {
  try {
    const { id } = await params;

    if (!id || isNaN(id)) {
      return NextResponse.json(
        { error: 'Invalid job ID' },
        { status: 400 }
      );
    }

    // TODO: Add authorization check (ensure user owns this job)

    // Mark as deleted (soft delete)
    const result = await db
      .update(JobDetails)
      .set({
        isDeleted: true,
        updatedAt: new Date(),
      })
      .where(eq(JobDetails.id, parseInt(id)))
      .returning();

    if (!result || result.length === 0) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Job deleted successfully'
    });
  } catch (error) {
    console.error('Failed to delete job:', error);
    return NextResponse.json(
      { error: 'Failed to delete job', details: error.message },
      { status: 500 }
    );
  }
}
