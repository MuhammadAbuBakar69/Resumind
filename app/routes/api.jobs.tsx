import type { LoaderFunctionArgs } from "react-router";

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
const RAPIDAPI_HOST = "jsearch.p.rapidapi.com";

function buildJobSearchQuery(jobTitle: string, location?: string): string {
  const sanitizedTitle = jobTitle.trim();
  const title = sanitizedTitle || "software engineer";
  const base = `${title}${location ? ` in ${location}` : ""}`;
  return base;
}

export async function loader({ request }: LoaderFunctionArgs) {
  try {
    const url = new URL(request.url);
    const jobTitle = (url.searchParams.get("jobTitle") ?? "software engineer").trim();
    const location = url.searchParams.get("location")?.trim() || undefined;
    const limitParam = Number(url.searchParams.get("limit") ?? "5");
    const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 10) : 5;

    if (!jobTitle) {
      return Response.json({ error: "Job title is required." }, { status: 400 });
    }

    if (!RAPIDAPI_KEY) {
      return Response.json(
        { error: "Job search is not configured on the server. Add RAPIDAPI_KEY to the environment." },
        { status: 503 }
      );
    }

    const query = buildJobSearchQuery(jobTitle, location);
    const apiUrl = `https://jsearch.p.rapidapi.com/search?query=${encodeURIComponent(query)}&page=1&num_pages=1&country=us`;

    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "x-rapidapi-key": RAPIDAPI_KEY,
        "x-rapidapi-host": RAPIDAPI_HOST,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(12000),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error("RapidAPI job search failed:", response.status, text);
      return Response.json(
        { error: "Job search request failed. Please try again later." },
        { status: response.status >= 500 ? 502 : 400 }
      );
    }

    const payload = await response.json();
    const rawJobs = Array.isArray(payload?.data) ? payload.data : [];

    const jobs = rawJobs
      .map((job: any, index: number) => {
        const title = typeof job?.job_title === "string" ? job.job_title : "";
        const company = typeof job?.employer_name === "string" ? job.employer_name : "Unknown";
        const description = typeof job?.job_description === "string" ? job.job_description : "";
        const locationText = typeof job?.job_city === "string" && typeof job?.job_state === "string"
          ? `${job.job_city}, ${job.job_state}`
          : typeof job?.job_country === "string"
            ? job.job_country
            : "Not specified";

        if (!title && !company && !description) {
          return null;
        }

        return {
          id: job?.job_id || `rapidapi-${index}-${Date.now()}`,
          title,
          company,
          location: locationText,
          description,
          jobUrl: job?.job_apply_link || job?.job_google_link || "",
          postedDate: typeof job?.job_posted_at_datetime_utc === "string" ? job.job_posted_at_datetime_utc : "Recently",
          type: typeof job?.job_employment_type === "string" ? job.job_employment_type : "Full-time",
          salary: Number.isFinite(Number(job?.job_min_salary)) || Number.isFinite(Number(job?.job_max_salary))
            ? {
                min: Number(job?.job_min_salary ?? 0),
                max: Number(job?.job_max_salary ?? 0),
                currency: typeof job?.job_salary_currency === "string" ? job.job_salary_currency : "USD",
              }
            : undefined,
          source: "indeed",
          isMock: false,
        };
      })
      .filter(Boolean)
      .slice(0, limit);

    return Response.json({ jobs });
  } catch (error) {
    console.error("Server-side job search failed:", error);
    return Response.json({ error: "Job search failed due to an unexpected server error." }, { status: 500 });
  }
}
