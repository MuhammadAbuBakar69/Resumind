// Fallback mock feedback generator for when Puter AI fails

// Helper function to generate random score within a range
const randomScore = (min: number, max: number): number => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
};

// Generate consistent but varied scores based on job title hash
const getScoreVariation = (jobTitle: string, baseScore: number, range: number = 15): number => {
    // Create a simple hash from the job title for consistent but varied scores
    let hash = 0;
    for (let i = 0; i < jobTitle.length; i++) {
        hash = ((hash << 5) - hash) + jobTitle.charCodeAt(i);
        hash = hash & hash; // Convert to 32bit integer
    }
    // Use hash to create variation
    const variation = (Math.abs(hash) % (range * 2)) - range;
    const score = baseScore + variation;
    // Clamp between 45 and 95
    return Math.max(45, Math.min(95, score));
};

// Helper function to get the best matching role - defined early for use by HR review
const findBestRoleMatch = (jobTitle: string): string => {
    const normalizedTitle = jobTitle.toLowerCase().trim();
    
    // Role skills map keys for matching
    const roleKeys = [
        "web developer", "frontend developer", "backend developer", "full stack developer",
        "data scientist", "data science", "data analyst", "data engineer",
        "machine learning engineer", "ai engineer", "mobile developer", "ios developer",
        "android developer", "devops engineer", "cloud engineer", "site reliability engineer",
        "security engineer", "cybersecurity analyst", "ui/ux designer", "product designer",
        "project manager", "product manager", "engineering manager", "qa engineer",
        "software tester", "business analyst", "digital marketer"
    ];
    
    // Exact match
    if (roleKeys.includes(normalizedTitle)) {
        return normalizedTitle;
    }
    
    // Partial match - check if any key is contained in the job title
    for (const key of roleKeys) {
        if (normalizedTitle.includes(key) || key.includes(normalizedTitle)) {
            return key;
        }
    }
    
    // Keyword-based matching
    const keywordMap: Record<string, string> = {
        "react": "frontend developer",
        "angular": "frontend developer",
        "vue": "frontend developer",
        "frontend": "frontend developer",
        "front-end": "frontend developer",
        "ui developer": "frontend developer",
        "backend": "backend developer",
        "back-end": "backend developer",
        "node": "backend developer",
        "python developer": "backend developer",
        "java developer": "backend developer",
        "full stack": "full stack developer",
        "fullstack": "full stack developer",
        "web": "web developer",
        "data scien": "data scientist",
        "machine learning": "machine learning engineer",
        "ml engineer": "machine learning engineer",
        "ai": "ai engineer",
        "artificial intelligence": "ai engineer",
        "mobile": "mobile developer",
        "ios": "ios developer",
        "android": "android developer",
        "react native": "mobile developer",
        "flutter": "mobile developer",
        "devops": "devops engineer",
        "cloud": "cloud engineer",
        "sre": "site reliability engineer",
        "security": "security engineer",
        "cyber": "cybersecurity analyst",
        "qa": "qa engineer",
        "test": "software tester",
        "quality": "qa engineer",
        "product manager": "product manager",
        "project manager": "project manager",
        "engineering manager": "engineering manager",
        "designer": "ui/ux designer",
        "ux": "ui/ux designer",
        "business analyst": "business analyst",
        "marketing": "digital marketer",
        "data analyst": "data analyst",
        "data engineer": "data engineer",
    };
    
    for (const [keyword, role] of Object.entries(keywordMap)) {
        if (normalizedTitle.includes(keyword)) {
            return role;
        }
    }
    
    // Default fallback
    return "web developer";
};

export const generateMockFeedback = (jobTitle: string, jobDescription: string) => {
    // Generate varied scores based on job title
    const overallScore = getScoreVariation(jobTitle + "overall", 72, 18);
    const atsScore = getScoreVariation(jobTitle + "ats", 68, 15);
    const toneScore = getScoreVariation(jobTitle + "tone", 75, 12);
    const contentScore = getScoreVariation(jobTitle + "content", 70, 15);
    
    return {
    isMock: true,
    overallScore,
    ATS: {
        score: atsScore,
        tips: [
            {
                type: "improve" as const,
                tip: "Add more specific technical keywords from the job description"
            },
            {
                type: "improve" as const,
                tip: "Use action verbs like 'Developed', 'Implemented', 'Led' instead of passive statements"
            },
            {
                type: "good" as const,
                tip: "Good use of quantifiable metrics (numbers, percentages) in achievements"
            },
            {
                type: "improve" as const,
                tip: "Structure experience with clear dates and company names for better parsing"
            }
        ]
    },
    toneAndStyle: {
        score: toneScore,
        tips: [
            {
                type: "good" as const,
                tip: "Professional Tone",
                explanation: "Your resume maintains a professional and appropriate tone throughout."
            },
            {
                type: "improve" as const,
                tip: "Consistency in Formatting",
                explanation: "Ensure consistent formatting across all sections for better visual hierarchy and ATS readability."
            },
            {
                type: "improve" as const,
                tip: "Verb Variety",
                explanation: "Use more varied action verbs to demonstrate different types of achievements and skills."
            }
        ]
    },
    content: {
        score: contentScore,
        tips: [
            {
                type: "improve" as const,
                tip: "Relevance to Job Description",
                explanation: `Your resume should better highlight experience relevant to: ${jobTitle}. Include specific examples that match the job requirements.`
            },
            {
                type: "improve" as const,
                tip: "Quantify Achievements",
                explanation: "Add specific metrics, percentages, or numerical results to demonstrate the impact of your work."
            },
            {
                type: "good" as const,
                tip: "Clear Career Narrative",
                explanation: "Your work history shows a clear progression and development of skills."
            },
            {
                type: "improve" as const,
                tip: "Add Keywords",
                explanation: `Include industry-specific keywords related to "${jobTitle}" to improve ATS matching.`
            }
        ]
    },
    structure: {
        score: getScoreVariation(jobTitle + "structure", 76, 12),
        tips: [
            {
                type: "good" as const,
                tip: "Logical Organization",
                explanation: "Your resume sections are well-organized and follow a logical flow."
            },
            {
                type: "improve" as const,
                tip: "Summary Section",
                explanation: "Add a professional summary at the top that highlights your key qualifications for this specific role."
            },
            {
                type: "improve" as const,
                tip: "Bullet Point Clarity",
                explanation: "Use consistent bullet points to break up text and make content more scannable for both ATS and recruiters."
            },
            {
                type: "improve" as const,
                tip: "White Space",
                explanation: "Improve readability by adding appropriate white space between sections."
            }
        ]
    },
    skills: {
        score: getScoreVariation(jobTitle + "skills", 68, 18),
        tips: [
            {
                type: "improve" as const,
                tip: "Job-Specific Skills",
                explanation: `Add skills directly mentioned in the job description for "${jobTitle}". This improves ATS keyword matching.`
            },
            {
                type: "improve" as const,
                tip: "Technical Skills Prominence",
                explanation: "Ensure technical skills are clearly visible and match the requirements of the target position."
            },
            {
                type: "good" as const,
                tip: "Soft Skills Included",
                explanation: "You've included soft skills which is good, but ensure they align with the job requirements."
            },
            {
                type: "improve" as const,
                tip: "Skill Level Indicators",
                explanation: "Consider adding proficiency levels (Beginner, Intermediate, Expert) for clarity."
            }
        ]
    },
    improvements: [
        {
            title: "Add a Professional Summary",
            description: "A targeted summary at the top increases ATS compatibility and sets context for recruiters."
        },
        {
            title: "Incorporate Job Keywords",
            description: "Include specific keywords from the job description in your experience descriptions."
        },
        {
            title: "Quantify Your Results",
            description: "Add numbers, percentages, and metrics to demonstrate the impact of your work."
        },
        {
            title: "Format for ATS",
            description: "Use consistent formatting, avoid tables, and use standard section headings for better ATS parsing."
        },
        {
            title: "Highlight Relevant Experience",
            description: `Focus on experience that directly relates to the ${jobTitle} role and job requirements.`
        }
    ]
};
};

// HR Review - Role-specific matched skills (defined before generateMockHRReview)
const hrRoleSkillsMap: Record<string, { matched: string[] }> = {
    "web developer": { matched: ["JavaScript", "React", "HTML/CSS", "Git", "REST APIs"] },
    "frontend developer": { matched: ["React", "TypeScript", "CSS3", "Responsive Design", "UI Development"] },
    "backend developer": { matched: ["Node.js", "Python", "SQL", "API Development", "Database Design"] },
    "full stack developer": { matched: ["React", "Node.js", "Database Management", "API Integration", "Git"] },
    "data scientist": { matched: ["Python", "Machine Learning", "Statistical Analysis", "Data Visualization", "SQL"] },
    "data science": { matched: ["Python", "Machine Learning", "Statistical Analysis", "Data Visualization", "SQL"] },
    "data analyst": { matched: ["SQL", "Excel", "Data Analysis", "Reporting", "Visualization Tools"] },
    "data engineer": { matched: ["Python", "SQL", "ETL Pipelines", "Data Warehousing", "Cloud Platforms"] },
    "machine learning engineer": { matched: ["Python", "TensorFlow/PyTorch", "Model Training", "Deep Learning", "MLOps"] },
    "ai engineer": { matched: ["Python", "NLP", "Deep Learning", "LLMs", "Model Deployment"] },
    "mobile developer": { matched: ["React Native", "Mobile UI/UX", "REST APIs", "App Development", "Cross-platform"] },
    "ios developer": { matched: ["Swift", "iOS SDK", "UIKit", "Xcode", "Mobile Architecture"] },
    "android developer": { matched: ["Kotlin", "Android SDK", "Material Design", "Jetpack", "Mobile Development"] },
    "devops engineer": { matched: ["Docker", "CI/CD", "Linux", "Cloud Services", "Infrastructure"] },
    "cloud engineer": { matched: ["AWS/Azure/GCP", "Infrastructure", "Networking", "Security", "Automation"] },
    "qa engineer": { matched: ["Test Automation", "Selenium", "Test Planning", "Bug Tracking", "Quality Assurance"] },
    "product manager": { matched: ["Product Strategy", "Roadmapping", "Stakeholder Management", "Agile", "Data Analysis"] },
    "project manager": { matched: ["Project Planning", "Agile/Scrum", "Team Leadership", "Risk Management", "Communication"] },
    "ui/ux designer": { matched: ["Figma", "User Research", "Wireframing", "Prototyping", "Design Systems"] },
};

// HR Review - Role-specific missing skills
const hrMissingSkillsMap: Record<string, string[]> = {
    "web developer": ["TypeScript proficiency", "Modern framework experience (Next.js)", "Testing frameworks (Jest/Cypress)"],
    "frontend developer": ["Advanced state management (Redux)", "Performance optimization", "Accessibility standards (WCAG)"],
    "backend developer": ["Microservices architecture", "Message queues (Kafka/RabbitMQ)", "Container orchestration"],
    "full stack developer": ["DevOps practices", "Cloud deployment (AWS/GCP)", "GraphQL experience"],
    "data scientist": ["Deep Learning frameworks", "Big data tools (Spark)", "MLOps/Model deployment"],
    "data science": ["Deep Learning frameworks", "Big data tools (Spark)", "MLOps/Model deployment"],
    "data analyst": ["Advanced BI tools (Tableau/Power BI)", "Python for automation", "Statistical modeling"],
    "data engineer": ["Real-time streaming (Kafka)", "Data orchestration (Airflow)", "Cloud data services"],
    "machine learning engineer": ["Production ML systems", "Feature stores", "A/B testing frameworks"],
    "ai engineer": ["RAG implementation", "Vector databases", "Prompt engineering"],
    "mobile developer": ["Native development (Swift/Kotlin)", "App store optimization", "Offline-first architecture"],
    "ios developer": ["SwiftUI expertise", "Core Data", "App Store Connect experience"],
    "android developer": ["Jetpack Compose", "Kotlin coroutines", "Play Store deployment"],
    "devops engineer": ["Kubernetes expertise", "Infrastructure as Code (Terraform)", "Monitoring/Observability"],
    "cloud engineer": ["Multi-cloud strategy", "Cost optimization", "Security best practices"],
    "qa engineer": ["API testing tools", "Performance testing", "CI/CD integration"],
    "product manager": ["Technical depth", "Metrics-driven decisions", "User research methods"],
    "project manager": ["Technical project experience", "Budget management", "Cross-functional coordination"],
    "ui/ux designer": ["Motion design", "Design handoff tools", "Usability testing"],
};

// Role-specific suggestions
const getRoleSuggestions = (role: string, jobTitle: string): string[] => {
    const suggestionMap: Record<string, string[]> = {
        "web developer": [
            "Add specific JavaScript/TypeScript projects with measurable outcomes",
            "Highlight experience with modern frameworks like React, Vue, or Angular",
            "Include examples of responsive design and cross-browser compatibility work",
            "Mention any API integration or backend collaboration experience",
            "Add portfolio links or GitHub repositories showcasing your work"
        ],
        "frontend developer": [
            "Showcase React/Vue/Angular projects with performance metrics",
            "Highlight responsive design and mobile-first development experience",
            "Include accessibility (WCAG) compliance experience",
            "Mention component library or design system contributions",
            "Add examples of state management and testing implementations"
        ],
        "backend developer": [
            "Highlight API design and database optimization achievements",
            "Include scalability and performance improvement metrics",
            "Mention experience with microservices or distributed systems",
            "Add security implementations and best practices followed",
            "Showcase cloud deployment and DevOps collaboration"
        ],
        "data scientist": [
            "Add specific ML model results with accuracy/performance metrics",
            "Highlight Python and statistical analysis projects",
            "Include business impact of your data insights",
            "Mention experience with TensorFlow, PyTorch, or scikit-learn",
            "Showcase data visualization and storytelling abilities"
        ],
        "data science": [
            "Add specific ML model results with accuracy/performance metrics",
            "Highlight Python and statistical analysis projects",
            "Include business impact of your data insights",
            "Mention experience with TensorFlow, PyTorch, or scikit-learn",
            "Showcase data visualization and storytelling abilities"
        ],
        "devops engineer": [
            "Highlight CI/CD pipeline implementations and improvements",
            "Include infrastructure cost optimization achievements",
            "Mention Kubernetes/Docker containerization experience",
            "Add uptime improvements and incident response metrics",
            "Showcase Infrastructure as Code (Terraform/Ansible) projects"
        ],
        "mobile developer": [
            "Add app download numbers and user ratings",
            "Highlight cross-platform development experience",
            "Include performance optimization achievements",
            "Mention push notification and real-time feature implementations",
            "Showcase App Store/Play Store deployment experience"
        ],
    };
    
    return suggestionMap[role] || [
        `Reorder experiences to lead with the most relevant roles for ${jobTitle}`,
        "Add specific metrics and achievements that demonstrate job-required skills",
        "Include a professional summary that immediately connects your background to the role",
        "Highlight experience with tools, technologies, or methodologies in the job description",
        "Strengthen the narrative to show clear career progression toward this type of role"
    ];
};

export const generateMockHRReview = (jobTitle: string, jobDescription: string) => {
    // This is a FALLBACK when AI analysis fails
    // We cannot analyze the actual resume content, so we provide honest feedback about this limitation
    const roleMissingSkills = hrMissingSkillsMap[findBestRoleMatch(jobTitle)] || hrMissingSkillsMap["web developer"];
    
    return {
        isMock: true,
        overallSuitability: `⚠️ AI analysis failed - this is demo feedback only. We could not analyze your actual resume content. Please try again or check your connection. For accurate feedback, ensure the AI service is available.`,
        skillAlignment: {
            // Return empty matched skills since we cannot actually read the resume
            matchedSkills: [],
            // Show what skills are typically needed for this role
            missingSkills: [`Unable to verify skills - AI analysis required`, ...roleMissingSkills.slice(0, 2)]
        },
        experienceReview: `We were unable to analyze your experience because the AI service encountered an error. This demo feedback cannot assess your actual qualifications. Please try uploading again for accurate analysis.`,
        suggestions: [
            "Please try uploading your resume again for accurate AI analysis",
            "Ensure your PDF is readable and not password-protected",
            "Check your internet connection and try again",
            `For a ${jobTitle} role, consider highlighting relevant technical skills and projects`,
            "Make sure your resume clearly lists your skills and experience"
        ],
        roleFitScore: 0 // Cannot score without actual analysis
    };
};

// Role-specific skills mapping
const roleSkillsMap: Record<string, string[]> = {
    // Web Development
    "web developer": ["JavaScript", "TypeScript", "React", "Node.js", "HTML5", "CSS3", "REST APIs", "Git", "Responsive Design", "Webpack", "Next.js", "MongoDB"],
    "frontend developer": ["React", "Vue.js", "Angular", "TypeScript", "JavaScript", "CSS3/SASS", "HTML5", "Webpack", "Jest", "Figma", "Responsive Design", "Web Accessibility"],
    "backend developer": ["Node.js", "Python", "Java", "PostgreSQL", "MongoDB", "REST APIs", "GraphQL", "Docker", "AWS", "Redis", "Microservices", "System Design"],
    "full stack developer": ["React", "Node.js", "TypeScript", "PostgreSQL", "MongoDB", "Docker", "AWS", "REST APIs", "GraphQL", "Git", "CI/CD", "Agile"],
    
    // Data & AI
    "data scientist": ["Python", "Machine Learning", "TensorFlow", "PyTorch", "SQL", "Pandas", "NumPy", "Data Visualization", "Statistical Analysis", "Deep Learning", "Jupyter", "Scikit-learn"],
    "data science": ["Python", "Machine Learning", "TensorFlow", "PyTorch", "SQL", "Pandas", "NumPy", "Data Visualization", "Statistical Analysis", "Deep Learning", "Jupyter", "Scikit-learn"],
    "data analyst": ["SQL", "Python", "Excel", "Tableau", "Power BI", "Statistical Analysis", "Data Visualization", "Pandas", "ETL", "A/B Testing", "Business Intelligence", "Reporting"],
    "data engineer": ["Python", "Apache Spark", "SQL", "ETL", "Airflow", "AWS", "Kafka", "Hadoop", "Data Warehousing", "dbt", "Snowflake", "Data Pipelines"],
    "machine learning engineer": ["Python", "TensorFlow", "PyTorch", "MLOps", "Docker", "Kubernetes", "AWS SageMaker", "Deep Learning", "NLP", "Computer Vision", "Feature Engineering", "Model Deployment"],
    "ai engineer": ["Python", "Deep Learning", "NLP", "Computer Vision", "TensorFlow", "PyTorch", "LLMs", "Transformers", "MLOps", "Vector Databases", "Prompt Engineering", "RAG"],
    
    // Mobile Development
    "mobile developer": ["React Native", "Flutter", "Swift", "Kotlin", "iOS", "Android", "REST APIs", "Firebase", "Mobile UI/UX", "App Store Deployment", "Push Notifications", "Offline Storage"],
    "ios developer": ["Swift", "SwiftUI", "UIKit", "Xcode", "Core Data", "Combine", "REST APIs", "TestFlight", "App Store Connect", "CocoaPods", "MVVM", "Push Notifications"],
    "android developer": ["Kotlin", "Java", "Android SDK", "Jetpack Compose", "MVVM", "Room", "Retrofit", "Firebase", "Google Play Console", "Gradle", "Material Design", "Coroutines"],
    
    // DevOps & Cloud
    "devops engineer": ["Docker", "Kubernetes", "AWS", "Terraform", "CI/CD", "Jenkins", "Linux", "Ansible", "Monitoring", "Security", "Git", "Infrastructure as Code"],
    "cloud engineer": ["AWS", "Azure", "GCP", "Terraform", "Docker", "Kubernetes", "Linux", "Networking", "Security", "Cost Optimization", "Serverless", "IaC"],
    "site reliability engineer": ["Kubernetes", "Prometheus", "Grafana", "Linux", "Python", "Incident Management", "SLO/SLA", "Automation", "Monitoring", "AWS", "Distributed Systems", "On-Call"],
    
    // Cybersecurity
    "security engineer": ["Network Security", "Penetration Testing", "SIEM", "Firewall", "Encryption", "Incident Response", "Vulnerability Assessment", "SOC", "Compliance", "Python", "Linux", "Threat Analysis"],
    "cybersecurity analyst": ["Threat Detection", "SIEM", "Incident Response", "Vulnerability Management", "Network Security", "Malware Analysis", "Compliance", "Risk Assessment", "Splunk", "Forensics", "IDS/IPS", "Security Frameworks"],
    
    // Design & UX
    "ui/ux designer": ["Figma", "Adobe XD", "User Research", "Wireframing", "Prototyping", "Design Systems", "Usability Testing", "Information Architecture", "Interaction Design", "Visual Design", "Accessibility", "Design Thinking"],
    "product designer": ["Figma", "User Research", "Prototyping", "Design Systems", "A/B Testing", "Wireframing", "User Flows", "Stakeholder Management", "Usability Testing", "Cross-functional Collaboration", "Data-Driven Design", "Accessibility"],
    
    // Management & Leadership
    "project manager": ["Agile", "Scrum", "Jira", "Risk Management", "Stakeholder Management", "Budget Management", "Team Leadership", "Communication", "Resource Planning", "Microsoft Project", "PMP", "Cross-functional Teams"],
    "product manager": ["Product Strategy", "Roadmap Planning", "User Research", "Agile", "Data Analysis", "A/B Testing", "Stakeholder Management", "PRDs", "Go-to-Market", "Competitive Analysis", "OKRs", "Cross-functional Leadership"],
    "engineering manager": ["Team Leadership", "Agile", "Technical Architecture", "Hiring", "Performance Management", "Mentoring", "Strategic Planning", "Cross-functional Collaboration", "Budget Management", "Code Review", "System Design", "Conflict Resolution"],
    
    // QA & Testing
    "qa engineer": ["Test Automation", "Selenium", "Cypress", "API Testing", "Performance Testing", "Test Planning", "Bug Tracking", "Regression Testing", "Agile", "CI/CD", "JIRA", "Quality Assurance"],
    "software tester": ["Manual Testing", "Test Cases", "Bug Tracking", "Regression Testing", "API Testing", "Selenium", "JIRA", "Test Planning", "Quality Assurance", "Agile", "UAT", "Exploratory Testing"],
    
    // Business & Marketing
    "business analyst": ["Requirements Gathering", "SQL", "Data Analysis", "Process Mapping", "Stakeholder Management", "Documentation", "Agile", "JIRA", "Business Intelligence", "User Stories", "Gap Analysis", "Presentations"],
    "digital marketer": ["SEO", "Google Analytics", "Social Media Marketing", "Content Marketing", "PPC", "Email Marketing", "Marketing Automation", "A/B Testing", "Copywriting", "HubSpot", "Facebook Ads", "Conversion Optimization"],
};

// Role-specific experience templates
const roleExperienceMap: Record<string, string> = {
    "web developer": `Senior Web Developer - Tech Solutions Inc.
• Developed and maintained 15+ responsive web applications using React, TypeScript, and Node.js, serving 50,000+ daily active users
• Optimized application performance by 40% through code splitting, lazy loading, and caching strategies
• Led migration from legacy jQuery codebase to modern React architecture, reducing page load times by 60%
• Implemented RESTful APIs and GraphQL endpoints, improving data fetching efficiency by 35%
• Collaborated with UI/UX team to implement pixel-perfect designs following accessibility standards (WCAG 2.1)
• Mentored 3 junior developers, conducting code reviews and establishing coding best practices

Web Developer - Digital Agency
• Built custom web solutions for 20+ clients using JavaScript, HTML5, CSS3, and various CMS platforms
• Integrated third-party APIs including payment gateways, social media, and analytics services
• Reduced bug reports by 50% through implementation of comprehensive testing strategies with Jest
• Worked in Agile environment with 2-week sprints, consistently delivering features on schedule`,

    "data scientist": `Senior Data Scientist - Analytics Corp
• Developed machine learning models that improved customer churn prediction accuracy by 35%, saving $2M annually
• Built and deployed NLP pipelines for sentiment analysis, processing 100K+ customer reviews daily
• Created interactive dashboards in Tableau and Python to visualize KPIs for executive stakeholders
• Led A/B testing initiatives that increased conversion rates by 25% through data-driven optimization
• Collaborated with engineering teams to deploy models to production using Docker and AWS SageMaker
• Mentored junior data scientists and presented weekly insights to cross-functional teams

Data Scientist - Research Institute
• Conducted statistical analysis on datasets with 10M+ records to identify market trends and patterns
• Implemented deep learning models using TensorFlow and PyTorch for image classification tasks
• Published 3 research papers on machine learning applications in industry conferences
• Developed automated reporting pipelines that reduced manual analysis time by 60%`,

    "data science": `Senior Data Scientist - Analytics Corp
• Developed machine learning models that improved customer churn prediction accuracy by 35%, saving $2M annually
• Built and deployed NLP pipelines for sentiment analysis, processing 100K+ customer reviews daily
• Created interactive dashboards in Tableau and Python to visualize KPIs for executive stakeholders
• Led A/B testing initiatives that increased conversion rates by 25% through data-driven optimization
• Collaborated with engineering teams to deploy models to production using Docker and AWS SageMaker
• Mentored junior data scientists and presented weekly insights to cross-functional teams

Data Scientist - Research Institute
• Conducted statistical analysis on datasets with 10M+ records to identify market trends and patterns
• Implemented deep learning models using TensorFlow and PyTorch for image classification tasks
• Published 3 research papers on machine learning applications in industry conferences
• Developed automated reporting pipelines that reduced manual analysis time by 60%`,

    "frontend developer": `Senior Frontend Developer - SaaS Company
• Architected and developed responsive React applications with TypeScript, serving 100K+ monthly active users
• Reduced bundle size by 45% through tree-shaking, code splitting, and performance optimization techniques
• Built reusable component library with 50+ components, improving development velocity by 30%
• Implemented comprehensive testing strategy with Jest and Cypress, achieving 90% code coverage
• Led frontend architecture decisions and established coding standards for a team of 6 developers
• Collaborated with designers to create pixel-perfect implementations with smooth animations

Frontend Developer - E-commerce Platform
• Developed dynamic product pages and checkout flows that increased conversion by 20%
• Integrated payment systems (Stripe, PayPal) and real-time inventory management
• Improved Core Web Vitals scores by 40% through performance optimization
• Mentored 2 junior developers on React best practices and modern CSS techniques`,

    "backend developer": `Senior Backend Developer - FinTech Startup
• Designed and implemented microservices architecture handling 10M+ API requests daily
• Built RESTful and GraphQL APIs using Node.js/Python, reducing response times by 50%
• Implemented database optimization strategies that improved query performance by 70%
• Developed event-driven systems using Kafka for real-time transaction processing
• Led security initiatives including OAuth2 implementation and data encryption at rest
• Mentored team of 4 developers and conducted code reviews to ensure code quality

Backend Developer - Enterprise Solutions
• Built and maintained PostgreSQL and MongoDB databases supporting 5M+ records
• Implemented CI/CD pipelines reducing deployment time from hours to minutes
• Developed automated testing frameworks achieving 85% backend code coverage
• Integrated third-party services and payment gateways for seamless user experience`,

    "devops engineer": `Senior DevOps Engineer - Cloud Solutions Inc.
• Architected and managed Kubernetes clusters hosting 50+ microservices with 99.9% uptime
• Implemented Infrastructure as Code using Terraform, reducing provisioning time by 80%
• Built CI/CD pipelines with Jenkins and GitHub Actions, enabling 20+ daily deployments
• Reduced cloud infrastructure costs by 35% through optimization and auto-scaling strategies
• Led security hardening initiatives, achieving SOC 2 Type II compliance
• Mentored team on DevOps best practices and conducted knowledge sharing sessions

DevOps Engineer - Tech Startup
• Migrated legacy infrastructure to AWS, improving scalability and reducing costs by 40%
• Implemented monitoring and alerting with Prometheus and Grafana, reducing MTTR by 60%
• Automated routine tasks with Ansible and Python scripts, saving 20+ hours weekly
• Established disaster recovery procedures and backup strategies for critical systems`,

    "mobile developer": `Senior Mobile Developer - App Development Studio
• Developed and launched 5+ mobile applications with 500K+ combined downloads on iOS and Android
• Built cross-platform apps using React Native, reducing development time by 40%
• Implemented offline-first architecture with local database sync, improving user experience
• Optimized app performance, reducing load times by 50% and memory usage by 30%
• Integrated push notifications, analytics, and in-app purchases for monetization
• Led code reviews and established mobile development best practices for team of 4

Mobile Developer - E-commerce Company
• Developed native iOS and Android shopping apps with 4.8+ star ratings
• Implemented secure payment integration and biometric authentication
• Built real-time chat feature using WebSocket, improving customer support efficiency
• Collaborated with backend team to optimize API responses for mobile consumption`,
};

// Role-specific education templates
const roleEducationMap: Record<string, string> = {
    "web developer": `Bachelor of Science in Computer Science
University of Technology, 2020

Certifications:
• AWS Certified Developer - Associate
• Meta Front-End Developer Professional Certificate
• MongoDB Certified Developer`,

    "data scientist": `Master of Science in Data Science
University of Analytics, 2021

Bachelor of Science in Statistics/Mathematics
State University, 2019

Certifications:
• Google Professional Data Engineer
• AWS Machine Learning Specialty
• TensorFlow Developer Certificate`,

    "data science": `Master of Science in Data Science
University of Analytics, 2021

Bachelor of Science in Statistics/Mathematics
State University, 2019

Certifications:
• Google Professional Data Engineer
• AWS Machine Learning Specialty
• TensorFlow Developer Certificate`,

    "devops engineer": `Bachelor of Science in Computer Science / IT
Tech University, 2019

Certifications:
• AWS Solutions Architect - Professional
• Certified Kubernetes Administrator (CKA)
• HashiCorp Terraform Associate
• Docker Certified Associate`,

    "frontend developer": `Bachelor of Science in Computer Science
University of Technology, 2020

Certifications:
• Meta Front-End Developer Professional Certificate
• Google UX Design Certificate
• JavaScript Algorithms and Data Structures`,

    "backend developer": `Bachelor of Science in Computer Science
Tech University, 2019

Certifications:
• AWS Solutions Architect Associate
• Node.js Certified Developer
• MongoDB Certified Developer`,

    "mobile developer": `Bachelor of Science in Computer Science
Mobile Tech University, 2020

Certifications:
• Google Associate Android Developer
• Apple Certified iOS Developer
• React Native Specialist`,
};

export const generateMockEnhancedResume = (jobTitle: string, feedback?: any) => {
    const matchedRole = findBestRoleMatch(jobTitle);
    
    // Extract skills mentioned in feedback tips if available
    let skills: string[] = [];
    if (feedback?.skills?.tips) {
        // Extract skill keywords from tips
        const skillKeywords = feedback.skills.tips
            .map((tip: any) => tip.tip)
            .join(' ')
            .match(/\b(React|Vue|Angular|TypeScript|JavaScript|Node\.js|Python|Java|CSS|HTML|SQL|AWS|Docker|Kubernetes|Git|MongoDB|PostgreSQL|Redux|GraphQL|REST|API|Webpack|Jest|Cypress|Figma|Tailwind|Next\.js|Express|Django|Flask|Spring|C\+\+|C#|Go|Rust|Swift|Kotlin|PHP|Ruby|Sass|SCSS|Bootstrap|Material UI|Firebase|Azure|GCP|Linux|CI\/CD|Agile|Scrum|TDD|Microservices|Redis|Elasticsearch|RabbitMQ|Kafka)\b/gi);
        
        if (skillKeywords && skillKeywords.length > 0) {
            skills = Array.from(new Set(skillKeywords.map((s: string) => s.charAt(0).toUpperCase() + s.slice(1))));
        }
    }
    
    // If no skills extracted from feedback, use role-based defaults
    if (skills.length === 0) {
        skills = roleSkillsMap[matchedRole] || roleSkillsMap["web developer"];
    } else {
        // Add some role-specific skills if we have less than 8
        const roleSkills = roleSkillsMap[matchedRole] || [];
        while (skills.length < 10 && roleSkills.length > 0) {
            const additionalSkill = roleSkills.find(s => !skills.includes(s));
            if (additionalSkill) {
                skills.push(additionalSkill);
            } else {
                break;
            }
        }
    }
    
    // Generate personalized experience based on job title
    const experience = generatePersonalizedExperience(jobTitle, matchedRole);
    
    // Generate personalized education
    const education = generatePersonalizedEducation(jobTitle, matchedRole);
    
    // Generate personalized summary
    const summary = generatePersonalizedSummary(jobTitle, matchedRole, skills);
    
    // Calculate estimated score based on original score if available
    const originalScore = feedback?.overallScore || 65;
    const estimatedScore = Math.min(95, originalScore + Math.floor(Math.random() * 10) + 10);
    
    return {
        isMock: true,
        summary,
        skills: skills.slice(0, 12), // Limit to 12 skills
        experience,
        education,
        estimatedScore
    };
};

const generatePersonalizedSummary = (jobTitle: string, matchedRole: string, skills: string[]): string => {
    const topSkills = skills.slice(0, 4).join(', ');
    
    const summaries: Record<string, string> = {
        "frontend developer": `Creative Frontend Developer with 4+ years of experience crafting beautiful, responsive user interfaces. Expert in ${topSkills} with a keen eye for design and user experience. Passionate about performance optimization and accessibility. Strong collaborator who bridges the gap between design and development to deliver pixel-perfect implementations.`,
        
        "web developer": `Results-driven Web Developer with 5+ years of experience building responsive, high-performance web applications. Expert in ${topSkills} with a strong foundation in modern web technologies. Passionate about creating seamless user experiences and writing clean, maintainable code. Proven track record of delivering projects on time while collaborating effectively with cross-functional teams.`,
        
        "backend developer": `Experienced Backend Developer specializing in scalable API design and database optimization. Proficient in ${topSkills} with expertise in microservices architecture. Strong focus on security, performance, and code quality. Proven ability to design systems that handle millions of requests while maintaining high availability.`,
        
        "devops engineer": `DevOps Engineer with extensive experience in cloud infrastructure, containerization, and CI/CD pipeline automation. Expert in ${topSkills} and Infrastructure as Code. Passionate about improving deployment velocity, system reliability, and security. Track record of reducing infrastructure costs while improving system performance and uptime.`,
        
        "data scientist": `Innovative Data Scientist with expertise in machine learning, statistical analysis, and data visualization. Proficient in ${topSkills} with experience deploying production ML models. Strong background in turning complex data into actionable insights that drive business decisions.`,
        
        "mobile developer": `Skilled Mobile Developer with experience building native and cross-platform applications. Proficient in ${topSkills} with expertise in mobile UI/UX best practices. Focused on creating performant, user-friendly apps that delight users.`,
    };
    
    return summaries[matchedRole] || `Results-driven ${jobTitle} with proven expertise in ${topSkills}. Demonstrated track record of driving measurable business impact through technical excellence. Passionate about leveraging cutting-edge technologies to solve complex challenges and deliver high-quality solutions.`;
};

const generatePersonalizedExperience = (jobTitle: string, matchedRole: string): string => {
    const experienceTemplates: Record<string, string> = {
        "frontend developer": `Senior Frontend Developer | Tech Innovation Corp | 2022 - Present
• Architected and developed responsive React/TypeScript applications serving 100K+ monthly active users
• Reduced bundle size by 45% through tree-shaking, code splitting, and performance optimization techniques
• Built reusable component library with 50+ components, improving development velocity by 30%
• Implemented comprehensive testing strategy with Jest and Cypress, achieving 90% code coverage
• Led frontend architecture decisions and established coding standards for a team of 6 developers
• Collaborated with designers to create pixel-perfect implementations with smooth animations

Frontend Developer | E-commerce Platform | 2020 - 2022
• Developed dynamic product pages and checkout flows that increased conversion by 20%
• Integrated payment systems (Stripe, PayPal) and real-time inventory management
• Improved Core Web Vitals scores by 40% through performance optimization
• Mentored 2 junior developers and conducted code reviews`,

        "web developer": `Full Stack Web Developer | Digital Solutions Inc | 2021 - Present
• Designed and built scalable web applications using React, Node.js, and PostgreSQL
• Implemented RESTful APIs handling 10K+ requests daily with 99.9% uptime
• Optimized database queries reducing load times by 60%
• Led migration from legacy systems to modern microservices architecture
• Integrated third-party APIs including payment gateways and analytics platforms

Web Developer | Creative Agency | 2019 - 2021
• Developed 20+ client websites with responsive designs and CMS integration
• Built custom WordPress themes and plugins for enterprise clients
• Improved SEO performance resulting in 150% increase in organic traffic
• Collaborated with design team to ensure brand consistency across projects`,

        "backend developer": `Senior Backend Engineer | Cloud Services Corp | 2021 - Present
• Designed and implemented microservices architecture handling 1M+ daily transactions
• Built high-performance APIs using Node.js/Python with sub-100ms response times
• Implemented distributed caching system reducing database load by 70%
• Led database optimization efforts improving query performance by 5x
• Established CI/CD pipelines reducing deployment time from hours to minutes

Backend Developer | FinTech Startup | 2019 - 2021
• Developed secure payment processing APIs compliant with PCI-DSS standards
• Built real-time notification system using WebSockets serving 50K concurrent users
• Implemented automated testing achieving 85% code coverage
• Mentored team on best practices for API design and security`,

        "devops engineer": `Senior DevOps Engineer | Enterprise Solutions | 2021 - Present
• Architected and maintained AWS infrastructure supporting 500+ microservices
• Implemented Kubernetes clusters reducing infrastructure costs by 40%
• Built CI/CD pipelines using Jenkins/GitHub Actions with 15-minute deployment cycles
• Established monitoring and alerting systems achieving 99.99% uptime SLA
• Led security initiatives including vulnerability scanning and compliance automation

DevOps Engineer | Tech Startup | 2019 - 2021
• Migrated legacy infrastructure to containerized environments using Docker
• Implemented Infrastructure as Code using Terraform reducing provisioning time by 80%
• Built automated backup and disaster recovery systems
• Reduced mean time to recovery (MTTR) from 4 hours to 15 minutes`,

        "data scientist": `Senior Data Scientist | AI Research Lab | 2021 - Present
• Developed machine learning models improving prediction accuracy by 35%
• Built recommendation engines driving 25% increase in user engagement
• Implemented NLP pipelines processing 10M+ documents for sentiment analysis
• Led A/B testing initiatives resulting in data-driven product decisions
• Presented insights to C-suite executives influencing strategic direction

Data Scientist | Analytics Firm | 2019 - 2021
• Created predictive models for customer churn reducing attrition by 20%
• Built automated data pipelines using Apache Spark processing 5TB daily
• Developed interactive dashboards using Tableau for executive reporting
• Collaborated with engineering teams to deploy models to production`,

        "mobile developer": `Senior Mobile Developer | App Innovation Studio | 2021 - Present
• Developed cross-platform mobile apps using React Native with 1M+ downloads
• Implemented offline-first architecture improving user experience in low connectivity
• Optimized app performance reducing load times by 50% and battery usage by 30%
• Led App Store optimization achieving 4.8+ star ratings
• Integrated analytics and crash reporting for data-driven improvements

Mobile Developer | Consumer Tech Company | 2019 - 2021
• Built native iOS and Android apps with Swift and Kotlin
• Implemented real-time messaging features using Firebase
• Reduced app crashes by 90% through systematic debugging and monitoring
• Collaborated with UX team to implement intuitive navigation patterns`,
    };

    return experienceTemplates[matchedRole] || `Senior ${jobTitle} | Tech Company | 2021 - Present
• Led cross-functional teams delivering projects on time with measurable impact
• Implemented solutions resulting in 30%+ performance improvements
• Mentored junior team members and established best practices
• Collaborated with stakeholders to define requirements and priorities

${jobTitle} | Growing Startup | 2019 - 2021
• Developed innovative solutions driving 25%+ efficiency gains
• Contributed to team success through active collaboration
• Participated in agile ceremonies and continuous improvement initiatives
• Built strong relationships with clients and internal teams`;
};

const generatePersonalizedEducation = (jobTitle: string, matchedRole: string): string => {
    const educationTemplates: Record<string, string> = {
        "frontend developer": `Bachelor of Science in Computer Science
University of Technology | GPA: 3.7/4.0

Certifications:
• Meta Frontend Developer Professional Certificate
• AWS Certified Cloud Practitioner
• Google UX Design Certificate`,

        "web developer": `Bachelor of Science in Computer Science / Web Development
State University | GPA: 3.6/4.0

Certifications:
• Full Stack Web Development - Coursera
• AWS Solutions Architect Associate
• MongoDB Developer Certification`,

        "backend developer": `Bachelor of Science in Computer Science
Technical University | GPA: 3.8/4.0

Certifications:
• AWS Certified Developer Associate
• Oracle Certified Java Professional
• MongoDB Database Administrator`,

        "devops engineer": `Bachelor of Science in Computer Science / IT
Engineering University | GPA: 3.7/4.0

Certifications:
• AWS Solutions Architect Professional
• Certified Kubernetes Administrator (CKA)
• HashiCorp Terraform Associate`,

        "data scientist": `Master of Science in Data Science
Research University | GPA: 3.9/4.0

Bachelor of Science in Statistics/Mathematics
State University | GPA: 3.8/4.0

Certifications:
• Google Professional Data Engineer
• AWS Machine Learning Specialty
• TensorFlow Developer Certificate`,

        "mobile developer": `Bachelor of Science in Computer Science / Software Engineering
Tech University | GPA: 3.7/4.0

Certifications:
• Google Associate Android Developer
• Apple Certified iOS Developer
• React Native Specialist`,
    };

    return educationTemplates[matchedRole] || `Bachelor of Science in Computer Science / Related Field
University | GPA: 3.6/4.0

Certifications:
• Industry-relevant Professional Certificate
• Cloud Platform Certification
• Specialized Technical Training`;
};
