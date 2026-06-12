import { NextResponse } from 'next/server';
import { db } from '@/utils/db';
import { JobDetails } from '@/utils/schema';
import { eq, desc, and } from 'drizzle-orm';

/**
 * GET /api/jobs
 * List all jobs with optional filtering
 * Query params:
 *   - status: 'active' | 'all' (default: 'active')
 *   - createdBy: filter by recruiter email
 *   - limit: number of results (default: 50)
 *   - offset: pagination offset (default: 0)
 */
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || 'active';
    const createdBy = searchParams.get('createdBy');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    let conditions = [];

    // Filter out deleted jobs unless 'all' status is requested
    if (status !== 'all') {
      conditions.push(eq(JobDetails.isDeleted, false));
    }

    // Filter by creator if provided
    if (createdBy) {
      conditions.push(eq(JobDetails.createdBy, createdBy));
    }

    let query = db.select().from(JobDetails);

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    query = query.orderBy(desc(JobDetails.createdAt));
    const jobs = await query.limit(limit).offset(offset);

    return NextResponse.json({
      success: true,
      data: jobs,
      pagination: { limit, offset, total: jobs.length }
    });
  } catch (error) {
    console.error('Failed to fetch jobs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch jobs', details: error.message },
      { status: 500 }
    );
  }
}

/**
 * POST /api/jobs
 * Create a new job posting
 * 
 * Required fields:
 *   - jobTitle
 *   - jobCategories (array)
 *   - jobTypes (array)
 *   - createdBy (recruiter email)
 * 
 * Optional fields:
 *   - workplace, country, city, careerLevel
 *   - minExperience, maxExperience
 *   - minSalary, maxSalary, currency
 *   - vacancies, jobDescription, jobRequirements
 *   - skills, gender, education, academicExcellence
 */
export async function POST(req) {
  try {
    const data = await req.json();

    // Validate required fields
    if (!data.jobTitle || !data.jobCategories || !data.jobTypes || !data.createdBy) {
      return NextResponse.json(
        { error: 'Missing required fields: jobTitle, jobCategories, jobTypes, createdBy' },
        { status: 400 }
      );
    }

    // Insert into database
    const result = await db.insert(JobDetails).values({
      jobTitle: data.jobTitle,
      jobCategories: Array.isArray(data.jobCategories) ? data.jobCategories : [data.jobCategories],
      jobTypes: Array.isArray(data.jobTypes) ? data.jobTypes : [data.jobTypes],
      workplace: data.workplace || null,
      country: data.country || null,
      city: data.city || null,
      careerLevel: data.careerLevel || null,
      minExperience: data.minExperience ? parseInt(data.minExperience) : null,
      maxExperience: data.maxExperience ? parseInt(data.maxExperience) : null,
      minSalary: data.minSalary ? parseInt(data.minSalary) : null,
      maxSalary: data.maxSalary ? parseInt(data.maxSalary) : null,
      currency: data.currency || null,
      period: data.period || null,
      hideSalary: data.hideSalary || false,
      additionalSalary: data.additionalSalary || null,
      vacancies: data.vacancies ? parseInt(data.vacancies) : null,
      jobDescription: data.jobDescription || null,
      jobRequirements: data.jobRequirements || null,
      skills: data.skills || null,
      gender: data.gender || null,
      education: data.education || null,
      academicExcellence: data.academicExcellence || false,
      createdBy: data.createdBy,
      createdAt: new Date(),
    }).returning();

    return NextResponse.json(
      {
        success: true,
        message: 'Job created successfully',
        job: result[0]
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to create job:', error);
    return NextResponse.json(
      { error: 'Failed to create job', details: error.message },
      { status: 500 }
    );
  }
}
