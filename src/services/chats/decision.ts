import { GoogleGenAI } from "@google/genai";

type MessageIntent = "CASUAL" | "PROJECT_RELATED" | "OUT_OF_SCOPE";

export type ClassifyMessageInput = {
  message: string;
  projectDescription: string;
};

export type ClassifyMessageOutput = {
  intent: MessageIntent;
  probabilities: {
    CASUAL: number;
    PROJECT_RELATED: number;
    OUT_OF_SCOPE: number;
  };
  confidence: number;
};

// Static classification instructions
const CLASSIFICATION_INSTRUCTIONS = `
Classify the user's message into exactly one of these three categories.

Use the project description as context to understand what this project is about.

- PROJECT_RELATED: Questions about this project's features, architecture, implementation, tasks, documentation, or technical decisions.

- CASUAL: Greetings, thanks, small talk, and friendly conversation within the scope of the project.

- OUT_OF_SCOPE: Questions unrelated to this project, including general knowledge, celebrities, politics, news, weather, and unrelated technical questions.

If the message is ambiguous, use the available project context to determine the most relevant category.
`;

// Classification criteria
const CLASSIFICATION_CRITERIA = {
  PROJECT_RELATED:
    "Questions directly related to the current project, its features, architecture, implementation, tasks, or documentation.",

  CASUAL:
    "Greetings, thanks, small talk, and friendly conversational messages.",

  OUT_OF_SCOPE:
    "Questions unrelated to the current project or workspace, including general knowledge and unrelated technical questions.",
};

// Valid intent values
const VALID_INTENTS: MessageIntent[] = [
  "CASUAL",
  "PROJECT_RELATED",
  "OUT_OF_SCOPE",
];

export const classifyMessage = async (
  input: ClassifyMessageInput,
): Promise<ClassifyMessageOutput> => {
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    apiVersion: "v1beta",
  });

  const result = await ai.decisions.create({
    model: "gemini-decision-1",

    input: `
PROJECT DESCRIPTION:
${input.projectDescription}

USER MESSAGE:
${input.message}
`,

    questions: {
      intent: {
        type: "choice",
        instructions: CLASSIFICATION_INSTRUCTIONS,
        criteria: CLASSIFICATION_CRITERIA,
      },
    },
  });

  const answer = result.answers?.intent;

  if (answer?.type !== "choice") {
    throw new Error("Failed to classify message intent");
  }

  if (!VALID_INTENTS.includes(answer.choice as MessageIntent)) {
    throw new Error("Invalid message intent returned");
  }

  return {
    intent: answer.choice as MessageIntent,
    probabilities: {
      CASUAL: answer.probabilities.CASUAL,
      PROJECT_RELATED: answer.probabilities.PROJECT_RELATED,
      OUT_OF_SCOPE: answer.probabilities.OUT_OF_SCOPE,
    },
    confidence: answer.confidence,
  };
};
