import { sdk } from './sdk'

// The node's private key (and so every address it serves), its peering
// settings, trusted devices and service addresses.
export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.ofVolumes('main'),
)
