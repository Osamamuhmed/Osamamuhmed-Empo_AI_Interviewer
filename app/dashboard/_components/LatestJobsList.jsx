"use client"
import { useUser } from '@clerk/nextjs'
import React, { useEffect, useState } from 'react'
import PostedJobCard from './PostedJobCard'
import { Briefcase } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { jobService } from '@/utils/jobService'

function LatestJobsList() {
    const [jobsList, setJobsList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { user } = useUser();

    useEffect(() => {
        if (user) {
            loadJobs();
        }
    }, [user]);

    const loadJobs = async () => {
        try {
            setLoading(true);
            setError(null);
            const recruiterEmail = user?.primaryEmailAddress?.emailAddress || '';
            
            if (!recruiterEmail) {
                setJobsList([]);
                return;
            }

            // Fetch jobs from database for this recruiter
            const jobs = await jobService.getRecruiterJobs(recruiterEmail, {
                limit: 4,
                status: 'active'
            });

            setJobsList(jobs || []);
        } catch (err) {
            console.error("Error loading jobs:", err);
            setError(err.message);
            setJobsList([]);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className='p-5 flex flex-col gap-3 items-center'>
                <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-[#be3144]'></div>
                <p className='text-gray-600 text-sm'>Loading jobs...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className='p-5 flex flex-col gap-3 items-center'>
                <Briefcase className='h-10 w-10 text-red-500' />
                <h2 className='text-red-600 text-sm'>{error}</h2>
                <Button onClick={loadJobs} className='bg-[#be3144] text-white'>
                    Retry
                </Button>
            </div>
        );
    }

    if (jobsList.length === 0) {
        return (
            <div className='p-5 flex flex-col gap-3 items-center'>
                <Briefcase className='h-10 w-10 text-[#be3144]' />
                <h2 className='text-gray-600'>You haven't posted any jobs yet</h2>
                <Link href="/dashboard/post-job">
                    <Button className='bg-gradient-to-r from-[#be3144] to-[#f05941] text-white'>
                        + Post a Job
                    </Button>
                </Link>
            </div>
        );
    }

    return (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5'>
            {jobsList.map((job, index) => (
                <PostedJobCard job={job} key={job.id || index} />
            ))}
        </div>
    );
}

export default LatestJobsList
