import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

export const privacyModes = ['direct', 'tor'] as const
export type Privacy = (typeof privacyModes)[number]

export const accessModes = ['trusted', 'anyone'] as const
export type Access = (typeof accessModes)[number]

/** One service port the user put on the mesh. */
const exportShape = z.looseObject({
  packageId: z.string(),
  hostId: z.string(),
  internalPort: z.number(),
  /** Forward to the TLS leg of the binding rather than its plain one. */
  ssl: z.boolean(),
  access: z.enum(accessModes).catch('trusted'),
})

const deviceShape = z.looseObject({
  label: z.string().catch(''),
  /** A node address, or a node's routed subnet as `…::/64`. */
  address: z.string(),
})

const shape = z.looseObject({
  /**
   * `packageId/hostId` → host number in this node's /64. Never removed or
   * reused, so a service keeps its address when it is removed and added again.
   */
  addresses: z.record(z.string(), z.number()).catch(() => ({})),
  /** Keyed by `exportId`. A record, not an array: merge unions arrays. */
  exports: z
    .record(z.string(), exportShape.optional().catch(undefined))
    .catch(() => ({})),
  trustedDevices: z.array(deviceShape.optional().catch(undefined)).catch([]),
  /** How the node reaches its peers: straight out, or only through Tor. */
  privacy: z.enum(privacyModes).catch('direct'),
  /** Network Privacy has run once: until then nothing is downloaded or dialled. */
  privacyChosen: z.boolean().catch(false),
})

export type Export = z.infer<typeof exportShape>
export type Device = z.infer<typeof deviceShape>

export const storeJson = FileHelper.json(
  { base: sdk.volumes.main, subpath: './store.json' },
  shape,
)

export const hostKey = (packageId: string, hostId: string) =>
  `${packageId}/${hostId}`

export const exportId = (
  e: Pick<Export, 'packageId' | 'hostId' | 'internalPort' | 'ssl'>,
) => `${e.packageId}/${e.hostId}/${e.internalPort}/${e.ssl ? 'ssl' : 'plain'}`

/** The entries that parsed. */
export function present<T>(
  record: Record<string, T | undefined> | null | undefined,
) {
  return Object.fromEntries(
    Object.entries(record ?? {}).filter((e): e is [string, T] => !!e[1]),
  )
}

/**
 * Replaces whole fields: `merge` cannot remove a record entry or an array
 * item, and removing them is what these writes are for.
 */
export async function writeStore(
  effects: Parameters<typeof storeJson.write>[0],
  patch: Partial<z.infer<typeof shape>>,
) {
  const store = await storeJson.read().once()
  await storeJson.write(effects, {
    addresses: {},
    exports: {},
    trustedDevices: [],
    privacy: 'direct',
    privacyChosen: false,
    ...store,
    ...patch,
  })
}
