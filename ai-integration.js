import OpenAI from "openai";
import dotenv from "dotenv";
 
dotenv.config();
 
const client = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1"
});
 
const model = "openai/gpt-oss-20b";
 
// Generate art prompt function
export async function generateArtPrompt() {
    const response = await client.chat.completions.create({
        model,
        messages: [
            {role: "system", content: "You are an art prompt generator."},
            {role: "user", content: "Give me one creative art prompt for today. Reply with only the prompt, in one or two sentences."}
        ]
    });
    return response.choices[0].message.content.trim();
}