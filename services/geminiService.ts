// This service has been updated to use the official Google Gemini API (@google/genai).

import { GoogleGenAI, Type } from "@google/genai";
import type { CropHealthAnalysis, LivestockHealthAnalysis } from '../types';

// The API key MUST be provided via the process.env.API_KEY environment variable.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes a crop image for health issues using Gemini.
 * @param base64Image The base64-encoded image string.
 * @param mimeType The MIME type of the image.
 * @returns A promise that resolves to a CropHealthAnalysis object.
 */
export const analyzeCropImage = async (base64Image: string, mimeType: string): Promise<CropHealthAnalysis> => {
    const imagePart = {
        inlineData: {
            data: base64Image,
            mimeType: mimeType,
        },
    };
    const textPart = {
        text: "You are an expert plant pathologist. Analyze the provided image of a crop leaf and identify any health issues. Respond with a JSON object."
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        condition: { type: Type.STRING, description: "The identified disease or condition." },
                        confidence: { type: Type.NUMBER, description: "Confidence level of the diagnosis (0 to 1)." },
                        description: { type: Type.STRING, description: "A detailed description of the symptoms and condition." },
                        recommendations: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: "A list of actionable recommendations."
                        }
                    },
                    required: ["condition", "confidence", "description", "recommendations"]
                }
            }
        });
        
        const jsonText = response.text.trim();
        const parsedJson = JSON.parse(jsonText);
        return parsedJson as CropHealthAnalysis;

    } catch (error) {
        console.error("Error analyzing crop image with Gemini:", error);
        throw new Error("Failed to analyze image with Gemini. Please check your API key and network connection.");
    }
};

/**
 * Analyzes a livestock image for health issues using Gemini.
 * @param base64Image The base64-encoded image string.
 * @param mimeType The MIME type of the image.
 * @returns A promise that resolves to a LivestockHealthAnalysis object.
 */
export const analyzeLivestockImage = async (base64Image: string, mimeType: string): Promise<LivestockHealthAnalysis> => {
    const imagePart = {
        inlineData: {
            data: base64Image,
            mimeType: mimeType,
        },
    };
    const textPart = {
        text: "You are an expert AI veterinarian. Analyze the provided image of the animal. Identify any visible health issues, such as skin conditions, injuries, physical abnormalities, or signs of distress. Respond with a JSON object."
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, textPart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        condition: { type: Type.STRING, description: "The likely condition or 'Healthy'." },
                        confidence: { type: Type.NUMBER, description: "Confidence level of the diagnosis (0 to 1)." },
                        description: { type: Type.STRING, description: "A detailed description of the observed symptoms and condition." },
                        recommendations: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                            description: "A list of actionable recommendations or care instructions."
                        },
                        urgency: {
                            type: Type.STRING,
                            description: "Urgency level: 'Routine', 'Monitor', or 'Urgent Vet Consultation Recommended'."
                        }
                    },
                    required: ["condition", "confidence", "description", "recommendations", "urgency"]
                }
            }
        });
        
        const jsonText = response.text.trim();
        const parsedJson = JSON.parse(jsonText);
        return parsedJson as LivestockHealthAnalysis;

    } catch (error) {
        console.error("Error analyzing livestock image with Gemini:", error);
        throw new Error("Failed to analyze image with Gemini. Please check your API key and network connection.");
    }
};


/**
 * Generates a streaming chat response from Gemini based on conversation history.
 * @param history An array of chat messages.
 * @yields Chunks of the AI's response text.
 */
export async function* streamChatResponse(history: { role: 'user' | 'assistant', content: string }[], systemInstruction?: string) {
    // Map roles for the Gemini API: 'assistant' -> 'model'
    const contents: { role: 'user' | 'model', parts: { text: string }[] }[] = history.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
    }));
    
    const defaultInstruction = "You are Agri-AI, an expert agricultural assistant. Provide concise, helpful, and accurate information to farmers. Format your responses clearly, using bullet points or numbered lists where appropriate. Be friendly and professional.";

    try {
        const responseStream = await ai.models.generateContentStream({
            model: 'gemini-2.5-flash',
            contents: contents,
            config: {
                systemInstruction: systemInstruction || defaultInstruction,
            },
        });

        for await (const chunk of responseStream) {
            yield chunk.text;
        }
    } catch (error) {
        console.error("Error streaming chat response from Gemini:", error);
        yield "Sorry, I encountered an error. Please try again.";
    }
}
