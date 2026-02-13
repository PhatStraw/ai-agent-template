import { logger } from "../infra/logger.js";

/**
 * Agent runner — the AI agent runtime.
 *
 * Architecture note: The full OpenClaw agent system included the
 * Pi embedded runner (RPC mode), auth-profile rotation with failover
 * across providers, tool definitions, skill loading, sandbox
 * execution, context pruning, and streaming. This template keeps
 * only a stub that you can wire to any LLM provider.
 */

export interface AgentRequest {
  sessionId: string;
  message: string;
  context?: Record<string, unknown>;
}

export interface AgentResponse {
  sessionId: string;
  reply: string;
  metadata?: Record<string, unknown>;
}

/**
 * Run the agent on a single message.
 *
 * Replace the stub below with your actual LLM call
 * (Anthropic, OpenAI, local model, etc.).
 */
export async function runAgent(request: AgentRequest): Promise<AgentResponse> {
  logger.debug(`Agent processing message for session ${request.sessionId}`);

  // TODO: Replace with actual LLM provider call.
  const reply = `Echo: ${request.message}`;

  return {
    sessionId: request.sessionId,
    reply,
  };
}
