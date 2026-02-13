/**
 * AI Agent Template — Main library entry point.
 *
 * Re-exports the public API surface for programmatic usage.
 */

export { loadConfig, type AppConfig } from "./config/loader.js";
export { createGatewayServer, type GatewayServer } from "./gateway/server.js";
export { boot } from "./gateway/boot.js";
export { type ChannelPlugin, type InboundMessage, type OutboundMessage } from "./channels/plugins/types.js";
export { PluginCatalog } from "./channels/plugins/catalog.js";
export { resolveRoute } from "./routing/resolve.js";
export { SessionStore } from "./sessions/store.js";
export { runAgent, type AgentRequest, type AgentResponse } from "./agents/runner.js";
export { processMessage } from "./auto-reply/pipeline.js";
export { logger } from "./infra/logger.js";
