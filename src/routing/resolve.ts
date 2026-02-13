/**
 * Message routing — resolves an inbound message to an agent session.
 *
 * Architecture note: The full OpenClaw routing layer resolved
 * channel-to-agent bindings, supported per-channel session keys,
 * and handled multi-agent routing. This template derives the
 * session key from channel + sender.
 */

export interface Route {
  sessionId: string;
  channel: string;
  sender: string;
}

export function resolveRoute(channel: string, sender: string): Route {
  const sessionId = `${channel}:${sender}`;
  return { sessionId, channel, sender };
}
