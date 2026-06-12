import { Button } from '@/components/ui/button'
import { ArrowRight, Briefcase, MapPin, Calendar, Users, GraduationCap, DollarSign, Trash2 } from 'lucide-react'
import moment from 'moment'
import Link from 'next/link'
import React, { useState } from 'react'

function PostedJobCard({ job, viewDetail = false, onDelete, isDeleted = false, onRestore }) {
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const location = [job?.city, job?.country].filter(Boolean).join(', ')
    const salary = job?.minSalary || job?.maxSalary
        ? `${job.minSalary || '?'} - ${job.maxSalary || '?'} ${job.currency || 'EGP'}/${job.period || 'Per Month'}`
        : null

    const letter = (job?.jobPosition || job?.jobTitle || 'J').charAt(0).toUpperCase();
    const bgIds = ["bg-blue-50 text-blue-600", "bg-purple-50 text-purple-600", "bg-orange-50 text-orange-600", "bg-green-50 text-green-600"];
    const colorIndex = ((job?.jobPosition || job?.jobTitle || '').length) % bgIds.length;
    const colorClass = bgIds[colorIndex];

    // Build tags from categories
    const tags = [];
    if (job?.jobCategories && job.jobCategories.length > 0) {
        tags.push(...job.jobCategories.slice(0, 2));
    }
    if (job?.careerLevel) tags.push(job.careerLevel);

    return (
        <div className={`bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col h-full relative group ${isDeleted ? 'opacity-60' : ''}`}>
            {/* Header: Icon + Date */}
            <div className="flex justify-between items-start mb-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-2xl ${colorClass}`}>
                    {letter}
                </div>
                <div className='flex flex-col items-end gap-1'>
                    <span className='text-xs font-medium text-gray-400'>
                        {moment(job?.createdAt).format('DD MMM YYYY')}
                    </span>
                    <span className='text-xs font-semibold text-[#be3144] bg-[#fbeaec] px-2 py-0.5 rounded-full flex items-center gap-1'>
                        <Briefcase className='h-3 w-3' />
                        Posted Job
                    </span>
                </div>
            </div>

            {/* Title */}
            <h3 className="font-bold text-[#1a1a1a] text-xl mb-2 line-clamp-1" title={job?.jobPosition || job?.jobTitle}>
                {job?.jobPosition || job?.jobTitle || 'Job Position'}
            </h3>

            {/* Location */}
            <div className="text-sm text-gray-500 mb-4 flex items-center font-medium">
                {location && (
                    <>
                        <MapPin className='h-3.5 w-3.5 text-[#be3144] mr-1' />
                        <span>{location}</span>
                    </>
                )}
                {!location && <span>Remote</span>}
            </div>

            {/* Tags */}
            {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                    {tags.map((tag, i) => (
                        <span key={i} className="bg-[#fbeaec] text-[#be3144] text-xs font-semibold px-3 py-1.5 rounded-full">
                            {tag}
                        </span>
                    ))}
                </div>
            )}

            {/* Salary + Vacancies */}
            <div className="mt-auto">
                {salary && !job?.hideSalary && (
                    <div className="flex items-center mb-4">
                        <DollarSign className='h-4 w-4 text-[#be3144] mr-1' />
                        <span className="text-sm font-bold text-[#1a1a1a]">{salary}</span>
                    </div>
                )}

                {/* Delete Confirmation Modal */}
                {showDeleteConfirm && !isDeleted && (
                    <div className='fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4'>
                        <div className='bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full'>
                            <h3 className='text-lg font-bold text-gray-900 mb-2'>Delete Job?</h3>
                            <p className='text-gray-600 mb-6'>Are you sure you want to delete this job posting? You can restore it later from All Jobs.</p>
                            <div className='flex gap-3'>
                                <Button
                                    variant='outline'
                                    className='flex-1 border-gray-300 text-gray-700 hover:bg-gray-50'
                                    onClick={() => setShowDeleteConfirm(false)}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    className='flex-1 bg-red-600 hover:bg-red-700 text-white'
                                    onClick={() => {
                                        onDelete(job.id);
                                        setShowDeleteConfirm(false);
                                    }}
                                >
                                    Delete
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Actions */}
                {viewDetail ? (
                    <div className='flex flex-col gap-2 w-full'>
                        {!isDeleted && (
                            <>
                                <div className='flex gap-2'>
                                    <Link href={`/dashboard/post-job`} className='flex-1'>
                                        <Button
                                            className='w-full bg-[#1a1a1a] text-white text-sm font-semibold rounded-xl hover:bg-black transition-all hover:shadow-lg active:scale-95 h-auto py-2.5'
                                        >
                                            View Details
                                        </Button>
                                    </Link>
                                    <Button
                                        asChild
                                        variant='outline'
                                        className='border-[#be3144] text-[#be3144] hover:bg-[#fbeaec] rounded-xl text-sm font-semibold h-auto py-2.5'
                                    >
                                        <Link href={`/dashboard/candidates/${job.id}`}>
                                            <Users className='h-4 w-4 mr-1' />
                                            Candidates
                                        </Link>
                                    </Button>
                                </div>
                                {onDelete && (
                                    <Button
                                        variant='ghost'
                                        className='text-red-500 hover:bg-red-50 rounded-xl text-xs font-medium h-auto py-1.5'
                                        onClick={() => setShowDeleteConfirm(true)}
                                    >
                                        <Trash2 className='h-3.5 w-3.5 mr-1' />
                                        Delete
                                    </Button>
                                )}
                            </>
                        )}
                        {isDeleted && onRestore && (
                            <Button
                                variant='outline'
                                className='w-full border-green-300 text-green-600 hover:bg-green-50 rounded-xl text-sm font-semibold h-auto py-2.5'
                                onClick={() => onRestore(job.id)}
                            >
                                Restore Job
                            </Button>
                        )}
                    </div>
                ) : (
                    <Link href={`/dashboard/post-job`} className='w-full block'>
                        <Button
                            className='w-full bg-[#1a1a1a] text-white text-sm font-semibold rounded-xl hover:bg-black transition-all hover:shadow-lg active:scale-95 h-auto py-2.5'
                        >
                            <Briefcase className='h-4 w-4 mr-2' />
                            View Job
                        </Button>
                    </Link>
                )}
            </div>
        </div>
    )
}

export default PostedJobCard
