import { Link, useNavigate, useParams } from "react-router";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { usePuterStore } from "~/lib/puter";
import { findResourceEntryById, getUserResourceKey, safeJsonParse } from "~/lib/security";
import { CareerPathPlanSchema, type CareerPathPlan, type ResumeData } from "~/types";

export const meta = () => ([
  { title: "Resumind | Career Intelligence" },
  { name: "description", content: "A career roadmap generated from your resume evidence" },
]);

const CareerPathPage = () => {
  const { id } = useParams();
  const { auth, isLoading, kv, ai } = usePuterStore();
  const navigate = useNavigate();
  const [resume, setResume] = useState<ResumeData | null>(null);
  const [plan, setPlan] = useState<CareerPathPlan | null>(null);
  const [status, setStatus] = useState<"loading" | "generating" | "ready" | "error">("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLoading && !auth.isAuthenticated) navigate(`/auth?next=/career-path/${id}`);
  }, [auth.isAuthenticated, id, isLoading, navigate]);

  useEffect(() => {
    if (isLoading || !auth.isAuthenticated || !id) return;
    let cancelled = false;

    const loadCareerPath = async () => {
      try {
        const rawResume = await withTimeout(
          findResourceEntryById(kv, auth.user?.username, "resume", id),
          10000,
          "Resume lookup timed out. Please refresh and try again.",
        );
        const parsedResume = safeJsonParse<ResumeData>(rawResume);
        if (!parsedResume.success) throw new Error("Resume profile not found.");

        const currentResume = parsedResume.value;
        setResume(currentResume);
        const cached = await withTimeout(
          kv.get(getUserResourceKey(auth.user?.username, "career-path", id)),
          8000,
          "Career path storage timed out. Please refresh and try again.",
        );
        const cachedPlan = safeJsonParse<CareerPathPlan>(cached);
        if (cachedPlan.success) {
          setPlan(cachedPlan.value);
          setStatus("ready");
          return;
        }

        setStatus("generating");
        const prompt = `You are a senior career strategist. Build a realistic career plan only from the candidate evidence provided. Never invent employers, skills, years, certifications, or achievements. Return JSON only with this exact shape: {"targetRole":"string","currentStage":"string","strengths":["string"],"gapSummary":"string","roadmap":[{"phase":"string","actions":["string"],"outcome":"string"}],"weeklyPlan":[{"focus":"string","tasks":["string"],"hours":number}],"learningPriorities":["string"],"projectIdeas":["string"],"nextMilestone":"string"}. Use 3 roadmap phases, 4 weekly plan items, 3-5 strengths, 3-5 learning priorities, and 2-3 project ideas. Keep all claims tied to the CV and review data.

CANDIDATE PROFILE:
Target role: ${currentResume.jobTitle || "Not provided"}
Company: ${currentResume.companyName || "Not provided"}
Job description: ${currentResume.jobDescription || "Not provided"}
Overall score: ${currentResume.feedback?.overallScore ?? "Not scored"}/100
ATS score: ${currentResume.feedback?.ATS?.score ?? "Not scored"}/100
ATS feedback: ${JSON.stringify(currentResume.feedback?.ATS?.tips || [])}
Content feedback: ${JSON.stringify(currentResume.feedback?.content?.tips || [])}
Skills feedback: ${JSON.stringify(currentResume.feedback?.skills?.tips || [])}
Structure feedback: ${JSON.stringify(currentResume.feedback?.structure?.tips || [])}
Resume evidence: uploaded resume from the user's file.

Return only valid JSON.`;

        const response = await ai.chat(prompt);
        const content = typeof response?.message?.content === "string"
          ? response.message.content
          : Array.isArray(response?.message?.content)
            ? response.message.content.map((part: any) => part.text || "").join(" ")
            : "";

        if (!content.trim()) {
          throw new Error("The AI service returned no career plan.");
        }

        const jsonMatch = content.match(/\{[\s\S]*\}/);
        const parsedContent = JSON.parse(jsonMatch ? jsonMatch[0] : content);
        const parsedCareerPlan = CareerPathPlanSchema.safeParse(parsedContent);
        if (!parsedCareerPlan.success) {
          throw new Error("The AI service returned an invalid career plan.");
        }

        await withTimeout(
          kv.set(getUserResourceKey(auth.user?.username, "career-path", id), JSON.stringify(parsedCareerPlan.data)),
          8000,
          "Career plan was generated but could not be saved. Please try again.",
        );
        if (!cancelled) {
          setPlan(parsedCareerPlan.data);
          setStatus("ready");
        }
      } catch (generationError) {
        if (!cancelled) {
          setError(generationError instanceof Error ? generationError.message : "Career path generation failed.");
          setStatus("error");
        }
      }
    };

    loadCareerPath();
    return () => { cancelled = true; };
  }, [auth.isAuthenticated, auth.user?.username, id, isLoading, kv]);

  const backLink = id ? `/resume/${id}` : "/";
  if (status === "loading" || status === "generating") {
    return <PageShell backLink={backLink}><span className="pill">Career Intelligence</span><h1 className="hero-title">Building your career path</h1><p className="hero-copy">{status === "generating" ? `Reading ${resume?.jobTitle || "your target role"} evidence and turning it into a practical roadmap...` : "Loading your resume profile..."}</p><div className="mt-10 h-2 overflow-hidden rounded-full bg-indigo-100"><div className="h-full w-2/3 animate-pulse rounded-full bg-indigo-600" /></div></PageShell>;
  }

  if (status === "error" || !plan) {
    return <PageShell backLink={backLink}><span className="pill bg-red-100 text-red-700">Career Intelligence unavailable</span><h1 className="hero-title">We could not build this path yet.</h1><p className="hero-copy">{error}</p><Link to={backLink} className="button">Return to Resume</Link></PageShell>;
  }

  return <PageShell backLink={backLink}>
    <span className="pill">Career Intelligence</span>
    <h1 className="hero-title">Your path to {plan.targetRole}</h1>
    <p className="hero-copy">{plan.gapSummary}</p>
    <div className="mt-10 grid gap-4 md:grid-cols-3">
      <Metric label="Current stage" value={plan.currentStage} tone="indigo" />
      <Metric label="Resume score" value={`${resume?.feedback?.overallScore ?? "Not scored"}/100`} tone="blue" />
      <Metric label="Next milestone" value={plan.nextMilestone} tone="emerald" />
    </div>
    <div className="mt-12 grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
      <section><h2 className="section-title">Growth roadmap</h2><div className="mt-5 space-y-4">{plan.roadmap.map((phase) => <article key={phase.phase} className="border-l-4 border-indigo-500 bg-gray-50 p-5"><h3 className="text-lg font-bold text-gray-900">{phase.phase}</h3><ul className="mt-3 space-y-2 text-gray-600">{phase.actions.map((action) => <li key={action}>• {action}</li>)}</ul><p className="mt-4 font-semibold text-indigo-700">Outcome: {phase.outcome}</p></article>)}</div></section>
      <section><h2 className="section-title">This week</h2><div className="mt-5 space-y-3">{plan.weeklyPlan.map((item) => <article key={item.focus} className="rounded-2xl border border-gray-200 p-5"><div className="flex items-start justify-between gap-3"><h3 className="font-bold text-gray-900">{item.focus}</h3><span className="shrink-0 text-sm font-semibold text-indigo-600">{item.hours}h</span></div><ul className="mt-3 space-y-2 text-sm text-gray-600">{item.tasks.map((task) => <li key={task}>• {task}</li>)}</ul></article>)}</div></section>
    </div>
    <div className="mt-12 grid gap-8 border-t border-gray-200 pt-10 md:grid-cols-3"><List title="Your strengths" items={plan.strengths} /><List title="Priority skills" items={plan.learningPriorities} /><List title="Proof projects" items={plan.projectIdeas} /></div>
  </PageShell>;
};

const withTimeout = async <T,>(promise: Promise<T>, milliseconds: number, message: string): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), milliseconds);
  });

  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
};

const PageShell = ({ backLink, children }: { backLink: string; children: ReactNode }) => <main className="min-h-screen bg-[url('/images/bg-main.svg')] bg-cover py-10"><div className="max-w-5xl mx-auto px-4"><Link to={backLink} className="mb-8 inline-flex font-semibold text-indigo-600">← Back to Resume</Link><section className="rounded-3xl bg-white p-8 shadow-xl md:p-14">{children}</section></div></main>;
const Metric = ({ label, value, tone }: { label: string; value: string; tone: "indigo" | "blue" | "emerald" }) => <div className={`rounded-2xl p-6 ${tone === "indigo" ? "bg-indigo-50" : tone === "blue" ? "bg-blue-50" : "bg-emerald-50"}`}><p className="text-sm font-semibold text-gray-600">{label}</p><p className="mt-2 text-xl font-bold text-gray-900">{value}</p></div>;
const List = ({ title, items }: { title: string; items: string[] }) => <div><h2 className="font-bold text-gray-900">{title}</h2><ul className="mt-3 space-y-2 text-gray-600">{items.map((item) => <li key={item}>• {item}</li>)}</ul></div>;

export default CareerPathPage;
