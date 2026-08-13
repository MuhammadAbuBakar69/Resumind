import type { HRReview } from "~/types";

const ProgressBar = ({ score }: { score: number }) => {
    const color = score > 70 ? 'bg-green-600' : score > 49 ? 'bg-yellow-600' : 'bg-red-600';
    
    return (
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div 
                className={`h-full ${color} transition-all duration-1000 ease-out`}
                style={{ width: `${Math.max(score, 3)}%` }}
            />
        </div>
    );
};

const HRReviewResult = ({ review }: { review: HRReview }) => {
    // Check if this is a fallback/demo review (score of 0 or contains warning text)
    const isFallbackReview = review.roleFitScore === 0 || 
        review.overallSuitability.includes('AI analysis failed') ||
        review.overallSuitability.includes('demo feedback');
    
    return (
        <div className="bg-white rounded-2xl shadow-md w-full p-6 animate-in fade-in duration-1000">
            <h2 className="text-3xl font-bold mb-6 text-black">AI Resume Review</h2>
            
            {/* Warning banner for fallback data */}
            {isFallbackReview && (
                <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                    <div className="flex items-center gap-2">
                        <span className="text-xl">⚠️</span>
                        <p className="text-amber-800 font-medium">
                            Unable to analyze your resume. This is demo feedback only. Please try uploading again.
                        </p>
                    </div>
                </div>
            )}
            
            {/* Overall Suitability */}
            <div className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">🧠</span>
                    <h3 className="text-xl font-semibold text-black">Overall Suitability</h3>
                </div>
                <p className="text-gray-700 leading-relaxed">{review.overallSuitability}</p>
            </div>

            {/* Skill Alignment */}
            <div className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">🧩</span>
                    <h3 className="text-xl font-semibold text-black">Skill Alignment</h3>
                </div>
                
                {review.skillAlignment.matchedSkills.length > 0 ? (
                    <div className="mb-3">
                        <p className="text-sm font-semibold text-green-700 mb-2">✓ Matched Skills (found in your resume):</p>
                        <div className="flex flex-wrap gap-2">
                            {review.skillAlignment.matchedSkills.map((skill, idx) => (
                                <span 
                                    key={idx} 
                                    className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm"
                                >
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="mb-3">
                        <p className="text-sm font-semibold text-gray-600 mb-2">No matching skills found in your resume for this role</p>
                        <p className="text-xs text-gray-500">Your resume doesn't contain skills that match the job requirements. Consider adding relevant skills or targeting a different role.</p>
                    </div>
                )}
                
                {review.skillAlignment.missingSkills.length > 0 && (
                    <div>
                        <p className="text-sm font-semibold text-red-700 mb-2">✗ Skills needed for this role:</p>
                        <div className="flex flex-wrap gap-2">
                            {review.skillAlignment.missingSkills.map((skill, idx) => (
                                <span 
                                    key={idx} 
                                    className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm"
                                >
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Experience Review */}
            <div className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">💼</span>
                    <h3 className="text-xl font-semibold text-black">Experience Review</h3>
                </div>
                <p className="text-gray-700 leading-relaxed">{review.experienceReview}</p>
            </div>

            {/* Role Fit Score */}
            <div className="mb-2">
                <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">⭐</span>
                    <h3 className="text-xl font-semibold text-black">Role Fit Score</h3>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-3xl font-bold text-black">{review.roleFitScore}/100</span>
                    <div className="flex-1">
                        <ProgressBar score={review.roleFitScore} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HRReviewResult;
