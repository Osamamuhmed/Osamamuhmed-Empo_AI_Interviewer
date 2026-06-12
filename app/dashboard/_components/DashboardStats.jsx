'use client'

import React, { useState, useEffect, useCallback } from 'react';
import { useUser } from '@clerk/nextjs';
import { Users, Briefcase, MessageCircle, ActivitySquare } from 'lucide-react';
import CountUp from 'react-countup';
import { jobService } from '@/utils/jobService';
import { interviewService } from '@/utils/interviewService';

const DashboardStats = () => {
  const { user } = useUser();
  const [counts, setCounts] = useState({
    totalInterviews: 0,
    candidates: 0,
    feedbacks: 0,
    activeJobs: 0,
  });
  const [loading, setLoading] = useState(false);

  const computeStats = useCallback(async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const recruiterEmail = user?.primaryEmailAddress?.emailAddress || '';

      // Fetch jobs for this recruiter
      const jobs = await jobService.getRecruiterJobs(recruiterEmail, { status: 'active' });

      // Fetch interviews for this recruiter
      const interviews = await interviewService.getRecruiterCallInterviews(recruiterEmail, { status: 'active' });

      // Fetch all feedback for this recruiter's interviews
      const allFeedback = await interviewService.getAllFeedback({ 
        recruiterEmail,
        status: 'active'
      });

      // Count unique candidates from feedback
      const uniqueCandidates = new Set(
        allFeedback.map((f) => f.userEmail).filter(Boolean)
      );

      setCounts({
        totalInterviews: interviews.length,
        candidates: uniqueCandidates.size,
        feedbacks: allFeedback.length,
        activeJobs: jobs.length,
      });
    } catch (error) {
      console.error("Error computing stats:", error);
      // Fallback to zero values on error
      setCounts({
        totalInterviews: 0,
        candidates: 0,
        feedbacks: 0,
        activeJobs: 0,
      });
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    computeStats();
  }, [computeStats]);

  const stats = [
    {
      label: 'Total Interviews',
      value: counts.totalInterviews,
      icon: <Briefcase className="h-7 w-7 text-white" />,
      bg: 'bg-gradient-to-br from-[#be3144] to-[#f05941] shadow-lg',
    },
    {
      label: 'Candidates',
      value: counts.candidates,
      icon: <Users className="h-7 w-7 text-white" />,
      bg: 'bg-gradient-to-br from-[#f05941] to-[#be3144] shadow-lg',
    },
    {
      label: 'Feedbacks',
      value: counts.feedbacks,
      icon: <MessageCircle className="h-7 w-7 text-white" />,
      bg: 'bg-gradient-to-br from-[#be3144] to-[#f05941] shadow-lg',
    },
    {
      label: 'Active Jobs',
      value: counts.activeJobs,
      icon: <ActivitySquare className="h-7 w-7 text-white" />,
      bg: 'bg-gradient-to-br from-[#f05941] to-[#be3144] shadow-lg',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-2">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={`relative rounded-2xl p-6 flex flex-col items-start group transition-all duration-300 cursor-pointer ${stat.bg} hover:scale-[1.03] hover:shadow-2xl`}
        >
          <div className="absolute top-4 right-4 rounded-full p-2 bg-white/20 shadow-md backdrop-blur-sm transition-all duration-300 group-hover:scale-110">{stat.icon}</div>
          <span className="text-xs text-white/80 font-semibold mb-1 tracking-wide drop-shadow">{stat.label}</span>
          <span className="text-4xl font-extrabold text-white drop-shadow-lg">
            <CountUp end={stat.value} duration={1.2} separator="," />
          </span>
        </div>
      ))}
    </div>
  );
};

export default DashboardStats;
