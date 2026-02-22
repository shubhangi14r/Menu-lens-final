
export interface DietaryPreferences {
  allergies: string[];
  religiousRestrictions: string[];
  /**
   * High‑level diet pattern, e.g. "Standard", "Vegetarian", "Vegan".
   */
  dietType: string;
  customNotes: string;
  preferredLanguage: string;
  /**
   * Free‑form status like "Healthy", "Cold", etc.
   */
  healthStatus: string;
  /**
   * Structured chronic / temporary conditions that should influence analysis.
   * Examples: "Diabetes", "High Blood Pressure", "Heart Disease",
   * "High Cholesterol", "Kidney Disease", "Lactose Intolerance",
   * "Celiac Disease", "Pregnancy Restrictions".
   */
  healthConditions?: string[];
}

export enum SafetyStatus {
  SAFE = 'SAFE',
  CAUTION = 'CAUTION',
  UNSAFE = 'UNSAFE'
}

export interface MenuItemResult {
  name: string; // Original name from menu
  translatedName?: string; // Name in user's language
  description: string; // Original description
  translatedDescription?: string; // Description in user's language
  status: SafetyStatus;
  reason: string; // Translated reason
  ingredientsToWatch?: string[];
  healthTip?: string; // Added health-specific tip
  /**
   * Short, human‑readable reasons tied to specific conditions.
   * Example entries:
   * - "Unsafe for Diabetes: High sugar content"
   * - "Caution for High Blood Pressure: Elevated sodium"
   */
  healthConcerns?: string[];
  /**
   * Simple nutrition signal used for visual bars in the UI.
   */
  nutrition?: {
    sugar: NutritionIndicatorLevel;
    sodium: NutritionIndicatorLevel;
    saturatedFat: NutritionIndicatorLevel;
  };
  /**
   * Optional AI‑suggested safer alternatives or substitutions.
   */
  safeAlternatives?: string[];
  modificationSuggestions?: string[];
  /**
   * Optional cuisine / category tags to enable search & filtering.
   */
  cuisine?: string;
  tags?: string[];
}

export interface AnalysisResponse {
  items: MenuItemResult[];
  summary: string;
  menuLanguageDetected: string;
}

// --- Types used by the new "interf" UI ---

export type SafetyLevel = 'safe' | 'caution' | 'unsafe';

export type NutritionIndicatorLevel = 'low' | 'moderate' | 'high';

export interface UserProfile {
  name: string;
  allergies: string[];
  religiousRestrictions: string[];
  currentHealthStatus?: string;
  /**
   * Chronic or temporary health conditions that should influence analysis.
   * Mirrors DietaryPreferences.healthConditions for easier mapping.
   */
  healthConditions?: string[];
  /**
   * Optional travel context – used by Travel Mode.
   */
  travelCountryCode?: string;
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
  /**
   * Copied from MenuItemResult.nutrition for UI bars.
   */
  nutrition?: {
    sugar: NutritionIndicatorLevel;
    sodium: NutritionIndicatorLevel;
    saturatedFat: NutritionIndicatorLevel;
  };
  /**
   * Copied from MenuItemResult.healthConcerns for per‑condition reasoning.
   */
  healthConcerns?: string[];
  /**
   * Optional metadata for search / discovery.
   */
  cuisine?: string;
  tags?: string[];
  safeAlternatives?: string[];
  modificationSuggestions?: string[];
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

export interface SOSAdviceResponse {
  text: string;
  hospitals: {
    maps?: { title: string; uri: string };
    web?: { title: string; uri: string };
  }[];
}
