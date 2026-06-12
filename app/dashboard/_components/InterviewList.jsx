"use client"
import { useUser } from '@clerk/nextjs'
import React, { useEffect, useState } from 'react'
import InterviewItemCard from './InterviewItemCard';
import { mockInterviewService } from '@/utils/mockInterviewService';

function InterviewList() {

    const { user } = useUser();
    const [interviewList, setInterviewList] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            GetInterviewList();
        }
    }, [user])

    const GetInterviewList = async () => {
        try {
            setLoading(true);
            const recruiterEmail = user?.primaryEmailAddress?.emailAddress || '';
            const mockInterviews = await mockInterviewService.getRecruiterMockInterviews(recruiterEmail, { status: 'active' });

            // Sort newest first
            const sorted = mockInterviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setInterviewList(sorted);
        } catch (error) {
            console.error("Error fetching mock interviews:", error);
            setInterviewList([]);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <h2 className='font-medium text-xl'>Previous Interview</h2>

            {loading ? (
                <div className='text-gray-500 my-3'>Loading interviews...</div>
            ) : interviewList && interviewList.length > 0 ? (
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 my-3'>
                    {interviewList.map((interview, index) => (
                        <InterviewItemCard
                            interview={interview}
                            key={index} />
                    ))}
                </div>
            ) : (
                <div className='text-gray-500 my-3'>No interviews found</div>
            )}
        </div>
    )
}

export default InterviewList