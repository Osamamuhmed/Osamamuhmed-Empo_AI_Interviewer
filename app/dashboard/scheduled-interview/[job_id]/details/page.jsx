"use client"
import { useUser } from '@clerk/nextjs';
import { useParams } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import InterviewDetailContainer from './_components/InterviewDetailContainer';
import CandidateList from './_components/CandidateList';
import { interviewService } from '@/utils/interviewService';

function InterviewDetail() {
  const { job_id } = useParams();
  const { user } = useUser();
  const [interviewDetail, setInterviewDetail] = useState(null);
  const [activeTab, setActiveTab] = useState('job'); // 'job', 'questions', 'candidates'

  useEffect(() => {
    if (user && job_id) {
      GetInterviewDetail();
    }
  }, [user, job_id])

  const GetInterviewDetail = async () => {
    try {
      const recruiterEmail = user.primaryEmailAddress.emailAddress;
      const interview = await interviewService.getCallInterviewByJobId(job_id);

      if (!interview || interview.recruiterEmail !== recruiterEmail) {
        console.log("No interview found for job_id:", job_id);
        setInterviewDetail(null);
        return;
      }

      const interviewFeedback = await interviewService.getFeedbackByInterviewId(job_id);
      setInterviewDetail({
        ...interview,
        feedback: interviewFeedback,
        candidateCount: interviewFeedback.length
      });
    } catch (error) {
      console.error("Error loading interview detail:", error);
      setInterviewDetail(null);
    }
  }

  // Tab content rendering
  let tabContent = null;
  if (activeTab === 'job') {
    tabContent = (
      <InterviewDetailContainer interviewDetail={interviewDetail} showJob showQuestions={false} />
    );
  } else if (activeTab === 'questions') {
    tabContent = (
      <InterviewDetailContainer interviewDetail={interviewDetail} showJob={false} showQuestions />
    );
  } else if (activeTab === 'candidates') {
    tabContent = (
      <CandidateList candidateList={interviewDetail?.feedback || []} />
    );
  }

  return (
    <div className='mt-5'>
      <h2 className='text-3xl md:text-4xl font-extrabold text-[#be3144] mb-8 tracking-tight drop-shadow-sm'>Job Details</h2>
      {/* Top Bar Tabs */}
      <div className="flex gap-2 md:gap-6 mb-6 border-b border-gray-200">
        <button
          className={`py-2 px-4 font-semibold transition-colors border-b-2 ${activeTab === 'job' ? 'border-[#be3144] text-[#be3144] bg-[#f1e9ea]' : 'border-transparent text-gray-700 hover:text-[#be3144]'}`}
          onClick={() => setActiveTab('job')}
        >
          Job Details
        </button>
        <button
          className={`py-2 px-4 font-semibold transition-colors border-b-2 ${activeTab === 'questions' ? 'border-[#be3144] text-[#be3144] bg-[#f1e9ea]' : 'border-transparent text-gray-700 hover:text-[#be3144]'}`}
          onClick={() => setActiveTab('questions')}
        >
          Interview Questions
        </button>
        <button
          className={`py-2 px-4 font-semibold transition-colors border-b-2 ${activeTab === 'candidates' ? 'border-[#be3144] text-[#be3144] bg-[#f1e9ea]' : 'border-transparent text-gray-700 hover:text-[#be3144]'}`}
          onClick={() => setActiveTab('candidates')}
        >
          Candidates
        </button>
      </div>
      {/* Tab Content */}
      {tabContent}
    </div>
  )
}

export default InterviewDetail