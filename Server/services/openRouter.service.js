import axios from "axios";

export const askAi = async (messages) => {
    if (!Array.isArray(messages) || messages.length === 0) {
        throw new Error("Message array is empty");
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
        throw new Error("OPENROUTER_API_KEY is not configured");
    }

    try {
        const response = await axios.post(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                model: "openai/gpt-4o-mini",
                messages,
            },
            {
                headers: {
                    Authorization: `Bearer ${apiKey}`,
                    "Content-Type": "application/json",
                },
            },
        );

        const content = response.data?.choices?.[0]?.message?.content;
        if (typeof content !== "string" || !content.trim()) {
            throw new Error("AI returned an empty response");
        }

        return content.trim();
    } catch (error) {
        console.error("OpenRouter request failed:", error.response?.data || error.message);
        throw new Error("OpenRouter request failed");
    }
};
