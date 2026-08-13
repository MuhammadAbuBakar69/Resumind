import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import { usePuterStore } from '~/lib/puter';
import type { JobPosting } from '~/lib/jobApi';

export const meta = () => ([
    { title: 'Resumind | Job Details' },
    { name: 'description', content: 'Detailed job information and application' },
]);

const JobDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState<JobPosting | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [applicationStatus, setApplicationStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        coverLetter: '',
    });

    // Mock job data (in production, this would come from your API)
    const mockJobs: Record<string, JobPosting> = {
        'senior-software-engineer-google': {
            id: 'senior-software-engineer-google',
            title: 'Senior Software Engineer',
            company: 'Google',
            location: 'Mountain View, CA',
            salary: { min: 180000, max: 250000, currency: 'USD' },
            description: 'We are looking for a Senior Software Engineer to join our team and help build the next generation of products.',
            jobUrl: 'https://google.com/careers',
            type: 'Full-time',
            postedDate: '2024-11-20',
            source: 'indeed' as const,
            matchPercentage: 85,
        },
        'full-stack-developer-amazon': {
            id: 'full-stack-developer-amazon',
            title: 'Full Stack Developer',
            company: 'Amazon',
            location: 'Seattle, WA',
            salary: { min: 150000, max: 220000, currency: 'USD' },
            description: 'Amazon is seeking a Full Stack Developer to work on our cloud infrastructure and customer-facing applications.',
            jobUrl: 'https://amazon.com/careers',
            type: 'Full-time',
            postedDate: '2024-11-18',
            source: 'indeed' as const,
            matchPercentage: 78,
        },
    };

    useEffect(() => {
        // Simulate loading job data
        setIsLoading(true);
        setTimeout(() => {
            const jobData = mockJobs[id || ''] || {
                id: id || 'unknown',
                title: 'Job Position',
                company: 'Company Name',
                location: 'Location',
                salary: { min: 100000, max: 150000, currency: 'USD' },
                description: 'This is a detailed job description.',
                jobUrl: '#',
                type: 'Full-time',
                postedDate: new Date().toISOString().split('T')[0],
                source: 'indeed' as const,
                matchPercentage: 75,
            };
            setJob(jobData);
            setIsLoading(false);
        }, 500);
    }, [id]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setApplicationStatus('submitting');
        
        // Simulate API call
        setTimeout(() => {
            setApplicationStatus('success');
            setTimeout(() => {
                navigate('/');
            }, 2000);
        }, 1000);
    };

    if (isLoading) {
        return (
            <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
                <div className="max-w-4xl mx-auto px-4">
                    <div className="bg-white rounded-2xl shadow-lg p-8">
                        <div className="animate-pulse space-y-4">
                            <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                            <div className="space-y-3 mt-6">
                                <div className="h-4 bg-gray-200 rounded"></div>
                                <div className="h-4 bg-gray-200 rounded"></div>
                                <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        );
    }

    if (!job) {
        return (
            <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
                <div className="max-w-4xl mx-auto px-4">
                    <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
                        <h1 className="text-2xl font-bold text-gray-900 mb-4">Job Not Found</h1>
                        <p className="text-gray-600 mb-6">The job you're looking for doesn't exist or has been removed.</p>
                        <Link 
                            to="/" 
                            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
                        >
                            ← Back to Home
                        </Link>
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
            <div className="max-w-4xl mx-auto px-4">
                {/* Back Button */}
                <div className="mb-6">
                    <button 
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-semibold transition-colors"
                    >
                        ← Back
                    </button>
                </div>

                {/* Job Header Card */}
                <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
                    {/* Match Badge */}
                    <div className="flex items-start justify-between mb-4">
                        <div></div>
                        {job.matchPercentage && (
                            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-semibold text-sm ${
                                job.matchPercentage >= 80 ? 'bg-green-100 text-green-700' :
                                job.matchPercentage >= 60 ? 'bg-yellow-100 text-yellow-700' :
                                'bg-orange-100 text-orange-700'
                            }`}>
                                ✓ {job.matchPercentage}% Match
                            </div>
                        )}
                    </div>

                    {/* Job Title and Company */}
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">{job.title}</h1>
                    <p className="text-xl text-gray-600 mb-6">{job.company}</p>

                    {/* Key Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                        <div className="bg-blue-50 rounded-lg p-4">
                            <p className="text-gray-600 text-sm mb-1">📍 Location</p>
                            <p className="text-lg font-semibold text-gray-900">{job.location}</p>
                        </div>
                        <div className="bg-green-50 rounded-lg p-4">
                            <p className="text-gray-600 text-sm mb-1">💰 Salary</p>
                            {job.salary ? (
                                <p className="text-lg font-semibold text-gray-900">
                                    ${job.salary.min.toLocaleString()} - ${job.salary.max.toLocaleString()}
                                </p>
                            ) : (
                                <p className="text-lg font-semibold text-gray-900">Competitive</p>
                            )}
                        </div>
                        <div className="bg-purple-50 rounded-lg p-4">
                            <p className="text-gray-600 text-sm mb-1">📋 Type</p>
                            <p className="text-lg font-semibold text-gray-900">{job.type || 'Full-time'}</p>
                        </div>
                        <div className="bg-indigo-50 rounded-lg p-4">
                            <p className="text-gray-600 text-sm mb-1">📅 Posted</p>
                            <p className="text-lg font-semibold text-gray-900">{job.postedDate || 'Recently'}</p>
                        </div>
                    </div>

                    {/* Source Badge */}
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <span className="inline-block px-3 py-1 bg-gray-100 rounded-full font-medium">
                            Source: {job.source}
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Job Details Section */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Description */}
                        <div className="bg-white rounded-2xl shadow-lg p-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">Job Description</h2>
                            <p className="text-gray-700 leading-relaxed mb-4">
                                {job.description || 'No description available for this position.'}
                            </p>
                            
                            {/* Detailed responsibilities (mock data) */}
                            <div className="mt-6">
                                <h3 className="text-xl font-semibold text-gray-900 mb-3">Responsibilities</h3>
                                <ul className="space-y-2 text-gray-700">
                                    <li className="flex items-start gap-3">
                                        <span className="text-blue-600 font-bold mt-1">•</span>
                                        <span>Design and develop scalable software solutions</span>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <span className="text-blue-600 font-bold mt-1">•</span>
                                        <span>Collaborate with cross-functional teams</span>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <span className="text-blue-600 font-bold mt-1">•</span>
                                        <span>Write clean, maintainable code</span>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <span className="text-blue-600 font-bold mt-1">•</span>
                                        <span>Participate in code reviews and technical discussions</span>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        {/* Requirements */}
                        <div className="bg-white rounded-2xl shadow-lg p-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">Required Skills</h2>
                            <div className="grid grid-cols-2 gap-3">
                                {['JavaScript', 'React', 'TypeScript', 'Node.js', 'REST APIs', 'Git', 'Problem Solving', 'Team Work'].map((skill) => (
                                    <div key={skill} className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
                                        <span className="text-blue-600 font-bold">✓</span>
                                        <span className="text-gray-700">{skill}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Benefits */}
                        <div className="bg-white rounded-2xl shadow-lg p-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">Benefits</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {[
                                    { icon: '🏥', title: 'Health Insurance', desc: 'Comprehensive medical coverage' },
                                    { icon: '🎓', title: 'Professional Development', desc: 'Training and courses' },
                                    { icon: '💼', title: '401(k)', desc: 'Retirement planning' },
                                    { icon: '🏖️', title: 'Flexible Time Off', desc: 'Unlimited PTO' },
                                ].map((benefit, idx) => (
                                    <div key={idx} className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-200">
                                        <p className="text-2xl mb-2">{benefit.icon}</p>
                                        <h4 className="font-semibold text-gray-900">{benefit.title}</h4>
                                        <p className="text-sm text-gray-600">{benefit.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Application Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">Apply Now</h2>

                            {applicationStatus === 'success' ? (
                                <div className="text-center py-8">
                                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <span className="text-3xl">✓</span>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-2">Application Sent!</h3>
                                    <p className="text-gray-600 text-sm mb-4">
                                        Your application has been submitted successfully. Check your email for confirmation.
                                    </p>
                                    <p className="text-xs text-gray-500">Redirecting to home...</p>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Full Name
                                        </label>
                                        <input
                                            type="text"
                                            name="fullName"
                                            value={formData.fullName}
                                            onChange={handleChange}
                                            placeholder="John Doe"
                                            required
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Email Address
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            placeholder="john@example.com"
                                            required
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Phone Number
                                        </label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            placeholder="+1 (555) 123-4567"
                                            required
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Cover Letter
                                        </label>
                                        <textarea
                                            name="coverLetter"
                                            value={formData.coverLetter}
                                            onChange={handleChange}
                                            placeholder="Tell us why you're interested..."
                                            rows={4}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                        ></textarea>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={applicationStatus === 'submitting'}
                                        className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold rounded-lg transition-colors"
                                    >
                                        {applicationStatus === 'submitting' ? 'Submitting...' : 'Submit Application'}
                                    </button>
                                </form>
                            )}

                            {/* Quick Stats */}
                            <div className="mt-8 pt-6 border-t border-gray-200">
                                <h3 className="font-semibold text-gray-900 mb-4">Quick Stats</h3>
                                <div className="space-y-3 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Match Score</span>
                                        <span className="font-semibold text-blue-600">{job.matchPercentage || 75}%</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Applicants</span>
                                        <span className="font-semibold text-gray-900">120+</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Posted</span>
                                        <span className="font-semibold text-gray-900">2 days ago</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Resume Match Section */}
                <div className="bg-white rounded-2xl shadow-lg p-8 mt-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Resume Match Analysis</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-200">
                            <h3 className="font-semibold text-gray-900 mb-2">✓ Matching Skills</h3>
                            <p className="text-sm text-gray-600">Your resume shows strong alignment with required technical skills. You have 7 out of 8 required skills.</p>
                        </div>
                        <div className="p-6 bg-gradient-to-br from-yellow-50 to-amber-50 rounded-lg border border-yellow-200">
                            <h3 className="font-semibold text-gray-900 mb-2">⚠ Experience Gap</h3>
                            <p className="text-sm text-gray-600">Position requires 5+ years experience, you have 4 years. Consider highlighting your achievements.</p>
                        </div>
                        <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
                            <h3 className="font-semibold text-gray-900 mb-2">💡 Recommendation</h3>
                            <p className="text-sm text-gray-600">Your profile is well-matched for this role. Customizing your cover letter could increase chances.</p>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
};

export default JobDetailsPage;
