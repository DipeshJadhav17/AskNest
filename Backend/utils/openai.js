import "dotenv/config";

const getOpenAIResponse = async (messages) => {
    const options = {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
            model: process.env.GROQ_MODEL,
            messages,
        })
    }


    try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", options);

        const data = await response.json();
        // console.log("MODEL RESPONSE:", response.status, JSON.stringify(data, null, 2));
        return data.choices?.[0]?.message?.content || "No response from model";
    } catch (err) {
        console.error(err);
        return "Error fetching AI response";
    }
}

export default getOpenAIResponse;