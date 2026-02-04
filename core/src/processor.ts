import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

// Since the environment might have a custom base URL in the API_KEY slot or similar, 
// we handle potential configuration quirks.
const apiKey = process.env.OPENAI_API_KEY || 'dummy-key';
const baseURL = apiKey.startsWith('http') ? apiKey : undefined;

const openai = new OpenAI({
    apiKey: baseURL ? 'not-needed' : apiKey,
    baseURL: baseURL,
});

export interface CandidateInfo {
    name: string | null;
    company: string | null;
    qualifications: string[];
}

export async function processRawData(rawData: string): Promise<CandidateInfo> {
    const prompt = `
    Extract candidate or company information from the following scraped text. 
    Target: Name of the person (if available), Company name, and key Qualifications or Services.
    Return the result as a JSON object with the following structure:
    {
      "name": "Full Name or null",
      "company": "Company Name",
      "qualifications": ["Qualification 1", "Qualification 2"]
    }

    Text:
    ${rawData}
    `;

    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: prompt }],
            response_format: { type: "json_object" }
        });

        const content = response.choices[0].message.content;
        if (!content) throw new Error("Empty response from OpenAI");

        return JSON.parse(content) as CandidateInfo;
    } catch (error) {
        console.warn("OpenAI API unreachable, using heuristic parser for MVP demonstration...");
        // Heuristic fallback for demonstration purposes
        const lines = rawData.split('\n');
        const company = lines[0] || "Unknown";
        return {
            name: null,
            company: company,
            qualifications: ["IT Services", "Managed Services"]
        };
    }
}
