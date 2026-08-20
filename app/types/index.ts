import { z } from "zod";

// Puter Global API Types
export interface PuterUser {
  username: string;
  email?: string;
  first_name?: string;
  last_name?: string;
}

export interface FSItem {
  id: string;
  name: string;
  path: string;
  size?: number;
  is_dir?: boolean;
}

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string | Array<{ type: string; text?: string; puter_path?: string }>;
}

export interface PuterChatOptions {
  model?: string;
  temperature?: number;
}

export interface AIResponse {
  message: {
    content: string | Array<{ text: string }>;
  };
}

export interface KVItem {
  key: string;
  value: string;
}

// Zod Validation Schemas

export const ScoreSchema = z.number().min(0).max(100);

export const TipSchema = z.object({
  type: z.enum(["good", "improve"]),
  tip: z.string(),
  explanation: z.string().optional()
});

export const MatchedSkillSchema = z.object({
  skill: z.string(),
  status: z.enum(["matched", "missing"]),
  evidence: z.string().optional(),
  sourceSection: z.string().optional(),
  confidence: z.number().min(0).max(1).optional()
});

export const ATSFeedbackSchema = z.object({
  score: ScoreSchema,
  tips: z.array(TipSchema)
});

export const DetailSectionSchema = z.object({
  score: ScoreSchema,
  tips: z.array(
    z.object({
      type: z.enum(["good", "improve"]),
      tip: z.string(),
      explanation: z.string()
    })
  )
});

export const FeedbackSchema = z.object({
  overallScore: ScoreSchema,
  ATS: ATSFeedbackSchema,
  toneAndStyle: DetailSectionSchema,
  content: DetailSectionSchema,
  structure: DetailSectionSchema,
  skills: DetailSectionSchema,
  isMock: z.boolean().optional()
});

export const HRReviewSchema = z.object({
  overallSuitability: z.string(),
  skillAlignment: z.object({
    matchedSkills: z.array(z.string()),
    missingSkills: z.array(z.string())
  }),
  experienceReview: z.string(),
  suggestions: z.array(z.string()),
  roleFitScore: ScoreSchema,
  isMock: z.boolean().optional()
});

export const ImprovedResumeSchema = z.object({
  summary: z.string(),
  skills: z.array(z.string()),
  experience: z.string(),
  education: z.string(),
  estimatedScore: ScoreSchema,
  isMock: z.boolean().optional()
});

export const CareerPathRoadmapItemSchema = z.object({
  phase: z.string(),
  actions: z.array(z.string()),
  outcome: z.string(),
});

export const CareerPathWeeklyPlanItemSchema = z.object({
  focus: z.string(),
  tasks: z.array(z.string()),
  hours: z.number().min(1).max(40),
});

export const CareerPathPlanSchema = z.object({
  targetRole: z.string().min(1).max(120),
  currentStage: z.string().min(1).max(60),
  strengths: z.array(z.string().min(1)).min(1),
  gapSummary: z.string().min(1),
  roadmap: z.array(CareerPathRoadmapItemSchema).min(1),
  weeklyPlan: z.array(CareerPathWeeklyPlanItemSchema).min(1),
  learningPriorities: z.array(z.string().min(1)).min(1),
  projectIdeas: z.array(z.string().min(1)).min(1),
  nextMilestone: z.string().min(1),
});

export type Feedback = z.infer<typeof FeedbackSchema>;
export type HRReview = z.infer<typeof HRReviewSchema>;
export type ImprovedResume = z.infer<typeof ImprovedResumeSchema>;
export type CareerPathPlan = z.infer<typeof CareerPathPlanSchema>;
export type Tip = z.infer<typeof TipSchema>;
export type MatchedSkill = z.infer<typeof MatchedSkillSchema>;

export interface Resume {
  id: string;
  companyName: string;
  jobTitle: string;
  imagePath: string;
  resumePath: string;
  feedback: Feedback | null;
  hrReview?: HRReview | null;
  improvedResume?: ImprovedResume | null;
  userId?: string;
  createdAt?: string;
  isMock?: boolean;
}

export interface ResumeData {
  id: string;
  resumePath: string;
  imagePath: string;
  companyName: string;
  jobTitle: string;
  jobDescription: string;
  feedback?: Feedback | null;
  hrReview?: HRReview | null;
  improvedResume?: ImprovedResume | null;
  userId?: string;
  createdAt?: string;
  isMock?: boolean;
}

