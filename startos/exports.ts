import { T } from '@start9labs/start-sdk'
import {
  Device,
  Export,
  hostKey,
  present,
  storeJson,
} from './fileModels/store.json'
import { yggdrasilConf } from './fileModels/yggdrasil.conf'
import { sdk } from './sdk'
import { serviceAddress } from './utils'

/** What the forwarders, the firewall and the address list are built from. */
export type LiveExport = {
  id: string
  export: Export
  /** The service's address on the mesh. */
  address: string
  /** The port it answers on there. */
  port: number
  /** Where the forwarder connects: `<name>:<port>` on the StartOS bridge. */
  target: string
}

type Read = 'const' | 'once'

export type BindingState = {
  enabled: boolean
  interfaces: string[]
  types: string[]
  nativeSsl: boolean
  preferredExternalPort: number
  addSslPort: number | null
}

export function bindingState(
  effects: T.Effects,
  opts: { packageId: string; hostId: string; internalPort: number },
) {
  return sdk.host.get(
    effects,
    { packageId: opts.packageId, hostId: opts.hostId },
    (host): BindingState | null => {
      const binding = host?.bindings[opts.internalPort]
      if (!binding) return null
      return {
        enabled: binding.enabled,
        interfaces: Object.keys(binding.interfaces),
        types: Object.values(binding.interfaces).map((i) => i.type),
        nativeSsl: binding.options.secure?.ssl === true,
        preferredExternalPort: binding.options.preferredExternalPort,
        addSslPort: binding.options.addSsl?.preferredExternalPort ?? null,
      }
    },
  )
}

/** The port a service answers on over the mesh: the one it prefers for that leg. */
export function meshPort(binding: BindingState, ssl: boolean): number {
  return ssl && !binding.nativeSsl && binding.addSslPort !== null
    ? binding.addSslPort
    : binding.preferredExternalPort
}

/**
 * Every stored export that can be served right now. One whose binding is gone,
 * disabled, exports no interface or has no bridge address is skipped, never
 * deleted: it resumes when the service brings the binding back.
 */
export async function liveExports(
  effects: T.Effects,
  read: Read,
): Promise<{ exports: LiveExport[]; trusted: Device[] }> {
  const take = <A>(w: { const: () => Promise<A>; once: () => Promise<A> }) =>
    read === 'const' ? w.const() : w.once()

  const key = await take({
    const: () => yggdrasilConf.read((c) => c.PrivateKey).const(effects),
    once: () => yggdrasilConf.read((c) => c.PrivateKey).once(),
  })
  const store = await take({
    const: () => storeJson.read().const(effects),
    once: () => storeJson.read().once(),
  })
  const trusted = (store?.trustedDevices ?? []).filter((d): d is Device => !!d)
  if (!key || !store) return { exports: [], trusted }

  const out: LiveExport[] = []
  for (const [id, e] of Object.entries(present(store.exports))) {
    const index = store.addresses[hostKey(e.packageId, e.hostId)]
    if (index === undefined) continue
    const binding = await take(bindingState(effects, e))
    if (!binding?.enabled || binding.interfaces.length === 0) continue
    const target = await take(
      sdk.host.getBridgeAddress(effects, {
        packageId: e.packageId,
        hostId: e.hostId,
        internalPort: e.internalPort,
        ssl: e.ssl,
      }),
    )
    if (!target) continue
    out.push({
      id,
      export: e,
      address: serviceAddress(key, index),
      port: meshPort(binding, e.ssl),
      target,
    })
  }
  return { exports: out, trusted }
}

/** The argument ygg-exports takes (see docker/ygg-exports). */
export function firewallSpec(exports: LiveExport[], trusted: Device[]) {
  return JSON.stringify({
    trusted: trusted.map((d) => d.address),
    exports: exports.map((x) => ({
      address: x.address,
      port: x.port,
      anyone: x.export.access === 'anyone',
    })),
  })
}
