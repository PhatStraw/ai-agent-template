import type { InboundMessage, OutboundMessage } from "../channels/plugins/types.js";
import { resolveRoute } from "../routing/resolve.js";
import { runAgent } from "../agents/runner.js";
import { logger } from "../infra/logger.js";

/**
 * Auto-reply message pipeline.
 *
 * Receives an inbound message, routes it to the correct session,
 * runs the agent, and returns the outbound reply.
 *
 * Architecture note: The full OpenClaw pipeline included a message
 * queue with debouncing, template rendering, delivery retry,
 * streaming support, and tool-call execution. This template keeps
 * only the linear route → agent → reply flow.
 */
export async function processMessage(
  message: InboundMessage,
): Promise<OutboundMessage> {
  logger.debug(`Processing message from ${message.sender} on ${message.channel}`);

  const route = resolveRoute(message.channel, message.sender);

  const agentResponse = await runAgent({
    sessionId: route.sessionId,
    message: message.text,
  });

  return {
    channel: message.channel,
    target: message.sender,
    text: agentResponse.reply,
  };
}
