const DEFAULT_TIMEOUT = 30000;

async function askUcanAssistant({ message, user, conversationId }) {
  const webhookUrl = process.env.N8N_CHATBOT_WEBHOOK_URL;
  const apiKey = process.env.N8N_CHATBOT_API_KEY || "";
  const timeoutMs = Number(process.env.N8N_CHATBOT_TIMEOUT_MS || DEFAULT_TIMEOUT);

  if (!webhookUrl) {
    throw new Error("N8N_CHATBOT_WEBHOOK_URL est manquant dans le fichier .env");
  }

  if (!message || !String(message).trim()) {
    throw new Error("Le message utilisateur est requis");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    const payload = {
      message: String(message).trim(),
      conversationId: conversationId ?? null,
      user: user
        ? {
            id: user.id ?? null,
            name: user.name ?? null,
            email: user.email ?? null,
          }
        : null,
      source: "ucan_platform",
      timestamp: new Date().toISOString(),
    };

    const headers = {
      "Content-Type": "application/json",
    };

    if (apiKey) {
      headers["x-api-key"] = apiKey;
    }

    const response = await fetch(webhookUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") || "";

    let data;
    if (contentType.includes("application/json")) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { reply: text };
    }

    if (!response.ok) {
      throw new Error(
        `Le webhook n8n a répondu avec le statut ${response.status}`
      );
    }

    const reply =
      data?.reply ||
      data?.response ||
      data?.output ||
      data?.answer ||
      "";

    if (!reply || !String(reply).trim()) {
      throw new Error("Le webhook n8n n'a renvoyé aucune réponse exploitable");
    }

    return {
      reply: String(reply).trim(),
      raw: data,
    };
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("Le webhook n8n a dépassé le délai d'attente");
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = {
  askUcanAssistant,
};