// Uses Node's built-in global fetch (Node 18+) instead of the node-fetch package,
// which had connection-handling issues ("Premature close") when deployed on Render.
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

const VALID_SENTIMENTS = ["Positive", "Neutral", "Negative"];
const VALID_CATEGORIES = [
  "Billing",
  "Technical",
  "Account",
  "Product",
  "Shipping",
  "General",
];
const VALID_PRIORITIES = ["Low", "Medium", "High", "Urgent"];

const SYSTEM_PROMPT = `You are a customer support ticket triage assistant.
Given a ticket subject and description, respond with ONLY a JSON object (no markdown, no commentary) in this exact shape:
{
  "sentiment": "Positive" | "Neutral" | "Negative",
  "category": "Billing" | "Technical" | "Account" | "Product" | "Shipping" | "General",
  "priority": "Low" | "Medium" | "High" | "Urgent",
  "summary": "a single short sentence (max 20 words) summarizing the issue"
}
Rules:
- sentiment reflects the customer's emotional tone.
- category is the best-fit topic for the ticket.
- priority reflects urgency/business impact: Urgent = service down or angry customer threatening churn, High = blocking issue, Medium = standard issue, Low = minor/cosmetic or general question.
- Respond with raw JSON only, nothing else.`;

function safeParseJson(text) {
  const cleaned = text.replace(/```json|```/g, "").trim();
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1) return null;
  try {
    return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
  } catch {
    return null;
  }
}

function fallbackResult() {
  return {
    sentiment: "Neutral",
    category: "General",
    priority: "Medium",
    summary: "",
    aiError: true,
  };
}

async function callGroqOnce(subject, description) {
  const response = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
      temperature: 0.2,
      max_tokens: 200,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Subject: ${subject}\nDescription: ${description}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Groq API error ${response.status}: ${errText}`);
  }

  const data = await response.json();
  return data?.choices?.[0]?.message?.content || "";
}

async function analyzeTicket(subject, description) {
  if (!process.env.GROQ_API_KEY) {
    console.warn("GROQ_API_KEY not set - using fallback classification");
    return fallbackResult();
  }

  let text = "";
  try {
    try {
      text = await callGroqOnce(subject, description);
    } catch (firstErr) {
      console.warn("Groq call failed, retrying once:", firstErr.message);
      text = await callGroqOnce(subject, description);
    }

    const parsed = safeParseJson(text);
    if (!parsed) return fallbackResult();

    return {
      sentiment: VALID_SENTIMENTS.includes(parsed.sentiment) ? parsed.sentiment : "Neutral",
      category: VALID_CATEGORIES.includes(parsed.category) ? parsed.category : "General",
      priority: VALID_PRIORITIES.includes(parsed.priority) ? parsed.priority : "Medium",
      summary: typeof parsed.summary === "string" ? parsed.summary.slice(0, 200) : "",
      aiError: false,
    };
  } catch (err) {
    console.error("analyzeTicket failed after retry:", err.message);
    return fallbackResult();
  }
}

module.exports = { analyzeTicket };