
export type SafetyLevel = 'safe' | 'caution' | 'unsafe';

export interface UserProfile {
  name: string;
  allergies: string[];
  religiousRestrictions: string[];
  currentHealthStatus?: string;
}

export interface Dish {
  originalName: string;
  englishName: string;
  safetyLevel: SafetyLevel;
  ingredients: string[];
  riskExplanation: string;
  modificationEn: string;
  modificationNative: string;
  healthRecommendation: string;
  price?: string;
}

export interface AnalysisResult {
  dishes: Dish[];
  detectedLanguage: string;
}

export interface HospitalInfo {
  name: string;
  address: string;
  uri: string;
}
