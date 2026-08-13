# Job Recommendations Feature

## Overview
After users analyze their resume and get a score, the application now shows relevant job opportunities from multiple job boards. This helps users find positions that match their skills and job title.

## Setup Instructions

### 1. Get API Keys

#### Indeed API
1. Visit: https://opensource.indeedeng.io/api-portal/
2. Sign up or log in
3. Create a new application
4. Copy your API key
5. Add to `.env` file as `VITE_INDEED_API_KEY`

#### LinkedIn API
1. Visit: https://www.linkedin.com/developers/apps
2. Create a new app
3. Request access to the Jobs API
4. Copy your access token
5. Add to `.env` file as `VITE_LINKEDIN_API_KEY`

#### Glassdoor API
1. Visit: https://www.glassdoor.com/api
2. Register your application
3. Copy your API key
4. Add to `.env` file as `VITE_GLASSDOOR_API_KEY`

### 2. Update Environment Variables

Add the following to your `.env` file:

```env
VITE_INDEED_API_KEY=your_indeed_api_key
VITE_LINKEDIN_API_KEY=your_linkedin_api_key
VITE_GLASSDOOR_API_KEY=your_glassdoor_api_key
```

### 3. Restart the Application

```bash
npm run dev
```

## Features

### Job Matching
- Search multiple job boards simultaneously
- Filter by job title, location, and date posted
- Show up to 5 most relevant positions

### Match Percentage
- Calculates how well each job matches the user's skills
- Color-coded (Green: 80%+, Yellow: 60-79%, Orange: <60%)
- Based on resume skills and job requirements

### Job Details Displayed
- Job title and company name
- Location
- Salary range (if available)
- Job type (Full-time, Part-time, Contract, etc.)
- Job description preview
- Posted date
- Source (Indeed, LinkedIn, Glassdoor)
- Direct link to apply

## How It Works

1. User uploads resume and selects job title and description
2. App analyzes resume and generates score
3. On the review page, "Similar Job Opportunities" section appears
4. Component searches multiple job boards for positions matching the job title
5. Results are deduplicated and sorted by relevance
6. Match percentage is calculated based on resume skills
7. User can click "View Job" to apply directly

## API Response Format

### Indeed API Response
```json
{
  "results": [
    {
      "jobkey": "unique-id",
      "jobtitle": "Software Engineer",
      "company": "Tech Company",
      "formattedLocationFull": "San Francisco, CA",
      "snippet": "Job description...",
      "url": "https://indeed.com/...",
      "formattedRelativeTime": "1 hour ago",
      "jobtype": "Full-time"
    }
  ]
}
```

### LinkedIn API Response
```json
{
  "elements": [
    {
      "id": "unique-id",
      "title": "Senior Software Engineer",
      "companyDetails": { "name": "Tech Company" },
      "location": "New York, NY",
      "description": "Job description...",
      "trackingUrn": "https://linkedin.com/...",
      "listedAt": 1234567890,
      "employmentStatus": ["FULL_TIME"]
    }
  ]
}
```

### Glassdoor API Response
```json
{
  "response": [
    {
      "jobListingId": "unique-id",
      "jobTitle": "Product Manager",
      "employer": "Tech Company",
      "location": "Boston, MA",
      "salary": { "min": 100000, "max": 150000 },
      "jobDescription": "Job description...",
      "jobLink": "https://glassdoor.com/...",
      "postedDate": "2024-11-26"
    }
  ]
}
```

## Troubleshooting

### No Jobs Showing
1. Check if API keys are properly added to `.env`
2. Verify API keys are still valid (they may expire)
3. Check browser console for error messages
4. Ensure job title is not too specific

### "Failed to load job recommendations"
1. One or more API keys are invalid
2. API rate limits may have been exceeded
3. Network connection issue
4. Check .env file is properly formatted

### CORS Errors
Some job board APIs may have CORS restrictions. In this case:
1. Create a backend proxy endpoint
2. Update job search functions to use proxy
3. See comments in `jobApi.ts` for details

## Customization

### Change Number of Jobs Displayed
Edit `JobRecommendations.tsx`:
```typescript
const results = await searchJobs({
    jobTitle,
    location,
    limit: 10,  // Change this number
});
```

### Change Job Sources
Edit resume page or component:
```typescript
<JobRecommendations 
    jobTitle={feedback.jobTitle}
    sources={['indeed', 'glassdoor']}  // Remove or add sources
/>
```

### Customize Match Percentage Calculation
Edit `jobApi.ts` `calculateMatchPercentage()` function to use your own scoring logic.

## Future Enhancements

- [ ] Save favorite jobs
- [ ] Email job alerts
- [ ] Auto-apply to jobs
- [ ] Job comparison feature
- [ ] Salary negotiation insights
- [ ] Company reviews integration (Glassdoor, Blind)
- [ ] Interview preparation tips based on job requirements
- [ ] Skill gap analysis between resume and job requirements

## Support

For issues with specific job board APIs, visit their official documentation:
- Indeed: https://opensource.indeedeng.io/api-portal/
- LinkedIn: https://docs.microsoft.com/en-us/linkedin/shared/api-reference/api-reference-v2
- Glassdoor: https://www.glassdoor.com/api/documentation
