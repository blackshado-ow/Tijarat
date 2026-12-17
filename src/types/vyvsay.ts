export type ConfidenceLevel = "High" | "Medium" | "Needs Validation";

export interface EvidenceItem {
  id: string;
  section: "demographics" | "competitors" | "opportunities" | "risks";
  claim: string;
  sourceTitle: string;
  sourceUrl: string;
  snippet: string;
  confidence: ConfidenceLevel;
}

export interface CompetitorItem {
  id: string;
  name: string;
  type: "Direct" | "Indirect";
  pricing: string;
  strengths: string;
  reviewPainPoints: string;
  rating: string;
}

export interface RiskStrategyItem {
  id: string;
  title: string;
  severity: "High" | "Medium" | "Low";
  risk: string;
  mitigation: string;
  confidence: ConfidenceLevel;
}

export interface ValidationChecklistItem {
  id: string;
  task: string;
  channel: string;
  done: boolean;
}

export interface ValidationPlaybook {
  interviewScript: string[];
  landingPageTest: {
    headline: string;
    subheadline: string;
    cta: string;
    targetMetric: string;
  };
  checklist: ValidationChecklistItem[];
}

export interface MarketReport {
  summary: string;
  viabilityScore: number;
  scores: {
    demand: number;
    competitionGap: number;
    purchasingPower: number;
    executionRisk: number;
  };
  capitalRequired: "Low" | "Low-Medium" | "Medium" | "High";
  demographics: {
    overview: string;
    ageGroup: string;
    incomeProfile: string;
    geoDemand: string;
    purchasingPowerNote: string;
    interests: string[];
  };
  competitors: CompetitorItem[];
  underservedOpportunities: string[];
  risksAndStrategies: RiskStrategyItem[];
  evidence: EvidenceItem[];
  validationPlaybook: ValidationPlaybook;
  aiModelUsed: string;
  dataMode: "live-hf" | "smart-fallback";
}

export interface IdeaAssumptions {
  targetLocation: string;
  pricePoint: number;
  incomeTier: "budget" | "middle" | "affluent";
  rejectedCompetitorIds: string[];
  approvedSections: Record<string, "approved" | "flagged" | "pending">;
  userNotes: Record<string, string>;
}

export interface IdeaRecord {
  id: string;
  userId: string;
  title: string;
  description: string;
  targetLocation: string;
  targetSegment: string;
  pricePoint: number;
  incomeTier: "budget" | "middle" | "affluent";
  capitalRequired: string;
  viabilityScore: number;
  demandScore: number;
  competitionGapScore: number;
  purchasingPowerScore: number;
  executionRiskScore: number;
  report: MarketReport;
  assumptions: IdeaAssumptions;
  validationChecklist: ValidationChecklistItem[];
  createdAt: string;
  updatedAt: string;
  qaCount?: number;
}

export interface QaMessageRecord {
  id: string;
  ideaId: string;
  sectionKey: string;
  sectionTitle: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}
