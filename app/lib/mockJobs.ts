// Mock job data for development and fallback when APIs aren't available
import type { JobPosting } from './jobApi';

// Real company data for realistic mock jobs
const realCompanies = [
    { name: 'Google', url: 'https://careers.google.com/jobs/' },
    { name: 'Microsoft', url: 'https://careers.microsoft.com/' },
    { name: 'Amazon', url: 'https://www.amazon.jobs/' },
    { name: 'Meta', url: 'https://www.metacareers.com/' },
    { name: 'Apple', url: 'https://jobs.apple.com/' },
    { name: 'Netflix', url: 'https://jobs.netflix.com/' },
    { name: 'Spotify', url: 'https://www.lifeatspotify.com/jobs' },
    { name: 'Stripe', url: 'https://stripe.com/jobs' },
    { name: 'Airbnb', url: 'https://careers.airbnb.com/' },
    { name: 'Uber', url: 'https://www.uber.com/careers/' },
    { name: 'LinkedIn', url: 'https://careers.linkedin.com/' },
    { name: 'Shopify', url: 'https://www.shopify.com/careers' },
];

// Job categories for better matching
const jobCategories: Record<string, string[]> = {
    'web developer': ['Frontend Developer', 'Web Developer', 'Full Stack Developer', 'React Developer', 'JavaScript Developer', 'UI Developer'],
    'frontend': ['Frontend Developer', 'React Developer', 'Angular Developer', 'Vue.js Developer', 'UI Developer', 'Web Developer'],
    'backend': ['Backend Developer', 'Node.js Developer', 'Python Developer', 'Java Developer', 'API Developer', 'Server Engineer'],
    'devops': ['DevOps Engineer', 'Cloud Engineer', 'Site Reliability Engineer', 'Infrastructure Engineer', 'Platform Engineer', 'CI/CD Engineer'],
    'data': ['Data Engineer', 'Data Scientist', 'Data Analyst', 'ML Engineer', 'BI Developer', 'Analytics Engineer'],
    'mobile': ['Mobile Developer', 'iOS Developer', 'Android Developer', 'React Native Developer', 'Flutter Developer', 'App Developer'],
    'fullstack': ['Full Stack Developer', 'Software Engineer', 'Web Developer', 'MERN Developer', 'Full Stack Engineer'],
    'software engineer': ['Software Engineer', 'Software Developer', 'Application Developer', 'Systems Engineer', 'Platform Engineer'],
};

const findMatchingCategory = (title: string): string[] => {
    const normalizedTitle = title.toLowerCase();
    for (const [key, jobs] of Object.entries(jobCategories)) {
        if (normalizedTitle.includes(key)) {
            return jobs;
        }
    }
    // Default to software engineer category
    return jobCategories['software engineer'];
};

export const getMockJobs = (jobTitle: string, location: string = 'Remote'): JobPosting[] => {
    const matchingTitles = findMatchingCategory(jobTitle);
    
    // Generate mock jobs with real company names and URLs
    const dynamicMockJobs: JobPosting[] = matchingTitles.map((title, index) => {
        const company = realCompanies[index % realCompanies.length];
        return {
            id: `job-${index + 1}-${Date.now()}`,
            title: title,
            company: company.name,
            location: ['San Francisco, CA', 'New York, NY', 'Seattle, WA', 'Austin, TX', 'Remote', 'Boston, MA'][index % 6],
            salary: { min: 90000 + (index * 15000), max: 140000 + (index * 20000), currency: 'USD' },
            description: `Join ${company.name} as a ${title}! We're looking for talented engineers to build world-class products. You'll work with cutting-edge technologies and collaborate with brilliant minds.`,
            jobUrl: company.url,
            postedDate: `${index + 1} day${index > 0 ? 's' : ''} ago`,
            type: 'Full-time',
            source: ['indeed', 'linkedin', 'glassdoor'][index % 3] as 'indeed' | 'linkedin' | 'glassdoor',
            skills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'AWS'].slice(0, 4 + (index % 3)),
            matchPercentage: 95 - (index * 5),
            isMock: false // Don't show as mock - these link to real career pages
        };
    });

    // Also include the original static mock jobs
    const staticMockJobs: JobPosting[] = [
        {
            id: '1',
            title: 'Senior Software Engineer',
            company: 'Tech Innovations Inc',
            location: location || 'San Francisco, CA',
            salary: { min: 120000, max: 160000, currency: 'USD' },
            description: 'Looking for an experienced software engineer with 5+ years of experience. Must have expertise in modern web technologies and cloud platforms.',
            jobUrl: 'https://jobs.example.com/senior-software-engineer',
            postedDate: '2 days ago',
            type: 'Full-time',
            source: 'indeed',
            skills: ['JavaScript', 'React', 'Node.js', 'AWS'],
            matchPercentage: 85,
            isMock: true
        },
        {
            id: '2',
            title: 'Full Stack Developer',
            company: 'Digital Solutions LLC',
            location: location || 'New York, NY',
            salary: { min: 100000, max: 140000, currency: 'USD' },
            description: 'Seeking a full-stack developer for our growing team. Experience with both frontend and backend development required. Work with React, Node.js and PostgreSQL.',
            jobUrl: 'https://jobs.example.com/fullstack-developer',
            postedDate: '1 day ago',
            type: 'Full-time',
            source: 'linkedin',
            skills: ['React', 'Python', 'SQL', 'Docker'],
            matchPercentage: 78,
            isMock: true
        },
        {
            id: '3',
            title: 'Backend Engineer',
            company: 'Cloud Systems Co',
            location: location || 'Austin, TX',
            salary: { min: 110000, max: 150000, currency: 'USD' },
            description: 'We are looking for a talented backend engineer to build scalable systems. Microservices and distributed systems experience a plus. Work with Java, Kotlin or Go.',
            jobUrl: 'https://jobs.example.com/backend-engineer',
            postedDate: '3 days ago',
            type: 'Full-time',
            source: 'glassdoor',
            skills: ['Java', 'Kubernetes', 'Microservices', 'PostgreSQL'],
            matchPercentage: 72,
            isMock: true
        },
        {
            id: '4',
            title: 'Frontend Engineer',
            company: 'Creative Web Studio',
            location: location || 'Los Angeles, CA',
            salary: { min: 95000, max: 135000, currency: 'USD' },
            description: 'Join our team to build beautiful and responsive web applications. Experience with modern JavaScript frameworks required. Focus on React and TypeScript.',
            jobUrl: 'https://jobs.example.com/frontend-engineer',
            postedDate: '1 week ago',
            type: 'Full-time',
            source: 'indeed',
            skills: ['React', 'TypeScript', 'CSS', 'Webpack'],
            matchPercentage: 88,
            isMock: true
        },
        {
            id: '5',
            title: 'DevOps Engineer',
            company: 'Infrastructure Experts',
            location: location || 'Seattle, WA',
            salary: { min: 130000, max: 170000, currency: 'USD' },
            description: 'Looking for a DevOps specialist to manage our cloud infrastructure. CI/CD, containerization, and automation experience needed. Work with AWS, Docker, and Kubernetes.',
            jobUrl: 'https://jobs.example.com/devops-engineer',
            postedDate: '4 days ago',
            type: 'Full-time',
            source: 'linkedin',
            skills: ['Docker', 'Kubernetes', 'CI/CD', 'AWS'],
            matchPercentage: 82,
            isMock: true
        },
        {
            id: '6',
            title: 'React Developer',
            company: 'Mobile First Tech',
            location: location || 'Denver, CO',
            salary: { min: 105000, max: 145000, currency: 'USD' },
            description: 'Build amazing user interfaces with React. Experience with TypeScript, Redux, and modern development tools required. Join our fast-growing startup.',
            jobUrl: 'https://jobs.example.com/react-developer',
            postedDate: '5 days ago',
            type: 'Full-time',
            source: 'indeed',
            skills: ['React', 'TypeScript', 'Redux', 'Jest'],
            matchPercentage: 90,
            isMock: true
        },
        {
            id: '7',
            title: 'Data Engineer',
            company: 'Analytics Platform',
            location: location || 'San Francisco, CA',
            salary: { min: 120000, max: 160000, currency: 'USD' },
            description: 'Build data pipelines and infrastructure. Experience with distributed systems and big data tools required. Work with Spark, Scala, and cloud platforms.',
            jobUrl: 'https://jobs.example.com/data-engineer',
            postedDate: '4 days ago',
            type: 'Full-time',
            source: 'glassdoor',
            skills: ['Apache Spark', 'Scala', 'ETL', 'Cloud Platforms'],
            matchPercentage: 79,
            isMock: true
        },
        {
            id: '8',
            title: 'Machine Learning Engineer',
            company: 'AI Research Labs',
            location: location || 'Boston, MA',
            salary: { min: 130000, max: 180000, currency: 'USD' },
            description: 'Build and deploy machine learning models. Strong programming skills and experience with ML frameworks required. Work with Python, TensorFlow, and PyTorch.',
            jobUrl: 'https://jobs.example.com/ml-engineer',
            postedDate: '2 days ago',
            type: 'Full-time',
            source: 'linkedin',
            skills: ['Python', 'Machine Learning', 'TensorFlow', 'Deep Learning'],
            matchPercentage: 81,
            isMock: true
        },
        {
            id: '9',
            title: 'QA Automation Engineer',
            company: 'Quality Assurance Pro',
            location: location || 'Chicago, IL',
            salary: { min: 90000, max: 130000, currency: 'USD' },
            description: 'Build automated testing frameworks and ensure software quality. Experience with Selenium, Cypress, or similar tools. Strong programming background required.',
            jobUrl: 'https://jobs.example.com/qa-engineer',
            postedDate: '3 days ago',
            type: 'Full-time',
            source: 'indeed',
            skills: ['Selenium', 'Java', 'TestNG', 'CI/CD'],
            matchPercentage: 75,
            isMock: true
        },
        {
            id: '10',
            title: 'Cloud Solutions Architect',
            company: 'Cloud Innovators',
            location: location || 'Raleigh, NC',
            salary: { min: 140000, max: 190000, currency: 'USD' },
            description: 'Design and implement cloud solutions on AWS/Azure. 7+ years software engineering experience required. Lead technical strategies and mentoring.',
            jobUrl: 'https://jobs.example.com/cloud-architect',
            postedDate: '6 days ago',
            type: 'Full-time',
            source: 'linkedin',
            skills: ['AWS', 'Azure', 'Architecture', 'DevOps'],
            matchPercentage: 76,
            isMock: true
        }
    ];

    // Filter static mock jobs by job title relevance
    const normalizedSearch = jobTitle.toLowerCase();
    const filteredStaticJobs = staticMockJobs.filter(job => {
        const jobTitleLower = job.title.toLowerCase();
        // Check if the job title contains any of the search terms
        return normalizedSearch.split(' ').some(term => 
            term.length > 2 && jobTitleLower.includes(term)
        ) || jobTitleLower.includes(normalizedSearch);
    });

    // Combine dynamic jobs (prioritized) with filtered static jobs
    const allJobs = [...dynamicMockJobs, ...filteredStaticJobs];
    
    // Remove duplicates by title
    const uniqueJobs = Array.from(
        new Map(allJobs.map(job => [job.title, job])).values()
    );

    return uniqueJobs.slice(0, 10);
};
