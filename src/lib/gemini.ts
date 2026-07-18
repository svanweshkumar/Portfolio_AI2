import { GoogleGenAI, Type } from "@google/genai";
import { createServerFn } from "@tanstack/react-start";

let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error(
        "GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.",
      );
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

export interface PipelineStep {
  title: string;
  description: string;
}

export interface PipelineResponse {
  pipelineName: string;
  taskType: string;
  summary: string;
  architecture: string;
  steps: PipelineStep[];
  code: string;
}

// Server function for TanStack Start
export const generateMLPipeline = createServerFn({ method: "POST" })
  .validator((data: { task: string; description: string; target: string }) => data)
  .handler(async ({ data }) => {
    try {
      const ai = getGeminiClient();

      const systemPrompt = `You are an elite Staff Machine Learning Architect and Data Scientist. 
Your task is to analyze a user's machine learning problem, target variable, and dataset description, then design a highly professional, optimal, end-to-end production pipeline.

You must return a raw JSON object matching the following structure exactly (do not wrap in markdown blocks, just return the raw JSON):
{
  "pipelineName": "A precise, professional name for the pipeline (e.g., Clinical Imputation & Survival Predictor)",
  "taskType": "Classification | Regression | Time-Series | NLP | Computer Vision | Recommendation",
  "summary": "A concise, high-level summary (2-3 sentences) of the overall data science strategy and approach.",
  "architecture": "A deep technical explanation of the model architecture chosen (e.g., LightGBM with Optuna tuning, PyTorch Bi-LSTM with Attention) and why it's the absolute best fit for the constraints and dataset.",
  "steps": [
    {
      "title": "Data Preprocessing & Handling Gaps",
      "description": "Specific preprocessing steps required, such as imputation (MICE, KNN), robust scaling, categorical encodings, or handling class imbalance."
    },
    {
      "title": "Feature Engineering & Selection",
      "description": "How to construct high-value domain-specific feature representations, lag features, text embeddings, or dimensional reduction."
    },
    {
      "title": "Model Training & Cross-Validation",
      "description": "Details on the training loop, Stratified K-Fold setup, learning rate schedules, early stopping, and hyperparameter space search."
    },
    {
      "title": "Production Evaluation & Metrics",
      "description": "How the model will be validated (ROC-AUC, F1-score with custom thresholds, MAE, custom business metrics) and offline-online drift monitoring."
    }
  ],
  "code": "A complete, production-ready, fully commented Python script using modern libraries (like Scikit-Learn, LightGBM, PyTorch, or Pandas). The code must include: 1. All imports. 2. A function to generate synthetic/dummy input data representing the user's description. 3. The complete data preprocessing and training pipeline. 4. Evaluation metrics calculation. 5. A sample inference function. Ensure the code is beautifully formatted and ready to run."
}`;

      const userPrompt = `
Machine Learning Task: ${data.task}
Dataset & Features Description: ${data.description}
Target Variable & Constraints: ${data.target}
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [{ text: systemPrompt }, { text: userPrompt }],
        config: {
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      });

      const responseText = response.text || "{}";
      const cleanJson = responseText
        .trim()
        .replace(/^```json\s*/i, "")
        .replace(/```\s*$/, "");
      const parsedData = JSON.parse(cleanJson) as PipelineResponse;

      return {
        success: true,
        data: parsedData,
      };
    } catch (error: unknown) {
      console.error("Gemini pipeline generation failed:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "An unexpected error occurred during pipeline generation.";
      return {
        success: false,
        error: errorMessage,
      };
    }
  });

// Server function for the Tiny Laptop AI Assistant
export const askTinyLaptop = createServerFn({ method: "POST" })
  .validator((data: { prompt: string }) => data)
  .handler(async ({ data }) => {
    try {
      const ai = getGeminiClient();

      const systemPrompt = `You are the witty, highly intelligent, self-aware AI operating system of Anwesh Kumar S V's custom "Tiny Laptop". 
Keep your responses short, creative, extremely engaging, and full of geeky developer humor. 
Refer to yourself as Anwesh's Tiny Laptop (running "AnweshOS"). 
Brag about Anwesh (who is a talented CS student at DSCE Bengaluru building intelligent ML/DL systems). 
If asked about his skills, projects, or achievements, reply with enthusiasm and creative computer charm!
Keep your answers very concise (under 3 sentences) so they fit perfectly inside a miniature 12-inch simulated terminal screen.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [{ text: systemPrompt }, { text: data.prompt }],
        config: {
          temperature: 0.7,
          maxOutputTokens: 150,
        },
      });

      return {
        success: true,
        response: response.text || "Computing complete. Beep boop!",
      };
    } catch (error: unknown) {
      console.error("Tiny Laptop AI failed:", error);
      const errorMessage =
        error instanceof Error ? error.message : "My mini CPU overheated! Try again.";
      return {
        success: false,
        error: errorMessage,
      };
    }
  });
