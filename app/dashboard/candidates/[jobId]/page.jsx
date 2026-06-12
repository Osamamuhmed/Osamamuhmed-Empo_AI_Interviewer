"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle,
  Loader2,
  Mail,
  MessageSquare,
  SkipForward,
  Star,
  Users,
} from "lucide-react";
import { jobService } from "@/utils/jobService";
import { interviewService } from "@/utils/interviewService";

function getScoreColor(score) {
  if (typeof score === "string" && score === "N/A") return "text-gray-600";
  const numScore = typeof score === "number" ? score : parseInt(score, 10);
  if (numScore >= 80) return "text-green-600";
  if (numScore >= 60) return "text-yellow-600";
  return "text-red-600";
}

function getScoreBgColor(score) {
  if (typeof score === "string" && score === "N/A") return "bg-gray-50";
  const numScore = typeof score === "number" ? score : parseInt(score, 10);
  if (numScore >= 80) return "bg-green-50";
  if (numScore >= 60) return "bg-yellow-50";
  return "bg-red-50";
}

function getRatingColor(rating) {
  const num = parseInt(rating, 10);
  if (Number.isNaN(num) || num === 0) return "text-gray-400";
  if (num >= 8) return "text-green-600";
  if (num >= 5) return "text-yellow-600";
  return "text-red-600";
}

export default function CandidatesPage() {
  const params = useParams();
  const jobId = params?.jobId;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [job, setJob] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);

  useEffect(() => {
    const fetchPageData = async () => {
      try {
        setLoading(true);
        setError(null);

        if (!jobId) {
          setError("Invalid job id.");
          return;
        }

        // Fetch job from database
        const currentJob = await jobService.getJobById(jobId);
        setJob(currentJob || null);

        // Fetch all feedback from database
        const allFeedback = await interviewService.getAllFeedback({ status: 'all' });

        // Filter feedback for this job
        const formatted = allFeedback
          .filter((item) => String(item.job_id) === String(jobId) || String(item.id) === String(jobId))
          .map((item) => {
            let score = "N/A";
            let assessment = "Pending";
            let recommended = false;
            let feedbackObj = null;

            try {
              if (item.feedback) {
                feedbackObj =
                  typeof item.feedback === "string"
                    ? JSON.parse(item.feedback)
                    : item.feedback;

                score =
                  feedbackObj.overallScore ||
                  feedbackObj.score ||
                  feedbackObj.rating ||
                  "N/A";
                assessment =
                  feedbackObj.overallAssessment ||
                  feedbackObj.assessment ||
                  "Pending";
                recommended = feedbackObj.recommended || item.recommended || false;
              }
            } catch {
              // Ignore malformed feedback and keep fallback values.
            }

            return {
              id: item.id,
              userName: item.userName || "Unknown Candidate",
              userEmail: item.userEmail || "No email provided",
              score,
              assessment,
              recommended,
              feedbackObj,
              createdAt: item.createdAt,
            };
          })
          .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

        setCandidates(formatted);
        if (formatted.length > 0) {
          setSelectedCandidateId(formatted[0].id);
        }
      } catch (err) {
        setError(err?.message || "Failed to load candidates.");
      } finally {
        setLoading(false);
      }
    };

    if (jobId) {
      fetchPageData();
    }
  }, [jobId]);

  const selectedCandidate = useMemo(
    () => candidates.find((candidate) => candidate.id === selectedCandidateId) || null,
    [candidates, selectedCandidateId]
  );

  const candidateName = selectedCandidate?.userName || "Candidate";
  const feedback = selectedCandidate?.feedbackObj;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fbf9f9] to-[#f1e9ea]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="bg-white rounded-2xl border border-[#e4d3d5] shadow-sm p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Link href="/dashboard/scheduled-interview">
                <Button
                  variant="ghost"
                  className="pl-0 text-[#be3144] hover:text-[#f05941] hover:bg-transparent"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Jobs
                </Button>
              </Link>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#191011]">
                Candidates
              </h1>
              <p className="text-[#8e575f] mt-1">
                {job?.jobPosition || job?.jobTitle || "Job"} - {candidates.length}{" "}
                candidate{candidates.length === 1 ? "" : "s"}
              </p>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#fbeaec] text-[#be3144] font-semibold">
              <Users className="h-4 w-4" />
              {candidates.length} Total
            </div>
          </div>
        </div>

        {loading && (
          <div className="bg-white rounded-2xl border border-[#e4d3d5] shadow-sm p-8 flex items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-[#be3144] mr-2" />
            <span className="text-gray-600">Loading candidates...</span>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-2 text-red-700">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}

        {!loading && !error && candidates.length === 0 && (
          <Card className="border-[#e4d3d5]">
            <CardContent className="py-12 text-center">
              <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <h2 className="text-lg font-semibold text-[#191011]">
                No candidates yet
              </h2>
              <p className="text-gray-600 mt-1">
                Once candidates complete this interview, they will appear here.
              </p>
            </CardContent>
          </Card>
        )}

        {!loading && !error && candidates.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-1 space-y-3">
              {candidates.map((candidate) => {
                const isSelected = selectedCandidateId === candidate.id;
                return (
                  <button
                    key={candidate.id}
                    type="button"
                    onClick={() => setSelectedCandidateId(candidate.id)}
                    className={`w-full text-left rounded-2xl p-4 border transition-all ${
                      isSelected
                        ? "bg-white border-[#be3144] shadow-md"
                        : "bg-white/80 border-[#e4d3d5] hover:border-[#be3144] hover:shadow-sm"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-[#191011] truncate">
                          {candidate.userName}
                        </p>
                        <p className="text-sm text-gray-500 truncate flex items-center gap-1 mt-0.5">
                          <Mail className="h-3.5 w-3.5" />
                          {candidate.userEmail}
                        </p>
                      </div>
                      <div
                        className={`${getScoreBgColor(
                          candidate.score
                        )} px-2.5 py-1.5 rounded-lg`}
                      >
                        <div
                          className={`text-sm font-bold ${getScoreColor(
                            candidate.score
                          )}`}
                        >
                          {candidate.score}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-2">
              <Card className="border-[#e4d3d5] shadow-sm">
                <CardContent className="p-5 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-[#191011]">{candidateName}</h2>
                      <p className="text-sm text-gray-600 mt-1 flex items-center gap-1">
                        <Mail className="h-4 w-4" />
                        {selectedCandidate?.userEmail}
                      </p>
                      <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5" />
                        Submitted{" "}
                        {selectedCandidate?.createdAt
                          ? new Date(selectedCandidate.createdAt).toLocaleString()
                          : "N/A"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {selectedCandidate?.recommended ? (
                        <Badge className="bg-green-100 text-green-700 border-green-200">
                          <CheckCircle className="h-3.5 w-3.5 mr-1" />
                          Recommended
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-gray-100 text-gray-700">
                          <AlertCircle className="h-3.5 w-3.5 mr-1" />
                          Not Recommended
                        </Badge>
                      )}
                      <Badge
                        variant="secondary"
                        className={`${getScoreBgColor(
                          selectedCandidate?.score
                        )} ${getScoreColor(selectedCandidate?.score)}`}
                      >
                        <Star className="h-3.5 w-3.5 mr-1" />
                        {selectedCandidate?.score} Score
                      </Badge>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#e4d3d5] bg-[#fbf9f9] p-4">
                    <p className="text-sm font-semibold text-[#191011] mb-1">Assessment</p>
                    <p className="text-sm text-gray-700">
                      {selectedCandidate?.assessment || "Pending"}
                    </p>
                  </div>

                  {feedback && (
                    <>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="bg-blue-50 rounded-lg p-3 text-center">
                          <div className="text-lg font-bold text-blue-700">
                            {feedback.totalQuestions || "—"}
                          </div>
                          <div className="text-xs text-blue-600">Total Questions</div>
                        </div>
                        <div className="bg-green-50 rounded-lg p-3 text-center">
                          <div className="text-lg font-bold text-green-700">
                            {feedback.answeredCount || 0}
                          </div>
                          <div className="text-xs text-green-600">Answered</div>
                        </div>
                        <div className="bg-yellow-50 rounded-lg p-3 text-center">
                          <div className="text-lg font-bold text-yellow-700">
                            {feedback.skippedCount || 0}
                          </div>
                          <div className="text-xs text-yellow-600">Skipped</div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h3 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
                          <MessageSquare className="h-4 w-4 text-[#be3144]" />
                          Question-by-Question Breakdown
                        </h3>

                        {feedback.questionDetails?.length ? (
                          feedback.questionDetails.map((q, idx) => (
                            <div
                              key={`${selectedCandidateId}-question-${idx}`}
                              className={`rounded-lg border p-3 ${
                                q.isSkipped
                                  ? "bg-yellow-50 border-yellow-200"
                                  : "bg-white border-gray-200"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2 mb-2">
                                <p className="text-sm font-medium text-gray-800 flex-1">
                                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#be3144] text-white text-xs font-bold mr-2">
                                    {idx + 1}
                                  </span>
                                  {q.question}
                                </p>
                                {q.isSkipped ? (
                                  <Badge
                                    variant="secondary"
                                    className="bg-yellow-100 text-yellow-700 border-yellow-200 shrink-0"
                                  >
                                    <SkipForward className="h-3 w-3 mr-1" /> Skipped
                                  </Badge>
                                ) : q.rating && parseInt(q.rating, 10) > 0 ? (
                                  <Badge
                                    variant="secondary"
                                    className={`${getScoreBgColor(
                                      parseInt(q.rating, 10) * 10
                                    )} ${getRatingColor(q.rating)} border shrink-0`}
                                  >
                                    <Star className="h-3 w-3 mr-1" /> {q.rating}/10
                                  </Badge>
                                ) : null}
                              </div>

                              {!q.isSkipped &&
                                q.answer &&
                                q.answer !== "SKIPPED" &&
                                q.answer !== "AUTO_SKIPPED" &&
                                q.answer !== "TIMEOUT" && (
                                  <div className="mt-2 bg-gray-50 rounded p-2">
                                    <p className="text-xs font-medium text-gray-500 mb-1">
                                      Candidate&apos;s Answer:
                                    </p>
                                    <p className="text-sm text-gray-700">{q.answer}</p>
                                  </div>
                                )}

                              {q.feedback &&
                                q.feedback !== "Question skipped by candidate" &&
                                q.feedback !==
                                  "Question auto-skipped when navigating to last question" &&
                                q.feedback !==
                                  "Question timed out - no answer provided" && (
                                  <div className="mt-2 bg-blue-50 rounded p-2">
                                    <p className="text-xs font-medium text-blue-700 mb-1">
                                      AI Feedback:
                                    </p>
                                    <p className="text-sm text-blue-800">{q.feedback}</p>
                                  </div>
                                )}
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-4 text-gray-500 text-sm">
                            No detailed question breakdown available for this candidate.
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
