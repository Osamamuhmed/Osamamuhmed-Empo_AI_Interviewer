"use client";
import { useUser } from "@clerk/nextjs";
import { useEffect } from "react";
import userProfileService from "@/utils/userProfileService";

export default function ClientUserProfileSync() {
  const { user, isLoaded } = useUser();
  useEffect(() => {
    if (isLoaded && user) {
      syncUserProfile();
    }
  }, [isLoaded, user]);

  const syncUserProfile = async () => {
    try {
      const existing = await userProfileService.getUserProfileByUserId(user.id);
      if (!existing) {
        const defaultProfile = {
          userId: user.id,
          email: user.emailAddresses?.[0]?.emailAddress || '',
          name: user.fullName || '',
        };
        await userProfileService.createUserProfile(defaultProfile);
      }
    } catch (error) {
      console.error('Error syncing user profile:', error);
    }
  };
  return null;
} 