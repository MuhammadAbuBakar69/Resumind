import { CareerPathPlanSchema } from "~/types";

const getApiKey = () => process.env.NVIDIA_API_KEY || process.env.api_key || import.meta.env.NVIDIA_API_KEY || import.meta.env.api_key;
const getModel = () => process.env.NVIDIA_MODEL || import.meta.env.NVIDIA_MODEL || "meta/llama-3.3-70b-instruct";

const jsonResponse = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });

export async function action({ request }: { request: Request }) {
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const apiKey = getApiKey();
  if (!apiKey) {
    return jsonResponse({ error: "Career path AI is not configured. Add NVIDIA_API_KEY to a local .env file and restart the dev server." }, 503);
  }

  try {
    const body = await request.json();
    const resume = body?.resume;
    if (!resume || typeof resume !== "object" || !resume.id) {
      return jsonResponse({ error: "A valid resume profile is required." }, 400);
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: getModel(),
          temperature: 0.2,
          max_tokens: 1000,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content: `You are a senior career strategist. Build a realistic career plan only from the candidate evidence provided. Never invent employers, skills, years, certifications, or achievements. Return JSON only with this shape: {"targetRole":"string","currentStage":"string","strengths":["string"],"gapSummary":"string","roadmap":[{"phase":"string","actions":["string"],"outcome":"string"}],"weeklyPlan":[{"focus":"string","tasks":["string"],"hours":number}],"learningPriorities":["string"],"projectIdeas":["string"],"nextMilestone":"string"}. Use 3 roadmap phases, 4 weekly plan items, 3-5 strengths, 3-5 learning priorities, and 2-3 project ideas. Keep all claims tied to the CV and review data.`,
            },
            {
              role: "user",
              content: JSON.stringify({
                candidateProfile: {
                  id: resume.id,
                  targetRole: resume.jobTitle,
                  targetCompany: resume.companyName,
                  jobDescription: resume.jobDescription,
                  atsScore: resume.feedback?.ATS?.score,
                  overallScore: resume.feedback?.overallScore,
                  resumeEvidence: resume.resumeEvidence,
                  strengths: resume.feedback?.skills?.tips,
                  gaps: [
                    ...(resume.feedback?.ATS?.tips || []),
                    ...(resume.feedback?.content?.tips || []),
                    ...(resume.feedback?.skills?.tips || []),
                  ],
                },
              }),
            },
          ],
        }),
      });

      if (!response.ok) {
        const details = await response.text();
        console.error("NVIDIA career path API error:", response.status, details);
        let providerCode = "";
        try {
          providerCode = JSON.parse(details)?.error?.code || "";
        } catch {
          // Keep the provider response private if it is not valid JSON.
        }

        const isQuotaError = providerCode === "insufficient_quota";
        return jsonResponse(
          {
            error: response.status === 401
              ? "Invalid NVIDIA API key. Create a new NVIDIA key at build.nvidia.com and replace NVIDIA_API_KEY in .env."
              : response.status === 403
                ? "NVIDIA denied access to this model. Check the model is enabled for your NVIDIA account."
                : isQuotaError
              ? "Your NVIDIA API account has no remaining quota. Check your NVIDIA account limits, then try again."
              : response.status === 429
                ? "NVIDIA is rate-limiting requests. Wait a moment and try again."
                : "Career path generation failed.",
          },
          response.status === 429 ? 429 : 502,
        );
      }

      const result = await response.json();
      const content = result.choices?.[0]?.message?.content;
      if (typeof content !== "string") {
        return jsonResponse({ error: "The AI service returned no career plan." }, 502);
      }

      const parsed = CareerPathPlanSchema.safeParse(JSON.parse(content));
      if (!parsed.success) {
        console.error("Invalid career path response:", parsed.error.flatten());
        return jsonResponse({ error: "The AI service returned an invalid career plan." }, 502);
      }

      return jsonResponse({ plan: parsed.data });
    } finally {
      clearTimeout(timeout);
    }
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return jsonResponse({ error: "Career path generation timed out. Please try again." }, 504);
    }

    console.error("Career path request failed:", error);
    return jsonResponse({ error: "Unable to generate career path right now." }, 500);
  }
}
