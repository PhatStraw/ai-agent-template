/**
 * Plugin SDK — public API surface for channel plugin authors.
 *
 * External channel plugins import from "ai-agent-template/plugin-sdk"
 * to get the types and helpers they need.
 *
 * Architecture note: The full OpenClaw plugin SDK exported agent
 * helpers, session store access, config types, and lifecycle hooks.
 * This template re-exports only the core types.
 */

export type {
  ChannelPlugin,
  InboundMessage,
  OutboundMessage,
} from "../channels/plugins/types.js";
