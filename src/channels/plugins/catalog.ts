import type { ChannelPlugin } from "./types.js";
import { logger } from "../../infra/logger.js";

/**
 * Channel plugin catalog / registry.
 *
 * Channels register themselves here at boot time. The auto-reply
 * pipeline and routing layer look up channels through this catalog.
 *
 * Architecture note: The full OpenClaw catalog supported 21+ channel
 * plugins (both built-in and extension-based), dynamic loading via
 * workspace packages, and hot-reload. This template keeps only a
 * simple Map-based registry.
 */
export class PluginCatalog {
  private plugins = new Map<string, ChannelPlugin>();

  register(plugin: ChannelPlugin): void {
    this.plugins.set(plugin.name, plugin);
    logger.info(`Channel registered: ${plugin.name}`);
  }

  get(name: string): ChannelPlugin | undefined {
    return this.plugins.get(name);
  }

  all(): ChannelPlugin[] {
    return [...this.plugins.values()];
  }

  async startAll(): Promise<void> {
    for (const plugin of this.plugins.values()) {
      await plugin.start();
      logger.info(`Channel started: ${plugin.name}`);
    }
  }

  async stopAll(): Promise<void> {
    for (const plugin of this.plugins.values()) {
      await plugin.stop();
    }
  }
}
