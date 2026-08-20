// Job API Integration Service
// Supports multiple job boards: Indeed, LinkedIn, Glassdoor, etc.

export interface JobPosting {
    id: string;
    title: string;
    company: string;
    location: string;
    salary?: {
        min: number;
        max: number;
        currency: string;
    };
    description: string;
    jobUrl: string;
    postedDate?: string;
    type?: 'Full-time' | 'Part-time' | 'Contract' | 'Freelance';
    skills?: string[];
    matchPercentage?: number;
    source: 'indeed' | 'linkedin' | 'glassdoor' | 'other';
    isMock?: boolean; // Indicates if this is mock/demo data
}

export interface JobSearchParams {
    jobTitle: string;
    location?: string;
    radius?: number; // in miles/km
    limit?: number;
    datePosted?: 'past24h' | 'past7d' | 'past30d';
}

// LinkedIn Jobs API Integration (using RapidAPI JSearch)
export const searchIndeedJobs = async (params: JobSearchParams): Promise<JobPosting[]> => {
    try {
        const rapidApiKey = import.meta.env.VITE_RAPIDAPI_KEY;
        
        if (!rapidApiKey) {
            // Silently fall back to mock jobs
            return [];
        }

        // Using JSearch API via RapidAPI (covers all major job boards)
        const query = params.location 
            ? `${params.jobTitle} in ${params.location}`
            : `${params.jobTitle}`;

        const response = await fetch(
            `https://jsearch.p.rapidapi.com/search?query=${encodeURIComponent(query)}&page=1&num_pages=1&country=us`,
            {
                method: 'GET',
                headers: {
                    'x-rapidapi-key': rapidApiKey,
                    'x-rapidapi-host': 'jsearch.p.rapidapi.com',
                }
            }
        );

        if (!response.ok) {
            // API quota exceeded or other error - silently fall back to mock jobs
            return [];
        }

        const data = await response.json();
        
        // Parse the JSearch API response
        const jobs = data.data || [];
        
        return jobs.slice(0, params.limit || 10).map((job: any, index: number) => ({
            id: job.job_id || `jsearch-${index}-${Date.now()}`,
            title: job.job_title || '',
            company: job.employer_name || 'Unknown',
            location: job.job_city && job.job_state ? `${job.job_city}, ${job.job_state}` : job.job_country || 'Not specified',
            description: job.job_description || job.job_highlights?.Qualifications?.join('. ') || '',
            jobUrl: job.job_apply_link || job.job_google_link || '#',
            postedDate: job.job_posted_at_datetime_utc ? new Date(job.job_posted_at_datetime_utc).toLocaleDateString() : 'Recently',
            type: job.job_employment_type || 'Full-time',
            salary: job.job_min_salary || job.job_max_salary ? {
                min: job.job_min_salary || 0,
                max: job.job_max_salary || 0,
                currency: job.job_salary_currency || 'USD',
            } : undefined,
            source: 'indeed' as const,
            isMock: false,
        }));
    } catch (error) {
        console.error('Error searching jobs:', error);
        return [];
    }
};

// LinkedIn Jobs API Integration - Using JSearch (supports all job boards)
export const searchLinkedInJobs = async (params: JobSearchParams): Promise<JobPosting[]> => {
    try {
        const rapidApiKey = import.meta.env.VITE_RAPIDAPI_KEY;
        
        if (!rapidApiKey) {
            console.warn('RapidAPI key not configured for JSearch');
            return [];
        }

        // JSearch covers LinkedIn jobs as well
        const query = params.location 
            ? `${params.jobTitle} jobs in ${params.location}`
            : `${params.jobTitle} jobs`;

        const response = await fetch(
            `https://jsearch.p.rapidapi.com/search?query=${encodeURIComponent(query)}&page=1&num_pages=1&country=us&date_posted=all`,
            {
                method: 'GET',
                headers: {
                    'x-rapidapi-key': rapidApiKey,
                    'x-rapidapi-host': 'jsearch.p.rapidapi.com',
                    'Content-Type': 'application/json',
                }
            }
        );

        if (!response.ok) {
            console.error('JSearch API error:', response.statusText);
            return [];
        }

        const data = await response.json();
        
        return (data.data || []).map((job: any, index: number) => ({
            id: job.job_id || `jsearch-linkedin-${index}`,
            title: job.job_title || '',
            company: job.employer_name || 'Unknown',
            location: job.job_city && job.job_state ? `${job.job_city}, ${job.job_state}` : job.job_country || 'Not specified',
            description: job.job_description || job.job_highlight || '',
            jobUrl: job.job_apply_link || job.job_google_link || '',
            postedDate: job.job_posted_at_datetime_utc,
            type: job.job_employment_type || 'Full-time',
            salary: job.job_salary_currency ? {
                min: job.job_salary_min || 0,
                max: job.job_salary_max || 0,
                currency: job.job_salary_currency,
            } : undefined,
            source: 'linkedin' as const,
        }));
    } catch (error) {
        console.error('Error searching JSearch jobs:', error);
        return [];
    }
};

// Glassdoor API Integration - Using JSearch (supports all job boards)
export const searchGlassdoorJobs = async (params: JobSearchParams): Promise<JobPosting[]> => {
    try {
        const rapidApiKey = import.meta.env.VITE_RAPIDAPI_KEY;
        
        if (!rapidApiKey) {
            console.warn('RapidAPI key not configured for JSearch');
            return [];
        }

        // JSearch covers Glassdoor jobs as well
        const query = params.location 
            ? `${params.jobTitle} jobs in ${params.location}`
            : `${params.jobTitle} jobs`;

        const response = await fetch(
            `https://jsearch.p.rapidapi.com/search?query=${encodeURIComponent(query)}&page=1&num_pages=1&country=us&date_posted=all`,
            {
                method: 'GET',
                headers: {
                    'x-rapidapi-key': rapidApiKey,
                    'x-rapidapi-host': 'jsearch.p.rapidapi.com',
                    'Content-Type': 'application/json',
                }
            }
        );

        if (!response.ok) {
            console.error('JSearch API error:', response.statusText);
            return [];
        }

        const data = await response.json();
        
        return (data.data || []).map((job: any, index: number) => ({
            id: job.job_id || `jsearch-glassdoor-${index}`,
            title: job.job_title || '',
            company: job.employer_name || 'Unknown',
            location: job.job_city && job.job_state ? `${job.job_city}, ${job.job_state}` : job.job_country || 'Not specified',
            salary: job.job_salary_currency ? {
                min: job.job_salary_min || 0,
                max: job.job_salary_max || 0,
                currency: job.job_salary_currency,
            } : undefined,
            description: job.job_description || job.job_highlight || '',
            jobUrl: job.job_apply_link || job.job_google_link || '',
            postedDate: job.job_posted_at_datetime_utc,
            source: 'glassdoor' as const,
        }));
    } catch (error) {
        console.error('Error searching JSearch jobs:', error);
        return [];
    }
};

// Combined search across multiple job boards
export const searchJobs = async (
    params: JobSearchParams,
    sources: ('indeed' | 'linkedin' | 'glassdoor')[] = ['indeed']
): Promise<JobPosting[]> => {
    try {
        // Ensure we're searching for tech/developer jobs
        const techKeywords = ['developer', 'engineer', 'programmer', 'software', 'web', 'frontend', 'backend', 'fullstack', 'devops', 'data', 'mobile', 'react', 'node', 'python', 'java'];
        const jobTitleLower = params.jobTitle.toLowerCase();
        
        // If the job title doesn't look like a tech job, add "developer" to make it tech-focused
        let searchQuery = params.jobTitle;
        if (!techKeywords.some(kw => jobTitleLower.includes(kw))) {
            searchQuery = `${params.jobTitle} developer`;
        }
        
        // Use searchIndeedJobs which uses JSearch API (covers all major job boards)
        const results = await searchIndeedJobs({ ...params, jobTitle: searchQuery });
        
        // Filter to only include tech/developer related jobs
        const techJobKeywords = [
            'developer', 'engineer', 'programmer', 'software', 'web', 'frontend', 'backend',
            'fullstack', 'full stack', 'devops', 'data', 'mobile', 'react', 'node', 'python',
            'java', 'javascript', 'typescript', 'angular', 'vue', 'cloud', 'aws', 'azure',
            'ml', 'ai', 'machine learning', 'analyst', 'architect', 'tech', 'it ', 'qa',
            'automation', 'test', 'scrum', 'agile', 'product', 'ux', 'ui', 'design'
        ];
        
        const filteredResults = results.filter(job => {
            const titleLower = job.title.toLowerCase();
            const descLower = (job.description || '').toLowerCase().substring(0, 500);
            const combined = `${titleLower} ${descLower}`;
            return techJobKeywords.some(keyword => combined.includes(keyword));
        });
        
        // If we got real results, return them
        if (filteredResults.length > 0) {
            console.log(`Found ${filteredResults.length} tech jobs from JSearch API`);
            
            // Deduplicate by title and company
            const uniqueJobs = Array.from(
                new Map(filteredResults.map(job => [`${job.title}-${job.company}`, job])).values()
            );

            // Sort by relevance
            return uniqueJobs.sort((a, b) => {
                const aMatch = a.title.toLowerCase().includes(params.jobTitle.toLowerCase()) ? 1 : 0;
                const bMatch = b.title.toLowerCase().includes(params.jobTitle.toLowerCase()) ? 1 : 0;
                return bMatch - aMatch;
            }).slice(0, params.limit || 10);
        }

        // If no results from APIs, use curated job listings as fallback
        const { getMockJobs } = await import('./mockJobs');
        const mockJobs = getMockJobs(params.jobTitle, params.location);
        return mockJobs;
    } catch (error) {
        // Return curated jobs as fallback
        const { getMockJobs } = await import('./mockJobs');
        return getMockJobs(params.jobTitle, params.location);
    }
};

// Normalized, evidence-based skill matching
const normalizeSkill = (skill: string): string => {
    const s = skill.trim().toLowerCase();
    if (s === 'react.js' || s === 'reactjs') return 'react';
    if (s === 'node.js' || s === 'nodejs') return 'node';
    if (s === 'vue.js' || s === 'vuejs') return 'vue';
    if (s === 'next.js' || s === 'nextjs') return 'next';
    return s;
};

function escapeRegExp(string: string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const calculateMatchPercentage = (
    resumeSkills: string[],
    jobDescription: string,
    jobTitle: string
): number => {
    if (!resumeSkills || resumeSkills.length === 0) return 0;

    const jobText = `${jobTitle} ${jobDescription}`;
    let matchedSkills = 0;

    for (const rawSkill of resumeSkills) {
        const skill = normalizeSkill(rawSkill);
        // Avoid matching "Java" inside "JavaScript" using word boundaries
        const regex = new RegExp(`\\b${escapeRegExp(skill)}\\b`, 'i');
        if (regex.test(jobText)) {
            matchedSkills++;
        }
    }

    const percentage = Math.round((matchedSkills / resumeSkills.length) * 100);
    return Math.max(0, Math.min(100, percentage));
};

export interface SkillMatchEvidence {
    skill: string;
    status: 'matched' | 'missing';
    evidence?: string;
    sourceSection?: string;
    confidence?: number;
}

export const extractEvidenceBasedSkills = (
    resumeSkills: string[],
    resumeText: string,
    jobDescription: string
): SkillMatchEvidence[] => {
    return resumeSkills.map((rawSkill) => {
        const skill = normalizeSkill(rawSkill);
        const regex = new RegExp(`([^.?!]*\\b${escapeRegExp(skill)}\\b[^.?!]*)`, 'i');
        const match = resumeText.match(regex);

        if (match && match[1]) {
            return {
                skill: rawSkill,
                status: 'matched',
                evidence: match[1].trim(),
                sourceSection: 'experience',
                confidence: 0.95
            };
        }

        return {
            skill: rawSkill,
            status: 'missing',
            confidence: 0.90
        };
    });
};

