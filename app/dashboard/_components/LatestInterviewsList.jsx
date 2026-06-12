"use client"
import { useUser } from '@clerk/nextjs'
import React, { useEffect, useState } from 'react'
import CallInterviewCard from './CallInterviewCard';
import { Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { interviewService } from '@/utils/interviewService';

function LatestInterviewsList() {
    const [interviewList, setInterviewList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { user } = useUser();

    useEffect(() => {
        if (user) {
            GetInterviewList();
        }
    }, [user]);

    const GetInterviewList = async () => {
        try {
            setLoading(true);
            setError(null);
            const recruiterEmail = user?.primaryEmailAddress?.emailAddress || '';
            
            // Fetch interviews for this recruiter
            const interviews = await interviewService.getRecruiterCallInterviews(recruiterEmail, { status: 'active' });
            
            // Sort by newest first and limit to 6
            const sorted = interviews
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, 6);

            // Attach feedback to each interview
            const withFeedback = await Promise.all(
                sorted.map(async (interview) => {
                    const feedback = await interviewService.getFeedbackByInterviewId(interview.job_id);
                    return { ...interview, feedback: feedback || [] };
                })
            );

            setInterviewList(withFeedback);
        } catch (error) {
            console.error("Error fetching interviews:", error);
            setError(error?.message || "Failed to fetch interviews");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='my-5'>
            <h2 className='font-bold text-2xl'>Previously Created</h2>

            {loading ? (
                <div className='p-5 flex justify-center'>
                    <div className='text-gray-500'>Loading interviews...</div>
                </div>
            ) : error ? (
                <div className='p-5 flex justify-center'>
                    <div className='text-red-500'>Error: {error}</div>
                </div>
            ) : interviewList.length === 0 ? (
                <div className='p-5 flex flex-col gap-3 items-center'>
                    <Video className='h-10 w-10 text-primary' />
                    <h2>You don't have any interview created!</h2>
                    <Button>+ Create New Job</Button>
                </div>
            ) : (
                <div className='grid grid-cols-2 mt-5 xl:grid-cols-3 gap-5'>
                    {interviewList.map((interview, index) => (
                        <CallInterviewCard interview={interview} key={index} />
                    ))}
                </div>
            )}
        </div>
    );
}

export default LatestInterviewsList;