export type UserRole = "freelancer" | "business";

export type SkillType =
  | "Graphic Design"
  | "Web Development"
  | "Content Writing"
  | "Social Media"
  | "Video Editing";

export type CityName = "Jaipur" | "Bengaluru" | "Pune";

export type FreelancerTab = "dashboard" | "skill-test" | "the-nest" | "portfolio" | "take-flight";
export type BusinessTab = "dashboard" | "post-project" | "browse-talent" | "messages";

export interface Certificate {
  id: string;
  freelancerName: string;
  skill: SkillType;
  score: number;
  issuedDate: string;
}

export interface PracticeBrief {
  id: string;
  skill: SkillType;
  title: string;
  clientName: string;
  businessName: string;
  businessType: string;
  budget: number;
  deadline: string;
  requirements: string[];
  revisionTwist: string;
  openingMessage: string;
  quickReplies: string[];
}

export interface ChatMessage {
  id: string;
  sender: "client" | "freelancer";
  content: string;
  timestamp: string;
}

export interface PracticeEvaluation {
  communicationScore: number;
  qualityScore: number;
  timelinessScore: number;
  overallScore: number;
  deliverableTitle: string;
  summary: string;
  strengths: string[];
  improvements: string[];
  clientQuote: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  skill: SkillType;
  businessName: string;
  clientName: string;
  neighborhood: string;
  city: CityName;
  completedDate: string;
  isAiVerified: boolean;
  communicationScore: number;
  qualityScore: number;
  timelinessScore: number;
  overallScore: number;
  summary: string;
  clientQuote: string;
  strengths: string[];
  coverImage?: string;
}

export interface FreelancerProfile {
  id: string;
  name: string;
  email: string;
  schoolOrBio: string;
  city: CityName;
  area: string;
  primarySkill: SkillType;
  startingPrice: number;
  certificates: Certificate[];
  portfolio: PortfolioItem[];
  completedLocalJobs: number;
  earnings: number;
  isCurrentUser?: boolean;
}

export interface LocalProject {
  id: string;
  title: string;
  description: string;
  businessName: string;
  businessOwner: string;
  skill: SkillType;
  budgetMin: number;
  budgetMax: number;
  deadline: string;
  city: CityName;
  area: string;
  postedAt: string;
  status: "open" | "hired";
  isPostedByCurrentUser?: boolean;
}

export interface ProjectApplication {
  id: string;
  projectId: string;
  freelancerId: string;
  freelancerName: string;
  freelancerArea: string;
  freelancerCity: CityName;
  freelancerSkill: SkillType;
  freelancerTrustScore: number;
  pitch: string;
  proposedRate: number;
  appliedAt: string;
  status: "pending" | "hired" | "declined";
}

export interface DirectOffer {
  id: string;
  projectId?: string;
  projectTitle: string;
  businessName: string;
  freelancerId: string;
  freelancerName: string;
  amount: number;
  note: string;
  sentAt: string;
  status: "pending" | "accepted";
}

export interface MessageThread {
  id: string;
  freelancerId: string;
  freelancerName: string;
  freelancerArea: string;
  freelancerCity: CityName;
  freelancerSkill: SkillType;
  businessName: string;
  messages: Array<{
    id: string;
    sender: "business" | "freelancer";
    text: string;
    time: string;
  }>;
}

export interface ActiveSession {
  role: UserRole;
  name: string;
  businessName: string;
  email: string;
  city: CityName;
  area: string;
  primarySkill: SkillType;
}

export interface SkillQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}
