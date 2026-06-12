"use client"
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function InterviewComplete() {
    const router = useRouter();

    useEffect(() => {
        // Redirect to thank you page after a short delay for UX
        const timer = setTimeout(() => {
            router.push('/job-seeker/interview-thankyou');
        }, 500);

        return () => clearTimeout(timer);
    }, [router]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#fbf9f9] to-[#f1e9ea] flex items-center justify-center">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#be3144] mx-auto mb-4"></div>
                <p className="text-gray-600">Redirecting...</p>
            </div>
        </div>
    );
}
