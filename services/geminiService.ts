
import { GoogleGenAI, Type } from "@google/genai";
import { DietaryPreferences, AnalysisResponse, SOSAdviceResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeMenu = async (
  base64Image: string,
  preferences: DietaryPreferences
): Promise<AnalysisResponse> => {
  const prompt = `
    You are an expert dietary assistant and translator for the app "Menu-Lens". 
    Analyze the provided restaurant menu image based on these user parameters:
    - User Preferred Language: ${preferences.preferredLanguage}
    - Current Health Status: ${preferences.healthStatus}
    - Diet Type: ${preferences.dietType || 'Standard'}
    - Allergies: ${preferences.allergies.join(', ') || 'None'}
    - Religious Restrictions: ${preferences.religiousRestrictions.join(', ') || 'None'}
    - Chronic / temporary health conditions: ${(preferences.healthConditions || []).join(', ') || 'None'}
    - Custom Notes: ${preferences.customNotes || 'None'}

    TASKS:
    1. Detect the primary language used on the physical menu.
    2. If the menu language is NOT ${preferences.preferredLanguage}, translate the dish names and descriptions.
    3. For each menu item, do ALL of the following:
       - 'name': Original name from the menu.
       - 'translatedName': Translated name in the user's preferred language.
       - 'description': Original description.
       - 'translatedDescription': Description translated into the user's preferred language.
       - 'status': SAFE, CAUTION, or UNSAFE considering ALL allergies, religious rules and health conditions.
       - 'reason': A concise, readable explanation why the dish is safe / caution / unsafe.
       - 'healthTip': A specific tip based on the user's current health status and conditions.
       - 'healthConcerns': An array of short strings focused on *condition‑aware* reasoning, e.g.:
           "Unsafe for Diabetes: High sugar content"
           "Caution for High Blood Pressure: High sodium (salty sauce)"
           "Caution for Heart Disease: Fried, high in saturated fat"
           "Unsafe for Celiac Disease: Contains gluten from soy sauce or breading"
           "Unsafe for Lactose Intolerance: Contains cream / cheese / milk"
       - 'nutrition': Object with very rough nutrition levels based on the description only:
           - 'sugar': "low" | "moderate" | "high"
           - 'sodium': "low" | "moderate" | "high"
           - 'saturatedFat': "low" | "moderate" | "high"
       - 'safeAlternatives': When status is UNSAFE or CAUTION, propose up to 2 safer alternative dish ideas.
       - 'modificationSuggestions': When possible, suggest simple modifications the guest can request
         (e.g. "Ask for no added sugar in the sauce", "Request grilled instead of fried").

    4. Provide a high‑level 'summary' in ${preferences.preferredLanguage} that mentions how many dishes are safe,
       which main risks were found (e.g. sugar, sodium, gluten, dairy), and any important reminders.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          menuLanguageDetected: { type: Type.STRING },
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                translatedName: { type: Type.STRING },
                description: { type: Type.STRING },
                translatedDescription: { type: Type.STRING },
                status: { type: Type.STRING, enum: ['SAFE', 'CAUTION', 'UNSAFE'] },
                reason: { type: Type.STRING },
                healthTip: { type: Type.STRING },
                healthConcerns: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                nutrition: {
                  type: Type.OBJECT,
                  properties: {
                    sugar: { type: Type.STRING, enum: ['low', 'moderate', 'high'] },
                    sodium: { type: Type.STRING, enum: ['low', 'moderate', 'high'] },
                    saturatedFat: { type: Type.STRING, enum: ['low', 'moderate', 'high'] },
                  },
                },
                safeAlternatives: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                modificationSuggestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                cuisine: { type: Type.STRING },
                tags: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ['name', 'status', 'reason']
            }
          },
          summary: { type: Type.STRING }
        },
        required: ['items', 'summary', 'menuLanguageDetected']
      }
    }
  });

  return JSON.parse(response.text || '{}') as AnalysisResponse;
};

export const getSOSAdvice = async (
  location?: { lat: number; lng: number }
): Promise<SOSAdviceResponse> => {
  const locationText = location
    ? `Approximate coordinates:\n- Latitude: ${location.lat}\n- Longitude: ${location.lng}\n`
    : 'Location is unknown. Provide globally relevant guidance.\n';

  const prompt = `
You are an emergency triage assistant for food-related allergic reactions.

${locationText}

TASKS:
1. Provide short, calm, *actionable* advice for someone who may be having a reaction to food.
   - When to immediately call emergency services.
   - Quick, universal first‑aid steps that are safe to follow while waiting for help.
2. Suggest up to 3 nearby hospitals or emergency centers that are likely to be relevant for these coordinates.
   - If you are not confident about exact facilities, pick well‑known major hospitals in the nearest large city.
   - Each hospital should include:
     - maps.title and maps.uri (Google Maps link if possible)
     - web.title and web.uri (official or reputable website if possible)

Return ONLY structured JSON matching the schema. Do not include any extra keys or prose.
`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [{ text: prompt }],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING },
          hospitals: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                maps: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    uri: { type: Type.STRING },
                  },
                },
                web: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    uri: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
        required: ["text", "hospitals"],
      },
    },
  });

  return JSON.parse(response.text || '{"text": "If you suspect a severe reaction, call local emergency services immediately.", "hospitals": []}') as SOSAdviceResponse;
};

/**
 * Free‑form conversational assistant used by the floating chat panel.
 * It is health‑aware and uses the same DietaryPreferences structure as the scanner.
 */
export const askDietaryAssistant = async (
  question: string,
  preferences: DietaryPreferences
): Promise<string> => {
  const prompt = `
You are "Menu‑Lens", a calm, medically‑aware dietary safety assistant.
The user profile is:
- Allergies: ${preferences.allergies.join(', ') || 'None'}
- Religious Restrictions: ${preferences.religiousRestrictions.join(', ') || 'None'}
- Health Conditions: ${(preferences.healthConditions || []).join(', ') || 'None'}
- Current Health Status: ${preferences.healthStatus}
- Diet Type: ${preferences.dietType || 'Standard'}

TASK:
- Answer the user's question about food safety, allergies, religion, nutrition, or translations.
- Always think about:
  • Sugar for diabetes
  • Sodium for high blood pressure or kidney disease
  • Saturated fat for heart disease / high cholesterol
  • Gluten for celiac disease
  • Dairy for lactose intolerance
- Be concise, clear and professional (clinical but reassuring).
- Prefer bullet points.
- If information is uncertain, say so and give a safer fallback recommendation.

User question:
"${question}"
`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [{ text: prompt }],
    },
  });

  return (response.text || '').trim();
};
