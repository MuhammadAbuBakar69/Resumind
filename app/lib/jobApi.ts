// Job API Integration Service
// Browser code must not handle private credentials. All RapidAPI access happens behind the server route.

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
    isMock?: boolean;
}

export interface JobSearchParams {
    jobTitle: string;
    location?: string;
    radius?: number;
    limit?: number;
    datePosted?: 'past24h' | 'past7d' | 'past30d';
}

const normalizeJobPosting = (job: any, index: number): JobPosting | null => {
    if (!job || typeof job !== 'object') {
        return null;
    }

    const title = typeof job.job_title === 'string' ? job.job_title : '';
    const company = typeof job.employer_name === 'string' ? job.employer_name : 'Unknown';
    const location = typeof job.job_city === 'string' && typeof job.job_state === 'string'
        ? `${job.job_city}, ${job.job_state}`
        : typeof job.job_country === 'string'
            ? job.job_country
            : 'Not specified';
    const description = typeof job.job_description === 'string'
        ? job.job_description
        : Array.isArray(job.job_highlights?.Qualifications)
            ? job.job_highlights.Qualifications.join('. ')
            : '';
    const jobUrl = typeof job.job_apply_link === 'string' && job.job_apply_link
        ? job.job_apply_link
        : typeof job.job_google_link === 'string'
            ? job.job_google_link
            : '';

    if (!title && !company && !description) {
        return null;
    }

    const minSalary = Number(job.job_min_salary ?? 0);
    const maxSalary = Number(job.job_max_salary ?? 0);

    return {
        id: job.job_id || `job-${index}-${Date.now()}`,
        title,
        company,
        location,
        description,
        jobUrl,
        postedDate: typeof job.job_posted_at_datetime_utc === 'string'
            ? job.job_posted_at_datetime_utc
            : 'Recently',
        type: job.job_employment_type || 'Full-time',
        salary: Number.isFinite(minSalary) && Number.isFinite(maxSalary) && (minSalary > 0 || maxSalary > 0)
            ? { min: minSalary || 0, max: maxSalary || 0, currency: job.job_salary_currency || 'USD' }
            : undefined,
        source: 'indeed',
        isMock: false,
    };
};

async function fetchServerJobs(params: JobSearchParams): Promise<JobPosting[]> {
    const searchParams = new URLSearchParams({
        jobTitle: params.jobTitle,
        ...(params.location ? { location: params.location } : {}),
        ...(params.limit ? { limit: String(params.limit) } : {}),
    });

    const response = await fetch(`/api/jobs?${searchParams.toString()}`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
    });

    if (!response.ok) {
        let message = 'Job search is temporarily unavailable.';
        try {
            const payload = await response.json();
            if (payload && typeof payload.error === 'string') {
                message = payload.error;
            }
        } catch {
            // ignore malformed error payloads and provide a generic message
        }
        throw new Error(message);
    }

    let payload: any;
    try {
        payload = await response.json();
    } catch {
        throw new Error('Job search returned malformed data.');
    }

    if (!payload || !Array.isArray(payload.jobs)) {
        throw new Error('Job search returned malformed data.');
    }

    return payload.jobs.filter(Boolean) as JobPosting[];
}

export const searchIndeedJobs = async (params: JobSearchParams): Promise<JobPosting[]> => {
    return fetchServerJobs(params);
};

export const searchLinkedInJobs = async (params: JobSearchParams): Promise<JobPosting[]> => {
    return searchIndeedJobs(params);
};

export const searchGlassdoorJobs = async (params: JobSearchParams): Promise<JobPosting[]> => {
    return searchIndeedJobs(params);
};

export const searchJobs = async (
    params: JobSearchParams,
    sources: ('indeed' | 'linkedin' | 'glassdoor')[] = ['indeed']
): Promise<JobPosting[]> => {
    const safeSources = sources && sources.length ? sources : ['indeed'];

    const results = await fetchServerJobs(params);
    const techKeywords = ['developer', 'engineer', 'programmer', 'software', 'web', 'frontend', 'backend', 'fullstack', 'devops', 'data', 'mobile', 'react', 'node', 'python', 'java'];
    const jobTitleLower = params.jobTitle.toLowerCase();

    const searchQuery = techKeywords.some(keyword => jobTitleLower.includes(keyword))
        ? params.jobTitle
        : `${params.jobTitle} developer`;

    const filteredResults = results.filter((job) => {
        const titleLower = (job.title || '').toLowerCase();
        const descLower = (job.description || '').toLowerCase().substring(0, 500);
        const combined = `${titleLower} ${descLower}`;
        return safeSources.some(() => combined.includes(searchQuery.toLowerCase()) || techKeywords.some(keyword => combined.includes(keyword)));
    });

    const uniqueJobs = Array.from(new Map(filteredResults.map(job => [`${job.title}-${job.company}`, job])).values());

    return uniqueJobs
        .sort((a, b) => {
            const aMatch = a.title.toLowerCase().includes(params.jobTitle.toLowerCase()) ? 1 : 0;
            const bMatch = b.title.toLowerCase().includes(params.jobTitle.toLowerCase()) ? 1 : 0;
            return bMatch - aMatch;
        })
        .slice(0, params.limit || 10);
};

export const calculateMatchPercentage = (resumeSkills: string[], jobDescription: string, jobTitle: string): number => {
    const skills = resumeSkills.map(skill => skill.toLowerCase());
    const text = `${jobTitle} ${jobDescription}`.toLowerCase();
    const matched = skills.filter(skill => text.includes(skill));
    if (skills.length === 0) {
        return 0;
    }
    return Math.min(100, Math.round((matched.length / skills.length) * 100));
};

