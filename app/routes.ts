import {type RouteConfig, index, route} from "@react-router/dev/routes";

export default [
    index("routes/home.tsx"),
    route('/auth', 'routes/auth.tsx'),
    route('/upload', 'routes/upload.tsx'),
    route('/resume/:id', 'routes/resume.tsx'),
    route('/resume-hr/:id', 'routes/resume-hr.tsx'),
    route('/resume-enhance/:id', 'routes/resume-enhance.$id.tsx'),
    route('/career-path/:id', 'routes/career-path.$id.tsx'),
    route('/about', 'routes/about.tsx'),
    route('/team', 'routes/team.tsx'),
    route('/dashboard', 'routes/dashboard.tsx'),
    route('/profile', 'routes/profile.tsx'),
    route('/pricing', 'routes/pricing.tsx'),
    route('/job/:id', 'routes/job.$id.tsx'),
    route('/demo', 'routes/demo.tsx'),
    route('/wipe', 'routes/wipe.tsx'),
    route('/api/analyze', 'routes/api.analyze.tsx'),
    route('/api/jobs', 'routes/api.jobs.tsx'),
    route('/api/career-path', 'routes/api.career-path.tsx'),
] satisfies RouteConfig;
