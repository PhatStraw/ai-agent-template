/**
 * Channel plugin type definitions.
 *
 * Every messaging channel (WhatsApp, Telegram, Slack, Discord, etc.)
 * implements the ChannelPlugin interface to integrate with the agent.
 *
 * Architecture note: The full OpenClaw plugin system had adapter
 * interfaces for auth, config, gateway hooks, outbound delivery,
 * onboarding wizards, allowlist management, and channel-specific
 * action handlers. This template keeps only the core contract.
 */

export interface InboundMessage {
  id: string;
  channel: string;
  sender: string;
  text: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

export interface OutboundMessage {
  channel: string;
  target: string;
  text: string;
  metadata?: Record<string, unknown>;
}

export interface ChannelPlugin {
  /** Unique channel identifier (e.g. "telegram", "discord"). */
  name: string;

  /** Human-readable display name. */
  displayName: string;

  /** Initialize the channel connection. */
  start(): Promise<void>;

  /** Gracefully shut down the channel. */
  stop(): Promise<void>;

  /** Send a message through this channel. */
  send(message: OutboundMessage): Promise<void>;

  /** Register a handler for inbound messages. */
  onMessage(handler: (message: InboundMessage) => void): void;
}
