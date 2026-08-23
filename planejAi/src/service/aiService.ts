interface GeminiResponse {
  candidates: {
    content: {
      parts: { text: string }[];
    };
  }[];
}

export class AIServiceError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "AIServiceError";
    this.status = status;
  }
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
const MODEL_CANDIDATES = ["gemini-flash-latest", "gemini-1.5-flash-latest"];
const MAX_RETRIES_ON_503 = 3;
const BASE_RETRY_DELAY_MS = 700;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const buildGeminiApiUrl = (modelName: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${API_KEY}`;

const callGeminiAPI = async (prompt: string) => {
  let latestStatus: number | undefined;

  for (const modelName of MODEL_CANDIDATES) {
    const apiUrl = buildGeminiApiUrl(modelName);

    for (let attempt = 0; attempt < MAX_RETRIES_ON_503; attempt += 1) {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      });

      if (response.ok) {
        return (await response.json()) as GeminiResponse;
      }

      latestStatus = response.status;

      const isRetryable503 =
        response.status === 503 && attempt < MAX_RETRIES_ON_503 - 1;

      if (isRetryable503) {
        const delayMs = BASE_RETRY_DELAY_MS * 2 ** attempt;
        await wait(delayMs);
        continue;
      }

      if (response.status !== 503) {
        throw new AIServiceError(
          `Erro na requisição: ${response.status}`,
          response.status,
        );
      }
    }
  }

  if (latestStatus === 503) {
    throw new AIServiceError(
      "Serviço de IA temporariamente indisponível (503).",
      503,
    );
  }

  throw new AIServiceError("Erro inesperado ao consultar o serviço de IA.");
};

const extractGeminiText = (response: GeminiResponse) => {
  const text = response.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text || typeof text !== "string") {
    throw new AIServiceError("Resposta inválida recebida da IA.");
  }

  return text;
};

export const getInsight = async (prompt: string) => {
  const response = await callGeminiAPI(prompt);
  const json = extractGeminiText(response);
  return JSON.parse(json) as InsightData;
};

export const getChatAnswer = async (prompt: string) => {
  const response = await callGeminiAPI(prompt);
  return extractGeminiText(response);
};
