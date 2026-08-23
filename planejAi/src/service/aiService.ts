interface GeminiResponse {
  candidates: {
    content: {
      parts: { text: string }[];
    };
  }[];
}

export interface InsightData {
  feasibility: {
    status: "viable" | "needs_adjustment" | "unfeasible";
    content: string;
  };
  diagnosis: {
    content: string;
  };
  suggestions: {
    items: string[];
  };
  extraIncome: {
    items: string[];
  };
  investment: {
    items: string[];
  };
  motivation: {
    content: string;
  };
}

const API_KEY = String(import.meta.env.VITE_GEMINI_API_KEY);
const MODEL_NAME = "gemini-flash-latest";
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${API_KEY}`;
const MAX_RETRIES_ON_503 = 3;
const BASE_RETRY_DELAY_MS = 700;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const callGeminiAPI = async (prompt: string) => {
  for (let attempt = 0; attempt < MAX_RETRIES_ON_503; attempt += 1) {
    const response = await fetch(GEMINI_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    if (response.ok) {
      return (await response.json()) as GeminiResponse;
    }

    const isRetryable503 =
      response.status === 503 && attempt < MAX_RETRIES_ON_503 - 1;

    if (isRetryable503) {
      const delayMs = BASE_RETRY_DELAY_MS * 2 ** attempt;
      await wait(delayMs);
      continue;
    }

    throw new Error(`Erro na requisição: ${response.status}`);
  }

  throw new Error("Erro inesperado ao consultar o serviço de IA.");
};

export const getInsight = async (prompt: string) => {
  const response = await callGeminiAPI(prompt);
  const json = response.candidates[0].content.parts[0].text;
  return JSON.parse(json) as InsightData;
};
