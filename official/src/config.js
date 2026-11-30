/** Defaults shared by the gateway and the standalone CLI composition. */
export const OFFICIAL_CLI_DEFAULTS = {
  officialCliEnabled: false,
  officialCliNode: '',
  officialCliEntry: '',
  officialCliModel: '',
}

/**
 * Resolve the task command's local CLI configuration.
 * @param {unknown} raw - local composition settings.
 * @returns configuration for dispatching an official CLI task.
 */
export function normalizeOfficialCliSettings(raw) {
  const source = raw !== null && typeof raw === 'object' ? raw : {}
  return {
    officialCliEnabled: source.officialCliEnabled === true,
    officialCliNode: typeof source.officialCliNode === 'string' ? source.officialCliNode.trim() : '',
    officialCliEntry: typeof source.officialCliEntry === 'string' ? source.officialCliEntry.trim() : '',
    officialCliModel: typeof source.officialCliModel === 'string' ? source.officialCliModel.trim() : '',
  }
}
