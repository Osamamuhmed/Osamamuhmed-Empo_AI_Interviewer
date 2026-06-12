import { NextResponse } from 'next/server';
import { db } from '@/utils/db';
import { UserProfile } from '@/utils/schema';
import { eq } from 'drizzle-orm';

export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const profile = await db.select().from(UserProfile)
      .where(eq(UserProfile.id, parseInt(id)))
      .limit(1);

    if (!profile.length) {
      return NextResponse.json({
        success: false,
        error: 'User profile not found'
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: profile[0]
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    // Get current profile
    const profile = await db.select().from(UserProfile)
      .where(eq(UserProfile.id, parseInt(id)))
      .limit(1);

    if (!profile.length) {
      return NextResponse.json({
        success: false,
        error: 'User profile not found'
      }, { status: 404 });
    }

    // Prepare update data
    const updateData = {
      ...body,
      updatedAt: new Date()
    };

    // Handle array fields
    if (body.skills !== undefined) {
      updateData.skills = Array.isArray(body.skills) ? body.skills : [];
    }
    if (body.languages !== undefined) {
      updateData.languages = Array.isArray(body.languages) ? body.languages : [];
    }
    if (body.certifications !== undefined) {
      updateData.certifications = Array.isArray(body.certifications) ? body.certifications : [];
    }

    const updated = await db.update(UserProfile)
      .set(updateData)
      .where(eq(UserProfile.id, parseInt(id)))
      .returning();

    return NextResponse.json({
      success: true,
      data: updated[0]
    });
  } catch (error) {
    console.error('Error updating user profile:', error);
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;

    const profile = await db.select().from(UserProfile)
      .where(eq(UserProfile.id, parseInt(id)))
      .limit(1);

    if (!profile.length) {
      return NextResponse.json({
        success: false,
        error: 'User profile not found'
      }, { status: 404 });
    }

    await db.delete(UserProfile)
      .where(eq(UserProfile.id, parseInt(id)));

    return NextResponse.json({
      success: true,
      message: 'User profile deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting user profile:', error);
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}
