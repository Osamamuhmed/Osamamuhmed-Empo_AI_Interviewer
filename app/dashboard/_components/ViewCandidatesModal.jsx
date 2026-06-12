'use client'

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Users, Mail, Star, CheckCircle, AlertCircle, FileText, ChevronDown, ChevronUp, SkipForward, MessageSquare } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { interviewService } from '@/utils/interviewService';

export function ViewCandidatesModal({ jobId, jobPosition, isOpen, onOpenChange }) {
  const [candidates, setCandidate] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expandedCandidate, setExpandedCandidate] = useState(null);

  useEffect(() => {
    if (isOpen && jobId) {
      fetchCandidates();
      setExpandedCandidate(null);
    }
  }, [isOpen, jobId]);

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all feedback from database
      const allFeedback = await interviewService.getAllFeedback({ status: 'all' });

      // Filter feedback for this job
      const matchedFeedback = allFeedback.filter(f => String(f.job_id) === String(jobId));

      const formattedCandidates = matchedFeedback.map(item => {
        let score = 'N/A';
        let assessment = 'Pending';
        let recommended = false;
        let feedbackObj = null;

        try {
          if (item.feedback) {
            feedbackObj = typeof item.feedback === 'string'
              ? JSON.parse(item.feedback)
              : item.feedback;

            score = feedbackObj.overallScore || feedbackObj.score || feedbackObj.rating || 'N/A';
            assessment = feedbackObj.overallAssessment || feedbackObj.assessment || 'Pending';
            recommended = feedbackObj.recommended || item.recommended || false;
          }
        } catch (e) {
          console.error('Error parsing feedback:', e);
        }

        return {
          id: item.id,
          userName: item.userName,
          userEmail: item.userEmail,
          score,
          assessment,
          recommended,
          feedbackObj,
          createdAt: item.createdAt
        };
      });

      setCandidate(formattedCandidates);
    } catch (err) {
      console.error('Error fetching candidates:', err);
      setError(err.message || 'Failed to load candidates');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (typeof score === 'string' && score === 'N/A') return 'text-gray-600';
    const numScore = typeof score === 'number' ? score : parseInt(score);
    if (numScore >= 80) return 'text-green-600';
    if (numScore >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score) => {
    if (typeof score === 'string' && score === 'N/A') return 'bg-gray-50';
    const numScore = typeof score === 'number' ? score : parseInt(score);
    if (numScore >= 80) return 'bg-green-50';
    if (numScore >= 60) return 'bg-yellow-50';
    return 'bg-red-50';
  };

  const getRatingColor = (rating) => {
    const num = parseInt(rating);
    if (isNaN(num) || num === 0) return 'text-gray-400';
    if (num >= 8) return 'text-green-600';
    if (num >= 5) return 'text-yellow-600';
    return 'text-red-600';
  };

  const toggleExpand = (candidateId) => {
    setExpandedCandidate(prev => prev === candidateId ? null : candidateId);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#be3144]" />
            Interview Candidates for {jobPosition}
          </DialogTitle>
          <DialogDescription>
            {candidates.length} candidate{candidates.length !== 1 ? 's' : ''} participated in this interview
          </DialogDescription>
        </DialogHeader>

        {loading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-[#be3144] mr-2" />
            <span className="text-gray-600">Loading candidates...</span>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-red-700">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          </div>
        )}

        {!loading && !error && candidates.length === 0 && (
          <div className="text-center py-8">
            <Users className="h-12 w-12 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-600">No candidates have completed the interview yet</p>
          </div>
        )}

        {!loading && !error && candidates.length > 0 && (
          <div className="space-y-3 max-h-[65vh] overflow-y-auto pr-1">
            {candidates.map((candidate) => {
              const isExpanded = expandedCandidate === candidate.id;
              const fb = candidate.feedbackObj;

              return (
                <Card key={candidate.id} className="border border-[#E4D3D5] hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    {/* Candidate Header */}
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-900 truncate">
                          {candidate.userName}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Mail className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-600 truncate">
                            {candidate.userEmail}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className={`${getScoreBgColor(candidate.score)} rounded-lg p-3 text-center`}>
                          <div className="flex items-center gap-1 justify-center mb-1">
                            <Star className={`h-4 w-4 ${getScoreColor(candidate.score)}`} />
                          </div>
                          <div className={`text-2xl font-bold ${getScoreColor(candidate.score)}`}>
                            {candidate.score}
                          </div>
                          <div className="text-xs text-gray-600">Score</div>
                        </div>

                        {candidate.recommended ? (
                          <div className="flex flex-col items-center gap-1">
                            <CheckCircle className="h-6 w-6 text-green-600" />
                            <span className="text-xs font-medium text-green-600">Recommended</span>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-1">
                            <AlertCircle className="h-6 w-6 text-gray-400" />
                            <span className="text-xs font-medium text-gray-600">Not Recommended</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Assessment Summary */}
                    {candidate.assessment && candidate.assessment !== 'Pending' && (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <p className="text-sm text-gray-600">
                          <span className="font-medium text-gray-700">Assessment:</span> {candidate.assessment}
                        </p>
                      </div>
                    )}

                    {/* View Full Assessment Button */}
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full border-[#be3144] text-[#be3144] hover:bg-[#fbeaec] font-semibold"
                        onClick={() => toggleExpand(candidate.id)}
                      >
                        <FileText className="h-4 w-4 mr-2" />
                        {isExpanded ? 'Hide' : 'View'} Full Assessment
                        {isExpanded ? <ChevronUp className="h-4 w-4 ml-2" /> : <ChevronDown className="h-4 w-4 ml-2" />}
                      </Button>
                    </div>

                    {/* Expanded Full Assessment */}
                    {isExpanded && fb && (
                      <div className="mt-4 space-y-4 animate-in slide-in-from-top-2 duration-200">
                        {/* Stats Bar */}
                        <div className="grid grid-cols-3 gap-3">
                          <div className="bg-blue-50 rounded-lg p-3 text-center">
                            <div className="text-lg font-bold text-blue-700">{fb.totalQuestions || '—'}</div>
                            <div className="text-xs text-blue-600">Total Questions</div>
                          </div>
                          <div className="bg-green-50 rounded-lg p-3 text-center">
                            <div className="text-lg font-bold text-green-700">{fb.answeredCount || 0}</div>
                            <div className="text-xs text-green-600">Answered</div>
                          </div>
                          <div className="bg-yellow-50 rounded-lg p-3 text-center">
                            <div className="text-lg font-bold text-yellow-700">{fb.skippedCount || 0}</div>
                            <div className="text-xs text-yellow-600">Skipped</div>
                          </div>
                        </div>

                        {/* Question-by-Question Details */}
                        {fb.questionDetails && fb.questionDetails.length > 0 ? (
                          <div className="space-y-3">
                            <h5 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
                              <MessageSquare className="h-4 w-4 text-[#be3144]" />
                              Question-by-Question Breakdown
                            </h5>
                            {fb.questionDetails.map((q, idx) => (
                              <div key={idx} className={`rounded-lg border p-3 ${q.isSkipped ? 'bg-yellow-50 border-yellow-200' : 'bg-white border-gray-200'}`}>
                                <div className="flex items-start justify-between gap-2 mb-2">
                                  <p className="text-sm font-medium text-gray-800 flex-1">
                                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#be3144] text-white text-xs font-bold mr-2">{idx + 1}</span>
                                    {q.question}
                                  </p>
                                  {q.isSkipped ? (
                                    <Badge variant="secondary" className="bg-yellow-100 text-yellow-700 border-yellow-200 shrink-0">
                                      <SkipForward className="h-3 w-3 mr-1" /> Skipped
                                    </Badge>
                                  ) : q.rating && parseInt(q.rating) > 0 ? (
                                    <Badge variant="secondary" className={`${getScoreBgColor(parseInt(q.rating) * 10)} ${getRatingColor(q.rating)} border shrink-0`}>
                                      <Star className="h-3 w-3 mr-1" /> {q.rating}/10
                                    </Badge>
                                  ) : null}
                                </div>

                                {!q.isSkipped && q.answer && q.answer !== 'SKIPPED' && q.answer !== 'AUTO_SKIPPED' && q.answer !== 'TIMEOUT' && (
                                  <div className="mt-2 bg-gray-50 rounded p-2">
                                    <p className="text-xs font-medium text-gray-500 mb-1">Candidate&apos;s Answer:</p>
                                    <p className="text-sm text-gray-700 line-clamp-4">{q.answer}</p>
                                  </div>
                                )}

                                {q.feedback && q.feedback !== 'Question skipped by candidate' && q.feedback !== 'Question auto-skipped when navigating to last question' && q.feedback !== 'Question timed out - no answer provided' && (
                                  <div className="mt-2 bg-blue-50 rounded p-2">
                                    <p className="text-xs font-medium text-blue-600 mb-1">AI Feedback:</p>
                                    <p className="text-sm text-blue-800">{q.feedback}</p>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-4 text-gray-500 text-sm">
                            No detailed question breakdown available for this candidate.
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-end gap-2 mt-6 pt-4 border-t">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="border-gray-300"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
