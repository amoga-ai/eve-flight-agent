import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { defineAgent } from "eve";

const openrouter = createOpenAICompatible({
  name: "openrouter",
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
  includeUsage: true,
});

export default defineAgent({
  model: openrouter(process.env.AGENT_MODEL ?? "qwen/qwen3.6-flash"),
  modelContextWindowTokens: 128_000,
  modelOptions: {
    providerOptions: {
      openrouter: { parallel_tool_calls: false },
    },
  },
  experimental: {
    workflow: {
      world: "@workflow/world-postgres",
    },
  }
});