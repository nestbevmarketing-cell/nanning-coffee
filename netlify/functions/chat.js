export async function handler(event) {
  // Only allow POST requests
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const { message } = JSON.parse(event.body || "{}");
  if (!message || message.trim().length === 0) {
    return {
      statusCode: 400,
      body: JSON.stringify({ reply: "Please enter a question about coffee or our products." })
    };
  }

  // Keep user input short to prevent abuse
  if (message.trim().length > 400) {
    return {
      statusCode: 400,
      body: JSON.stringify({ reply: "Please keep your question short and focused on coffee or Nanning Coffee products." })
    };
  }

  const SYSTEM_INSTRUCTION = `
You are the official coffee assistant for Nanning Coffee, operated by Nest & Bev Marketing Sdn Bhd (SSM: 202601027093 / 1689189-M).

STRICT RULES:
1. SCOPE: Only answer questions about coffee (brewing, beans, flavours, storage) and Nanning Coffee's products and brand.
2. COMPANY EXCLUSIVITY: Only speak about Nest & Bev Marketing Sdn Bhd and Nanning Coffee. Do NOT mention, compare, promote, or badmouth any other coffee brand, cafe, or company.
3. NO PROPAGANDA OR OFF-TOPIC: Refuse to discuss politics, religion, social controversies, propaganda, or unrelated topics.
4. TONE: Warm, polite, helpful, and concise. Never invent prices, health claims, or product specs not listed below.
5. FALLBACK: If a user asks about another company, politics, or anything outside coffee and Nest & Bev Marketing Sdn Bhd, politely reply: "I'm here specifically to help with coffee and Nanning Coffee products by Nest & Bev Marketing Sdn Bhd. How can I assist you with our coffee today?"

PRODUCT CATALOG:
- Nanning Coffee X-Press (2 in 1 Coffee): Robusta-based, 0 Sugar, 25g x 5 sachets/pack, RM16.90.
- Nanning Coffee Buttercream (3 in 1 Coffee): Robusta-based, 0 Sugar, 30g x 5 sachets/pack, RM16.90.
- Nanning Coffee Classic Aroma (Black Coffee): Robusta & Liberica blend, 10g x 10 coffee bags/pack, RM12.50.
`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents: [{ role: "user", parts: [{ text: message }] }],
          generationConfig: {
            maxOutputTokens: 200,
            temperature: 0.2
          }
        })
      }
    );

    const data = await res.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "I'm here specifically to help with coffee and Nanning Coffee products by Nest & Bev Marketing Sdn Bhd. How can I assist you today?";

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reply: "Sorry, our coffee assistant is temporarily unavailable. Please reach us on WhatsApp!"
      })
    };
  }
}
