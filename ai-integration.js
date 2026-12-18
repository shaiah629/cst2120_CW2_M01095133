// Importing axios and dotenv
import axios from "axios";
import 'dotenv/config';
 
// Generate art prompt function
export async function generateArtPrompt() {
    const response = await axios.post(
        'https://api.groq.com/openai/v1/chat/completions',
        {
            model: "openai/gpt-oss-20b",
            messages: [
                {role: "system", content: "You are an art prompt generator."},
                {role: "user", content: "Give me short one line creative art prompt for today. Reply with only the prompt."}
            ]
        },
        {
            headers: {
                Authorization: 'Bearer ' + process.env.GROQ_API_KEY,
                'Content-Type': 'application/json'
            }  
        }
    );

    return response.data.choices[0].message.content.trim();
}