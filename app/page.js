"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import Header from "@/app/dashboard/_components/Header";
import HeroSection from "@/components/HeroSection";
import WhyAISection from "@/components/WhyAISection";
import CtaSection from "@/components/CtaSection";
import FeaturesSection from "@/components/FeaturesSection";

export default function Home() {
  const router = useRouter();
  const { user, isLoaded } = useUser();

  useEffect(() => {
    if (!isLoaded || !user) return;

    const role =
      user?.unsafeMetadata?.role ||
      user?.publicMetadata?.role ||
      user?.privateMetadata?.role;

    if (role === "job-seeker") {
      router.replace("/job-seeker");
    } else if (role === "employer") {
      router.replace("/dashboard");
    } else {
      router.replace("/dashboard");
    }
  }, [isLoaded, user, router]);

  // While redirecting for signed-in users, avoid flashing the public landing.
  if (isLoaded && user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fbf9f9] text-[#be3144]">
        Redirecting…
      </div>
    );
  }

  return (
    <div
      className="relative flex size-full min-h-screen flex-col bg-[#fbf9f9] group/design-root overflow-x-hidden"
      style={{ fontFamily: 'Manrope, "Noto Sans", sans-serif' }}
    >
      <Header />
      <HeroSection />
      <WhyAISection />
      <CtaSection />
      <FeaturesSection />
    </div>
  );
}
