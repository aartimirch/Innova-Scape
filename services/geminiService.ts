import { GoogleGenAI, Type } from "@google/genai";
import { Site } from '../types';

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY is missing from environment variables.");
    throw new Error("API Key missing. Please check your configuration.");
  }
  return new GoogleGenAI({ apiKey });
};

// Input type: can be a simple string (text) or an object with base64 image data
export type RoomImportInput = 
  | { type: 'text'; content: string }
  | { type: 'image'; mimeType: string; data: string };

// Parse unstructured email text OR image screenshot into structured room data
export const parseRoomImport = async (input: RoomImportInput) => {
  const ai = getAiClient();
  
  const promptText = `
    You are an assistant for a cleaning company. 
    Analyze the provided input (either an email text or a screenshot of an email).
    Extract a list of room numbers and their corresponding sites.
    
    The known sites are: "Merivale", "South Bank", and "Tribune".
    
    Rules:
    1. Look for room numbers (e.g., "101", "205A", "1105").
    2. Look for the site name near the room number. If a site is listed at the top of a section (e.g. "Merivale Rooms:"), apply it to all rooms below it until a new site is mentioned.
    3. If the site is not explicitly clear, mark it as "Unknown".
    4. Ignore irrelevant text like signatures, greetings, or footers.
    
    Return a JSON object with a list of requests.
  `;

  const parts = [];
  parts.push({ text: promptText });

  if (input.type === 'text') {
    parts.push({ text: `Email Content:\n${input.content}` });
  } else {
    parts.push({
      inlineData: {
        mimeType: input.mimeType,
        data: input.data
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: parts,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            requests: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  roomNumber: { type: Type.STRING },
                  site: { type: Type.STRING, enum: [Site.MERIVALE, Site.SOUTH_BANK, Site.TRIBUNE, "Unknown"] }
                },
                required: ["roomNumber", "site"]
              }
            }
          }
        }
      }
    });

    return response.text ? JSON.parse(response.text) : { requests: [] };
  } catch (error) {
    console.error("Error parsing room import:", error);
    throw error;
  }
};

// Parse unstructured schedule text into structured cleaner data
export const parseScheduleText = async (text: string) => {
  const ai = getAiClient();

  const prompt = `
    Analyze the following text which represents a cleaner's schedule or a roster from a PDF.
    Extract the cleaner/subcontractor names and their availability status (Available/Unavailable).
    If a site is mentioned for them, extract it.
    
    Return a JSON object.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        { text: prompt },
        { text: `Schedule Content:\n${text}` }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            staff: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  isAvailable: { type: Type.BOOLEAN },
                  assignedSite: { type: Type.STRING, nullable: true }
                },
                required: ["name", "isAvailable"]
              }
            }
          }
        }
      }
    });

    return response.text ? JSON.parse(response.text) : { staff: [] };
  } catch (error) {
    console.error("Error parsing schedule:", error);
    throw error;
  }
};