import {Link, useNavigate, useParams} from "react-router";
import {useEffect, useState} from "react";
import {usePuterStore} from "~/lib/puter";
import EnhancedResumeView from "~/components/EnhancedResumeView";
import {generateMockEnhancedResume} from "~/lib/mockFeedback";
import type {ImprovedResume, Resume} from "~/types";
import { extractPdfText } from "~/lib/pdf2img";
import { getUserResourceKey, safeJsonParse } from "~/lib/security";


export const meta = () => ([
    { title: 'Resumind | Enhanced Resume' },
    { name: 'description', content: 'Get your AI-enhanced resume' },
])

const ResumeEnhance = () => {
    const { auth, isLoading, ai, kv, fs } = usePuterStore();
    const { id } = useParams();
    const [isGenerating, setIsGenerating] = useState(false);
    const [statusText, setStatusText] = useState('');
    const [improvedResume, setImprovedResume] = useState<ImprovedResume | null>(null);
    const [resumeData, setResumeData] = useState<Resume | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        if(!isLoading && !auth.isAuthenticated) navigate(`/auth?next=/resume-enhance/${id}`);
    }, [isLoading, auth.isAuthenticated, navigate, id]);

    useEffect(() => {
        const loadResume = async () => {
            try {
                const resume = await kv.get(getUserResourceKey(auth.user?.username, 'resume', id || ''));
                if (!resume) {
                    navigate('/', { replace: true });
                    return;
                }
                const parsedResume = safeJsonParse<Resume>(resume);
                if (!parsedResume.success) {
                    navigate('/', { replace: true });
                    return;
                }
                const data = parsedResume.value;
                setResumeData(data);
            } catch (error) {
                console.error('Failed to load resume:', error);
                navigate('/', { replace: true });
            }
        };
        loadResume();
    }, [id, kv, navigate]);

    const handleGenerateEnhancement = async () => {
        if (!resumeData) return;

        setIsGenerating(true);
        setStatusText('Reading your resume...');

        try {
            // ── Step 1: Fetch PDF file from Puter FS and extract plain text ──
            setStatusText('Extracting resume content...');

            let resumeText = '';
            try {
                const blob = await fs.read(resumeData.resumePath);
                if (blob) {
                    const file = new File([blob], 'resume.pdf', { type: 'application/pdf' });
                    resumeText = await extractPdfText(file);
                }
            } catch (readErr) {
                console.warn('Could not read PDF from Puter FS:', readErr);
            }

            if (!resumeText || resumeText.trim().length < 50) {
                setStatusText('AI enhancement unavailable. We could not complete the enhancement. Please retry.');
                return;
            }

            // ── Step 2: Extract structured content from PDF text ──
            const extractPrompt = `You are a professional resume parser. Read the resume text below and extract ALL actual content.

<RESUME_TEXT>
${resumeText}
</RESUME_TEXT>

Return ONLY a JSON object with no markdown fences:
{
  "name": "person's full name",
  "currentTitle": "current or target job title",
  "actualSummary": "professional summary if present, or empty string",
  "actualSkills": ["list", "of", "skills", "from", "resume"],
  "actualExperience": "complete work experience section as written",
  "actualEducation": "complete education section as written",
  "actualCertifications": ["certifications", "if", "any"]
}

CRITICAL: Extract only REAL content from the resume text above. Do NOT invent or add anything.`;

            const extractResponse = await ai.chat(extractPrompt);

            let extractedContent: any = null;
            const extractText: string =
                typeof extractResponse?.message?.content === 'string'
                    ? extractResponse.message.content
                    : Array.isArray(extractResponse?.message?.content)
                    ? (extractResponse.message.content[0] as any)?.text ?? ''
                    : '';

            if (extractText) {
                const jsonMatch = extractText.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    try {
                        extractedContent = JSON.parse(jsonMatch[0]);
                    } catch (e) {
                        console.error('Failed to parse extracted content:', e);
                    }
                }
            }

            if (!extractedContent) {
                throw new Error('Could not extract resume content from PDF text');
            }

            // ── Step 3: Enhance extracted content ──
            setStatusText('Enhancing your resume...');

            const enhancePrompt = `You are a professional resume consultant. Below is extracted resume content. Enhance it professionally.

Name: ${extractedContent.name || 'Not found'}
Current Title: ${extractedContent.currentTitle || resumeData.jobTitle || 'Not specified'}
Target Position: ${resumeData.jobTitle || extractedContent.currentTitle || 'Not specified'}
Company Applying To: ${resumeData.companyName || 'Not specified'}

ACTUAL SKILLS FROM RESUME:
${extractedContent.actualSkills?.join(', ') || 'Not found'}

ACTUAL EXPERIENCE FROM RESUME:
${extractedContent.actualExperience || 'Not found'}

ACTUAL EDUCATION FROM RESUME:
${extractedContent.actualEducation || 'Not found'}

CERTIFICATIONS:
${extractedContent.actualCertifications?.join(', ') || 'None listed'}

Enhance this resume by:
1. Writing a stronger professional summary based on THEIR actual experience and skills
2. Organizing and improving the skills list (keep actual skills, add relevant ones)
3. Enhancing experience descriptions with stronger action verbs and impact (keep truthful)
4. Polishing the education section

Return ONLY a JSON object with no markdown fences:
{
  "summary": "Enhanced professional summary...",
  "skills": ["actual", "skills", "plus", "relevant", "additions"],
  "experience": "Enhanced version of their actual experience...",
  "education": "Polished version of their actual education...",
  "estimatedScore": 88
}

CRITICAL: Base everything only on their ACTUAL resume content. Do not invent experience, companies, dates, or skills they do not have.`;

            const enhanceResponse = await ai.chat(enhancePrompt);

            if (!enhanceResponse) {
                throw new Error('No response from AI');
            }

            const responseText: string =
                typeof enhanceResponse.message?.content === 'string'
                    ? enhanceResponse.message.content
                    : Array.isArray(enhanceResponse.message?.content)
                    ? (enhanceResponse.message.content[0] as any)?.text ?? ''
                    : '';

            if (!responseText) {
                throw new Error('Empty response from AI');
            }

            const jsonMatch = responseText.match(/\{[\s\S]*\}/);
            const jsonText = jsonMatch ? jsonMatch[0] : responseText;
            const parsed = safeJsonParse<ImprovedResume>(jsonText);

            if (!parsed.success || !parsed.value || typeof parsed.value !== 'object') {
                throw new Error('AI returned invalid enhanced resume data.');
            }

            const enhanced = parsed.value;
            if (typeof enhanced.summary !== 'string' || typeof enhanced.experience !== 'string') {
                throw new Error('AI returned incomplete enhanced resume data.');
            }

            setImprovedResume(enhanced);
            setStatusText('Enhancement complete!');

        } catch (error: any) {
            console.error('Error generating enhancement:', error);
            setStatusText('AI enhancement unavailable. We could not complete the enhancement. Please retry.');
        } finally {
            setIsGenerating(false);
        }
    };


    const handleSave = async (updatedResume: ImprovedResume) => {
        try {
            if (!resumeData) return;

            // Save the enhanced resume to KV store
            const enhancedData = {
                ...resumeData,
                improvedResume: updatedResume,
            };

            await kv.set(getUserResourceKey(auth.user?.username, 'resume', id || ''), JSON.stringify(enhancedData));
            alert('✅ Enhanced resume saved successfully!');
        } catch (error) {
            console.error('Failed to save enhanced resume:', error);
            alert('❌ Failed to save enhanced resume. Please try again.');
        }
    };

    return (
        <main className="min-h-screen bg-gray-50">
            <nav className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10 shadow-sm">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <Link to={`/resume/${id}`} className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        <span className="font-semibold">Back to Review</span>
                    </Link>
                    <h1 className="text-xl font-bold text-gray-900">Enhanced Resume Generator</h1>
                    <div className="w-24"></div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto px-6 py-12">
                {!improvedResume ? (
                    <div className="max-w-2xl mx-auto">
                        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center">
                            <div className="bg-gradient-to-r from-orange-500 to-red-500 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                            </div>
                            
                            <h2 className="text-3xl font-bold text-gray-900 mb-4">
                                Boost Your Resume Score
                            </h2>
                            
                            {resumeData && (
                                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
                                    <p className="text-orange-800">
                                        Current Score: <span className="font-bold text-2xl">{resumeData.feedback?.overallScore}%</span>
                                    </p>
                                </div>
                            )}

                            <p className="text-gray-600 text-lg mb-8">
                                Let our AI enhance your resume with professional improvements, 
                                better formatting, and optimized content to help you stand out!
                            </p>

                            <button
                                onClick={handleGenerateEnhancement}
                                disabled={isGenerating}
                                className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold text-lg rounded-xl hover:from-orange-600 hover:to-red-600 disabled:from-gray-400 disabled:to-gray-500 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:scale-100"
                            >
                                {isGenerating ? (
                                    <>
                                        <svg className="w-6 h-6 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                        </svg>
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                        </svg>
                                        Generate Enhanced Resume
                                    </>
                                )}
                            </button>

                            {statusText && (
                                <div className={`mt-6 p-4 rounded-lg ${
                                    statusText.includes('⚠️') || statusText.includes('Error') 
                                        ? 'bg-red-50 text-red-700 border border-red-200' 
                                        : 'bg-blue-50 text-blue-700 border border-blue-200'
                                }`}>
                                    <p className="font-medium">{statusText}</p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div>
                        <div className="mb-6 text-center">
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Enhanced Resume</h2>
                            <p className="text-gray-600">Edit, update score, and download as PDF</p>
                        </div>
                        <EnhancedResumeView 
                            improvedResume={improvedResume}
                            jobTitle={resumeData?.jobTitle || 'your target role'}
                            onSave={handleSave}
                        />
                    </div>
                )}
            </div>
        </main>
    );
};

export default ResumeEnhance;
