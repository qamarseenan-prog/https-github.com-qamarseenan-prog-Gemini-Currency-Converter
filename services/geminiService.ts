import { GoogleGenAI, Type } from "@google/genai";
import { ConversionRate, TrendData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = "gemini-2.5-flash";

export const getExchangeRate = async (from: string, to: string): Promise<ConversionRate> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `What is the current estimated exchange rate from 1 ${from} to ${to}? Return a JSON object.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rate: {
              type: Type.NUMBER,
              description: "The exchange rate value (how much 1 unit of 'from' currency buys in 'to' currency).",
            },
            lastUpdated: {
              type: Type.STRING,
              description: "A readable date string of when this rate was approximately valid.",
            },
            note: {
              type: Type.STRING,
              description: "A brief disclaimer about the nature of this AI-estimated rate.",
            }
          },
          required: ["rate", "lastUpdated"],
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No data returned from AI");
    return JSON.parse(jsonText) as ConversionRate;
  } catch (error) {
    console.error("Error fetching rate:", error);
    // Fallback or rethrow
    throw error;
  }
};

export const getHistoricalTrends = async (from: string, to: string, days: number = 7): Promise<TrendData> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Generate a simulated historical exchange rate dataset for ${from} to ${to} for the past ${days} days based on recent market trends. Also provide a brief 1-sentence analysis of the trend.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            points: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING, description: "YYYY-MM-DD format" },
                  rate: { type: Type.NUMBER },
                },
                required: ["date", "rate"],
              },
            },
            analysis: {
              type: Type.STRING,
              description: "A short analysis of the trend (bullish, bearish, stable).",
            },
          },
          required: ["points", "analysis"],
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No trend data returned");
    return JSON.parse(jsonText) as TrendData;
  } catch (error) {
    console.error("Error fetching trends:", error);
    throw error;
  }
};

export const getMarketInsight = async (query: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `You are a financial analyst. Answer this user question briefly and professionally: ${query}`,
    });
    return response.text || "I could not generate an answer at this time.";
  } catch (error) {
    console.error("Error fetching insight:", error);
    return "Sorry, I am unable to provide insights right now.";
  }
};
