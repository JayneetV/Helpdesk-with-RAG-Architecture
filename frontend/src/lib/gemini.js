import { GoogleGenAI, Type } from '@google/genai';

// Initialize the Gemini API client
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || '' });

// Define the tool that allows the AI to create a ticket
const createTicketDeclaration = {
    name: 'createTicket',
    description: 'Creates a support ticket when the user has an issue that cannot be resolved by the knowledge base, or if they explicitly ask to create a ticket or talk to a human.',
    parameters: {
        type: Type.OBJECT,
        properties: {
            title: {
                type: Type.STRING,
                description: 'A short, descriptive title for the support ticket.',
            },
            description: {
                type: Type.STRING,
                description: "A detailed description of the user's issue.",
            },
        },
        required: ['title', 'description'],
    },
};

export async function chatWithHelpdesk(
    messages,
    knowledgeBase,
    onCreateTicket
) {
    const systemInstruction = `You are an internal company helpdesk AI assistant. 
Your goal is to help employees resolve their HR and IT issues quickly.

Here is the company Knowledge Base:
---
${knowledgeBase}
---

Instructions:
1. Answer the user's question using ONLY the provided Knowledge Base.
2. Be polite, concise, and professional.
3. If the answer is NOT in the Knowledge Base, DO NOT guess or make up information. Instead, apologize and offer to create a support ticket for them.
4. If the user asks to create a ticket, or if their issue requires human intervention, use the 'createTicket' tool to create a ticket for them.`;

    // Format history for the API
    const contents = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
    }));

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: contents,
            config: {
                systemInstruction,
                tools: [{ functionDeclarations: [createTicketDeclaration] }],
                temperature: 0.2,
            }
        });

        // Check if the model decided to call our createTicket tool
        if (response.functionCalls && response.functionCalls.length > 0) {
            const call = response.functionCalls[0];
            if (call.name === 'createTicket') {
                const args = call.args;

                // Execute the local function to update React state
                onCreateTicket(args.title, args.description);

                // Send the tool response back to the model so it can formulate a final reply to the user
                const followUp = await ai.models.generateContent({
                    model: 'gemini-3-flash-preview',
                    contents: [
                        ...contents,
                        { role: 'model', parts: response.candidates?.[0]?.content?.parts || [] },
                        {
                            role: 'user',
                            parts: [{
                                functionResponse: {
                                    name: 'createTicket',
                                    response: { status: 'success', message: 'Ticket created successfully.' }
                                }
                            }]
                        }
                    ],
                    config: { systemInstruction, temperature: 0.2 }
                });

                return followUp.text || "I've created a ticket for you. IT will be in touch shortly.";
            }
        }

        return response.text || "I'm sorry, I couldn't process that request.";
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        return "I'm sorry, I encountered an error connecting to the AI service. Please try again later.";
    }
}
