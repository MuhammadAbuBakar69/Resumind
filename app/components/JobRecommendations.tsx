import { useState, useEffect } from 'react';
import { searchJobs, calculateMatchPercentage, type JobPosting } from '~/lib/jobApi';
import { getMockJobs } from '~/lib/mockJobs';

interface JobRecommendationsProps {
    jobTitle: string;
    location?: string;
    resumeSkills?: string[];
}

const JobRecommendations = ({ jobTitle, location, resumeSkills = [] }: JobRecommendationsProps) => {
    const [jobs, setJobs] = useState<JobPosting[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadJobs = async () => {
            setIsLoading(true);
            setError(null);

            try {
                const results = await searchJobs({
                    jobTitle,
                    location,
                    limit: 5,
                });

                // Calculate match percentage for each job
                const jobsWithMatch = results.map(job => ({
                    ...job,
                    matchPercentage: calculateMatchPercentage(resumeSkills, job.description, job.title),
                }));

                setJobs(jobsWithMatch);
            } catch (err) {
                console.error('Error loading job recommendations:', err);
                setError('Failed to load job recommendations');
            } finally {
                setIsLoading(false);
            }
        };

        if (jobTitle) {
            loadJobs();
        }
    }, [jobTitle, location, resumeSkills]);

    if (isLoading) {
        return (
            <div className="bg-white rounded-2xl shadow-md w-full p-6">
                <h2 className="text-2xl font-bold mb-6 text-gray-900">Similar Job Opportunities</h2>
                <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="bg-gray-200 h-32 rounded-lg animate-pulse"></div>
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 rounded-2xl shadow-md w-full p-6">
                <h2 className="text-2xl font-bold mb-4 text-gray-900">Similar Job Opportunities</h2>
                <p className="text-red-600">{error}</p>
                <p className="text-sm text-red-500 mt-2">
                    To enable job search, configure your API keys in the .env file: VITE_RAPIDAPI_KEY
                </p>
            </div>
        );
    }

    if (jobs.length === 0) {
        return (
            <div className="bg-white rounded-2xl shadow-md w-full p-6">
                <h2 className="text-2xl font-bold mb-4 text-gray-900">Similar Job Opportunities</h2>
                <p className="text-gray-600">No job opportunities found for "{jobTitle}"</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl shadow-md w-full p-6">
            <div className="flex flex-col gap-2 mb-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">Job Opportunities</h2>
                    <span className="text-sm text-gray-500">{jobs.length} positions found</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">Searching for:</span>
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                        🔍 {jobTitle}
                    </span>
                </div>
            </div>

            <div className="space-y-4">
                {jobs.map((job) => (
                    <div key={job.id} className="border border-gray-200 rounded-xl p-4 hover:shadow-lg transition-shadow duration-300">
                        {/* Match Percentage Badge */}
                        {job.matchPercentage !== undefined && (
                            <div className="flex items-start justify-between mb-3">
                                <div></div>
                                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${
                                    job.matchPercentage >= 80 ? 'bg-green-100 text-green-700' :
                                    job.matchPercentage >= 60 ? 'bg-yellow-100 text-yellow-700' :
                                    'bg-orange-100 text-orange-700'
                                }`}>
                                    ✓ {job.matchPercentage}% Match
                                </div>
                            </div>
                        )}

                        {/* Job Header */}
                        <div className="mb-3">
                            <h3 className="text-lg font-bold text-gray-900 mb-1">{job.title}</h3>
                            <p className="text-sm text-gray-600">{job.company}</p>
                        </div>

                        {/* Job Details */}
                        <div className="flex flex-wrap gap-4 mb-3 text-sm">
                            <div className="flex items-center gap-1 text-gray-600">
                                📍 {job.location}
                            </div>
                            
                            {job.type && (
                                <div className="flex items-center gap-1 text-gray-600">
                                    📋 {job.type}
                                </div>
                            )}

                            {job.salary && (
                                <div className="flex items-center gap-1 text-green-600 font-semibold">
                                    💰 ${job.salary.min.toLocaleString()} - ${job.salary.max.toLocaleString()}
                                </div>
                            )}
                        </div>

                        {/* Job Description Preview */}
                        <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                            {job.description}
                        </p>

                        {/* Apply Button - Opens External Job Link */}
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-gray-500 uppercase flex items-center gap-2">
                                {job.isMock ? (
                                    <span className="px-2 py-1 bg-gray-100 rounded text-gray-500">Demo</span>
                                ) : (
                                    <span className="px-2 py-1 bg-blue-100 rounded text-blue-700 flex items-center gap-1">
                                        🔗 {job.source === 'indeed' ? 'Indeed' : job.source === 'linkedin' ? 'LinkedIn' : 'Glassdoor'}
                                    </span>
                                )}
                            </span>
                            <div className="flex gap-2">
                                {!job.isMock && job.jobUrl && (
                                    <a
                                        href={job.jobUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors duration-300"
                                    >
                                        🚀 Apply Now
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                        </svg>
                                    </a>
                                )}
                                {job.isMock && (
                                    <span className="text-sm text-gray-400 italic px-3 py-2">Demo job listing - Enable API for real jobs</span>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default JobRecommendations;
