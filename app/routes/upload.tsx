import {type FormEvent, useState, useEffect} from 'react'
import Navbar from "~/components/Navbar";
import FileUploader from "~/components/FileUploader";
import {usePuterStore} from "~/lib/puter";
import {useNavigate} from "react-router";
import {convertPdfToImage, extractPdfText} from "~/lib/pdf2img";
import {generateUUID} from "~/lib/utils";
import {prepareInstructions, prepareHRInstructions} from "../../constants";
import type { ResumeData } from "~/types";
import {generateMockFeedback, generateMockHRReview} from "~/lib/mockFeedback";
import { AnalysisProgress } from "~/components/motion/AnalysisProgress";
import { getUserResourceKey } from "~/lib/security";

const Upload = () => {
    const { auth, isLoading, fs, ai, kv, puterReady } = usePuterStore();
    const navigate = useNavigate();
    const [isProcessing, setIsProcessing] = useState(false);
    const [statusText, setStatusText] = useState('');
    const [file, setFile] = useState<File | null>(null);

    // Redirect to login if not authenticated
    useEffect(() => {
        if (!auth.isAuthenticated && !isLoading) {
            navigate('/auth?next=/upload');
        }
    }, [auth.isAuthenticated, isLoading, navigate]);

    const handleFileSelect = (file: File | null) => {
        setFile(file)
    }

    const handleAnalyze = async ({ companyName, jobTitle, jobDescription, file }: { companyName: string, jobTitle: string, jobDescription: string, file: File  }) => {
        if (!puterReady) {
            setStatusText('Waiting for Puter to initialize...');
            return setIsProcessing(false);
        }

        setIsProcessing(true);
        setStatusText('Uploading the file...');
        const uploadedFile = await fs.upload([file]);
        if(!uploadedFile) {
            setStatusText('Error: Failed to upload file');
            setIsProcessing(false);
            return;
        }

        setStatusText('Converting to image...');
        const imageFile = await convertPdfToImage(file);
        if(!imageFile.file) {
            setStatusText('Error: Failed to convert PDF to image');
            setIsProcessing(false);
            return;
        }

        setStatusText('Uploading the image...');
        const uploadedImage = await fs.upload([imageFile.file]);
        if(!uploadedImage) {
            setStatusText('Error: Failed to upload image');
            setIsProcessing(false);
            return;
        }

        setStatusText('Preparing data...');
        const uuid = generateUUID();
        const data: ResumeData = {
            id: uuid,
            resumePath: uploadedFile.path,
            imagePath: uploadedImage.path,
            companyName, jobTitle, jobDescription,
            feedback: null,
        }
        await kv.set(getUserResourceKey(auth.user?.username, 'resume', uuid), JSON.stringify(data));

        setStatusText('Extracting resume content...');
        const pdfText = await extractPdfText(file);

        setStatusText('Analyzing...');

        try {
            console.log('Starting AI feedback analysis...');
            const fullPrompt = prepareInstructions({ jobTitle, jobDescription }) + (pdfText ? `\n\n<RESUME_DATA>\n${pdfText}\n</RESUME_DATA>` : '');
            
            let feedback: any = null;
            // Primary method: chat with embedded text
            try {
                feedback = await ai.chat(fullPrompt);
            } catch (chatErr) {
                console.warn('ai.chat failed, trying ai.feedback file path:', chatErr);
            }

            // Fallback method: ai.feedback with uploaded file path
            if (!feedback) {
                try {
                    feedback = await ai.feedback(
                        uploadedFile.path,
                        prepareInstructions({ jobTitle, jobDescription })
                    );
                } catch (fbErr) {
                    console.error('ai.feedback failed as well:', fbErr);
                }
            }

            if (!feedback) {
                console.error('AI returned null/undefined feedback');
                setStatusText('Analysis unavailable. We could not complete the AI analysis. Please retry.');
                setIsProcessing(false);
                return;
            }

            let feedbackText = '';
            if (typeof feedback === 'object' && 'overallScore' in (feedback as any)) {
                data.feedback = feedback as any;
            } else if (feedback.message?.content) {
                if (typeof feedback.message.content === 'string') {
                    feedbackText = feedback.message.content;
                } else if (Array.isArray(feedback.message.content)) {
                    feedbackText = feedback.message.content[0]?.text || '';
                }
            }

            if (!data.feedback && feedbackText) {
                const jsonMatch = feedbackText.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    try {
                        const parsed = JSON.parse(jsonMatch[0]);
                        data.feedback = parsed;
                    } catch (err) {
                        console.error('Failed to parse AI JSON output:', err);
                    }
                }
            }

            if (!data.feedback) {
                setStatusText('Analysis unavailable. We could not parse the AI analysis. Please retry.');
                setIsProcessing(false);
                return;
            }

            // Ensure score boundaries 0-100
            if (data.feedback && typeof data.feedback.overallScore === 'number') {
                data.feedback.overallScore = Math.max(0, Math.min(100, Math.round(data.feedback.overallScore)));
            }

            // Tag owner & metadata
            (data as any).userId = auth.user?.username || 'anonymous';
            (data as any).isMock = false;

            await kv.set(getUserResourceKey(auth.user?.username, 'resume', uuid), JSON.stringify(data));
            setStatusText('Analysis complete, opening your ATS results...');
            navigate(`/resume/${uuid}`, { replace: true });
        } catch (error: any) {
            console.error('AI analysis error:', error);
            setStatusText('Analysis unavailable. We could not complete the AI analysis. Please retry.');
            setIsProcessing(false);
        }
    }

    const handleHRReview = async ({ companyName, jobTitle, jobDescription, file }: { companyName: string, jobTitle: string, jobDescription: string, file: File  }) => {
        if (!puterReady) {
            setStatusText('Waiting for Puter to initialize...');
            return setIsProcessing(false);
        }

        setIsProcessing(true);
        setStatusText('Uploading the file...');
        const uploadedFile = await fs.upload([file]);
        if(!uploadedFile) {
            setStatusText('Error: Failed to upload file');
            setIsProcessing(false);
            return;
        }

        setStatusText('Converting to image...');
        const imageFile = await convertPdfToImage(file);
        if(!imageFile.file) {
            setStatusText('Error: Failed to convert PDF to image');
            setIsProcessing(false);
            return;
        }

        setStatusText('Uploading the image...');
        const uploadedImage = await fs.upload([imageFile.file]);
        if(!uploadedImage) {
            setStatusText('Error: Failed to upload image');
            setIsProcessing(false);
            return;
        }

        setStatusText('Extracting resume content...');
        const pdfText = await extractPdfText(file);

        setStatusText('Preparing data...');
        const uuid = generateUUID();
        const data: ResumeData = {
            id: uuid,
            resumePath: uploadedFile.path,
            imagePath: uploadedImage.path,
            companyName, jobTitle, jobDescription,
            hrReview: null,
        }
        await kv.set(getUserResourceKey(auth.user?.username, 'resume-hr', uuid), JSON.stringify(data));

        setStatusText('Analyzing your resume for HR insights...');

        try {
            const hrPrompt = prepareHRInstructions({ jobTitle, jobDescription }) + (pdfText ? `\n\n<RESUME_DATA>\n${pdfText}\n</RESUME_DATA>` : '');
            let hrReview: any = null;

            try {
                hrReview = await ai.chat(hrPrompt);
            } catch (chatErr) {
                console.warn('ai.chat HR review failed, trying ai.feedback:', chatErr);
            }

            if (!hrReview) {
                try {
                    hrReview = await ai.feedback(
                        uploadedFile.path,
                        prepareHRInstructions({ jobTitle, jobDescription })
                    );
                } catch (fbErr) {
                    console.error('ai.feedback HR review failed as well:', fbErr);
                }
            }

            if (!hrReview) {
                setStatusText('HR Review unavailable. We could not complete the AI review. Please retry.');
                setIsProcessing(false);
                return;
            }

            const reviewText = typeof hrReview.message?.content === 'string'
                ? hrReview.message.content
                : (hrReview.message?.content && hrReview.message.content[0] ? hrReview.message.content[0].text : '');

            if (!reviewText) {
                setStatusText('HR Review unavailable. AI returned unexpected response format.');
                setIsProcessing(false);
                return;
            }

            const jsonMatch = reviewText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                try {
                    data.hrReview = JSON.parse(jsonMatch[0]);
                } catch (parseErr) {
                    console.error('Failed to parse HR AI feedback JSON:', parseErr);
                }
            }

            if (!data.hrReview) {
                setStatusText('HR Review unavailable. Could not parse AI response. Please retry.');
                setIsProcessing(false);
                return;
            }

            if (data.hrReview && typeof data.hrReview.roleFitScore === 'number') {
                data.hrReview.roleFitScore = Math.max(0, Math.min(100, Math.round(data.hrReview.roleFitScore)));
            }

            (data as any).userId = auth.user?.username || 'anonymous';
            (data as any).isMock = false;

            await kv.set(getUserResourceKey(auth.user?.username, 'resume-hr', uuid), JSON.stringify(data));
            setStatusText('HR Review complete, opening your results...');
            navigate(`/resume-hr/${uuid}`, { replace: true });
        } catch (error: any) {
            console.error('AI HR review error:', error);
            setStatusText('HR Review unavailable. We could not complete the AI review. Please retry.');
            setIsProcessing(false);
        }
    }

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = e.currentTarget.closest('form');
        if(!form) return;
        const formData = new FormData(form);

        const companyName = formData.get('company-name') as string;
        const jobTitle = formData.get('job-title') as string;
        const jobDescription = formData.get('job-description') as string;

        if(!file) return;

        // Determine which button was clicked
        const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement;
        const buttonType = submitter?.dataset?.type || 'analyze';

        if (buttonType === 'hr-review') {
            handleHRReview({ companyName, jobTitle, jobDescription, file });
        } else {
            handleAnalyze({ companyName, jobTitle, jobDescription, file });
        }
    }

    return (
        <main className="bg-[url('/images/bg-main.svg')] bg-cover">
            <Navbar />

            <section className="main-section">
                <div className="page-heading py-16">
                    <h1>Smart feedback for your dream job</h1>
                    {isProcessing ? (
                        <div className="py-6">
                            <AnalysisProgress statusText={statusText} isProcessing={isProcessing} />
                        </div>
                    ) : (
                        <h2>Drop your resume for an ATS score and improvement tips</h2>
                    )}
                    {!isProcessing && (
                        <form id="upload-form" onSubmit={handleSubmit} className="flex flex-col gap-4 mt-8">
                            <div className="form-div">
                                <label htmlFor="company-name">Company Name</label>
                                <input type="text" name="company-name" placeholder="Company Name" id="company-name" />
                            </div>
                            <div className="form-div">
                                <label htmlFor="job-title">Job Title</label>
                                <input type="text" name="job-title" placeholder="Job Title" id="job-title" />
                            </div>
                            <div className="form-div">
                                <label htmlFor="job-description">Job Description</label>
                                <textarea rows={5} name="job-description" placeholder="Job Description" id="job-description" />
                            </div>

                            <div className="form-div">
                                <label htmlFor="uploader">Upload Resume</label>
                                <FileUploader onFileSelect={handleFileSelect} />
                            </div>

                            <div className="flex flex-col sm:flex-row gap-4 w-full">
                                <button 
                                    className="primary-button flex-1" 
                                    type="submit"
                                    data-type="analyze"
                                >
                                    Analyze Resume
                                </button>
                                
                                <button 
                                    className="hr-review-button flex-1" 
                                    type="submit"
                                    data-type="hr-review"
                                >
                                    <span className="mr-2"></span>
                                    Review CV for HR
                                </button>
                            </div>
                            
                        </form>
                    )}
                </div>
            </section>
        </main>
    )
}
export default Upload
