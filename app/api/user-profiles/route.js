import { NextResponse } from 'next/server';
import { db } from '@/utils/db';
import { UserProfile } from '@/utils/schema';
import { eq, and, desc } from 'drizzle-orm';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const email = searchParams.get('email');
    const limit = Math.min(parseInt(searchParams.get('limit')) || 10, 100);
    const offset = Math.max(0, parseInt(searchParams.get('offset')) || 0);

    let query = db.select().from(UserProfile);
    let countQuery = db.select({ count: (c) => c() }).from(UserProfile);

    // Filter by userId if provided
    if (userId) {
      query = query.where(eq(UserProfile.userId, userId));
      countQuery = countQuery.where(eq(UserProfile.userId, userId));
    }

    // Filter by email if provided
    if (email) {
      query = query.where(eq(UserProfile.email, email));
      countQuery = countQuery.where(eq(UserProfile.email, email));
    }

    // Get total count
    const countResult = await countQuery;
    const total = countResult[0]?.count || 0;

    // Apply pagination
    const profiles = await query
      .orderBy(desc(UserProfile.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json({
      success: true,
      data: profiles,
      pagination: {
        limit,
        offset,
        total,
        hasMore: offset + limit < total
      }
    });
  } catch (error) {
    console.error('Error fetching user profiles:', error);
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      userId,
      email,
      name,
      phone,
      profilePhoto,
      currentPosition,
      currentCompany,
      location,
      summary,
      skills,
      languages,
      certifications,
      education,
      experience,
      isProfileComplete
    } = body;

    // Validate required fields
    if (!userId || !email) {
      return NextResponse.json({
        success: false,
        error: 'userId and email are required'
      }, { status: 400 });
    }

    // Check if profile already exists
    const existing = await db.select().from(UserProfile)
      .where(eq(UserProfile.userId, userId))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json({
        success: false,
        error: 'User profile already exists'
      }, { status: 409 });
    }

    const newProfile = await db.insert(UserProfile).values({
      userId,
      email,
      name: name || null,
      phone: phone || null,
      profilePhoto: profilePhoto || null,
      currentPosition: currentPosition || null,
      currentCompany: currentCompany || null,
      location: location || null,
      summary: summary || null,
      skills: Array.isArray(skills) ? skills : [],
      languages: Array.isArray(languages) ? languages : [],
      certifications: Array.isArray(certifications) ? certifications : [],
      education: education || null,
      experience: experience || null,
      isProfileComplete: isProfileComplete || false
    }).returning();

    return NextResponse.json({
      success: true,
      data: newProfile[0]
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating user profile:', error);
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}
