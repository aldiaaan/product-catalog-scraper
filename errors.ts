export class LLMNotConfiguredError extends Error {
  constructor(message?: string) {
    super(
      `LLM not configured: ${message}. Please set DEEPSEEK_API_KEY or OPENAI_API_KEY`
    );
    this.name = "LLMNotConfiguredError";
  }
}
