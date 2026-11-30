/** Host composition for direct tasks through the normally signed-in CodeBuddy CLI. */
import { mountOfficialCommands } from './official-commands.js'
import { defineSchema } from './schema.js'
import { normalizeOfficialCliSettings, OFFICIAL_CLI_DEFAULTS } from './settings.js'

/** Composition name for the CLI-only Host plugin. */
export const name = 'dsh-codebuddy-official'

/** Local executable paths and model selection for commands in this composition. */
export const Config = defineSchema(OFFICIAL_CLI_DEFAULTS, normalizeOfficialCliSettings, { volatile: true })

/**
 * Register the official commands and their activity source.
 * @param {object} ctx - owning Host context.
 * @param {object} config - loader configuration or its live reference.
 */
export function apply(ctx, config) {
  mountOfficialCommands(ctx, () => typeof config?.get === 'function' ? config.get() : normalizeOfficialCliSettings(config))
}
