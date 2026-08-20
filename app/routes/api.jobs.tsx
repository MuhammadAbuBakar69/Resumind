export async function loader() {
  const jobs = [
    {
      id: 'job-frontend-1',
      title: 'Frontend Developer',
      company: 'Northstar Labs',
      location: 'Remote',
      salary: { min: 110000, max: 145000, currency: 'USD' },
      description: 'Build responsive product experiences with React, TypeScript, and modern UI tooling.',
      jobUrl: 'https://example.com/jobs/frontend-developer',
      postedDate: '2 days ago',
      type: 'Full-time',
      source: 'indeed',
      matchPercentage: 92,
      isMock: true,
    },
    {
      id: 'job-backend-1',
      title: 'Backend Engineer',
      company: 'Cloud Harbor',
      location: 'Seattle, WA',
      salary: { min: 120000, max: 165000, currency: 'USD' },
      description: 'Design APIs, workflows, and cloud services for a growing SaaS platform.',
      jobUrl: 'https://example.com/jobs/backend-engineer',
      postedDate: '4 days ago',
      type: 'Full-time',
      source: 'linkedin',
      matchPercentage: 88,
      isMock: true,
    },
    {
      id: 'job-fullstack-1',
      title: 'Full Stack Developer',
      company: 'Signal Forge',
      location: 'Austin, TX',
      salary: { min: 105000, max: 150000, currency: 'USD' },
      description: 'Ship end-to-end product features using React, Node.js, and cloud deployment workflows.',
      jobUrl: 'https://example.com/jobs/fullstack-developer',
      postedDate: '1 week ago',
      type: 'Full-time',
      source: 'glassdoor',
      matchPercentage: 86,
      isMock: true,
    },
  ];

  return Response.json({
    jobs,
    total: jobs.length,
  });
}

export async function action() {
  return Response.json({ error: 'This endpoint does not support write actions.' }, { status: 405 });
}
