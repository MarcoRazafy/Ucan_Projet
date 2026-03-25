require("dotenv").config({ path: "../.env" });
const { askUcanAssistant } = require("./aiChatbot");

async function main() {
  try {
    const result = await askUcanAssistant({
      message: "Bonjour, parle-moi de UCAN",
      conversationId: 1,
      user: {
        id: 1,
        name: "Test User",
        email: "test@example.com",
      },
    });

    console.log("Réponse IA :", result.reply);
    console.log("Raw :", result.raw);
  } catch (error) {
    console.error("Erreur test chatbot :", error.message);
  }
}

main();