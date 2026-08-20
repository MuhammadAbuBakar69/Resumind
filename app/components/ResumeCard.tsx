import {Link} from "react-router";
import ScoreCircle from "~/components/ScoreCircle";
import {useEffect, useState} from "react";
import {usePuterStore} from "~/lib/puter";
import type {Resume} from "~/types";
import { getResourceLookupKeys } from "~/lib/security";
import { isExpectedPuterReadError, readWithRetry } from "~/lib/puterReadQueue";

const ResumeCard = ({ resume: { id, companyName, jobTitle, feedback, imagePath, resumePath }, onDelete }: { resume: Resume; onDelete?: (id: string) => void }) => {
    const { fs, kv, puterReady, auth } = usePuterStore();
    const [resumeUrl, setResumeUrl] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);
    const [imageError, setImageError] = useState(false);

    useEffect(() => {
        let isCancelled = false;

        const loadResume = async () => {
            // Don't load if component is unmounted or being deleted
            if (isCancelled || isDeleting) return;

            try {
                if (!imagePath) {
                    setImageError(true);
                    return;
                }

                const blob = await readWithRetry(() => fs.read(imagePath));
                
                // Check again after async operation
                if (isCancelled || isDeleting) return;
                
                if(!blob) {
                    setImageError(true);
                    return;
                }
                const objectUrl = URL.createObjectURL(blob);
                setResumeUrl(objectUrl);
                setImageError(false);
            } catch (error: any) {
                // Only set error state if not cancelled (component still mounted)
                if (!isCancelled && !isDeleting) {
                    // Silently handle expected errors (404, file not found, Puter errors)
                    setImageError(true);
                    
                    // Only log truly unexpected errors
                    if (!isExpectedPuterReadError(error)) {
                        console.warn('Unexpected error loading resume image:', error);
                    }
                }
            }
        }

        loadResume();

        // Cleanup function
        return () => {
            isCancelled = true;
            // Revoke object URL to prevent memory leaks
            if (resumeUrl) {
                URL.revokeObjectURL(resumeUrl);
            }
        };
    }, [imagePath, fs, isDeleting]);

    const handleDelete = async (e: React.MouseEvent) => {
        e.preventDefault(); // Prevent navigation to resume detail
        e.stopPropagation();

        if (!puterReady) {
            alert('Storage system is not ready. Please wait a moment and try again.');
            return;
        }

        if (!confirm('Are you sure you want to delete this resume? This action cannot be undone.')) {
            return;
        }

        setIsDeleting(true);

        try {
            // Delete files from storage (handle errors gracefully)
            try {
                await fs.delete(imagePath);
                console.log('✓ Deleted image file:', imagePath);
            } catch (err) {
                console.warn('Could not delete image file:', err);
            }

            if (resumePath) {
                try {
                    await fs.delete(resumePath);
                    console.log('✓ Deleted resume file:', resumePath);
                } catch (err) {
                    console.warn('Could not delete resume file:', err);
                }
            }

            // Delete from key-value store (these are critical)
            for (const key of getResourceLookupKeys(auth.user?.username, 'resume', id)) {
                try {
                    const deleted = await kv.delete(key);
                    console.log('✓ Deleted resume from KV:', deleted, key);
                } catch (err) {
                    console.warn('Could not delete resume key:', key, err);
                }
            }

            for (const key of getResourceLookupKeys(auth.user?.username, 'resume-hr', id)) {
                try {
                    const deleted = await kv.delete(key);
                    console.log('✓ Deleted resume-hr from KV:', deleted, key);
                } catch (err) {
                    console.warn('Could not delete resume-hr key:', key, err);
                }
            }

            // Call parent component's onDelete callback
            if (onDelete) {
                onDelete(id);
            }

            console.log('✓ Resume deleted successfully:', id);
        } catch (error) {
            console.error('Error deleting resume:', error);
            alert('Failed to delete resume. Please try again.');
            setIsDeleting(false);
        }
    };

    return (
        <div className="relative group">
            {/* Delete Button */}
            <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="absolute top-2 right-2 z-20 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 transform hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Delete Resume"
            >
                {isDeleting ? (
                    <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                )}
            </button>

            <Link to={`/resume/${id}`} className="resume-card animate-in fade-in duration-1000">
                <div className="resume-card-header">
                    <div className="flex flex-col gap-2">
                        {companyName && <h2 className="!text-black font-bold break-words">{companyName}</h2>}
                        {jobTitle && <h3 className="text-lg break-words text-gray-500">{jobTitle}</h3>}
                        {!companyName && !jobTitle && <h2 className="!text-black font-bold">Resume</h2>}
                    </div>
                    <div className="flex-shrink-0">
                        <ScoreCircle score={feedback?.overallScore ?? 0} />
                    </div>
                </div>
                {imageError ? (
                    <div className="gradient-border animate-in fade-in duration-1000">
                        <div className="w-full h-[350px] max-sm:h-[200px] bg-gray-100 flex items-center justify-center">
                            <div className="text-center text-gray-400">
                                <svg className="w-16 h-16 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <p className="text-sm">Image not available</p>
                            </div>
                        </div>
                    </div>
                ) : resumeUrl ? (
                    <div className="gradient-border animate-in fade-in duration-1000">
                        <div className="w-full h-full">
                            <img
                                src={resumeUrl}
                                alt="resume"
                                className="w-full h-[350px] max-sm:h-[200px] object-cover object-top"
                            />
                        </div>
                    </div>
                ) : (
                    <div className="gradient-border animate-in fade-in duration-1000">
                        <div className="w-full h-[350px] max-sm:h-[200px] bg-gray-100 flex items-center justify-center">
                            <div className="text-center text-gray-400">
                                <svg className="w-16 h-16 mx-auto mb-2 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                                <p className="text-sm">Loading...</p>
                            </div>
                        </div>
                    </div>
                )}
            </Link>
        </div>
    )
}
export default ResumeCard
