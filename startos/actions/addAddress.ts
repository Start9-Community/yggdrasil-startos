import { bindingState, meshPort } from '../exports'
import {
  Access,
  exportId,
  hostKey,
  present,
  storeJson,
  writeStore,
} from '../fileModels/store.json'
import { yggdrasilConf } from '../fileModels/yggdrasil.conf'
import { i18n } from '../i18n'
import { manifest } from '../manifest'
import { sdk } from '../sdk'
import { bracket, requireOwner, serviceAddress, startOsId } from '../utils'

const { InputSpec, Value } = sdk

type UrlPluginMetadata = {
  packageId: string
  interfaceId: string
  hostId: string
  internalPort: number
}

/** StartOS's own dashboard: never offered to the whole mesh. */
const isStartOs = (packageId?: string | null) =>
  !packageId || packageId === startOsId

const inputSpec = InputSpec.of({
  urlPluginMetadata: Value.hidden<UrlPluginMetadata>(),
  access: Value.dynamicSelect(async ({ prefill }) => {
    const meta = (prefill as { urlPluginMetadata?: UrlPluginMetadata } | null)
      ?.urlPluginMetadata
    const values: Record<string, string> = {
      trusted: i18n('Trusted devices only'),
    }
    if (!isStartOs(meta?.packageId)) {
      values.anyone = i18n('Anyone on the Yggdrasil network')
    }
    return {
      name: i18n('Who can reach it'),
      description: isStartOs(meta?.packageId)
        ? i18n(
            'The StartOS dashboard can only be offered to your trusted devices.',
          )
        : i18n(
            'Trusted devices only: just the devices listed in Trusted Devices. Anyone: every node on the Yggdrasil network, like a public website. Choose Anyone only for a service built to face the public, never for an admin page.',
          ),
      default: 'trusted',
      values,
    }
  }),
  ssl: Value.toggle({
    name: i18n('Use HTTPS'),
    description: i18n(
      'Forward to the service’s HTTPS port instead of plain HTTP. Yggdrasil already encrypts all traffic end to end, and the certificate will not match the Yggdrasil address, so most services are better without it.',
    ),
    default: false,
  }),
})

export const addAddress = sdk.Action.withInput(
  'add-address',

  async () => ({
    name: i18n('Add Yggdrasil Address'),
    description: i18n(
      'Make this interface reachable over the Yggdrasil network',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'hidden',
    access: 'public',
  }),

  async ({ effects, prefill, caller }) => {
    const meta = (prefill as { urlPluginMetadata?: UrlPluginMetadata } | null)
      ?.urlPluginMetadata
    requireOwner(caller, meta?.packageId)
    let offerSsl = false
    if (meta?.hostId && meta.internalPort != null) {
      const binding = await bindingState(effects, {
        packageId: meta.packageId,
        hostId: meta.hostId,
        internalPort: meta.internalPort,
      }).once()
      offerSsl = !!binding && !binding.nativeSsl && binding.addSslPort !== null
    }
    return inputSpec.filter({ ssl: offerSsl }, true)
  },

  async () => null,

  async ({ effects, input, caller }) => {
    const { packageId, hostId, interfaceId, internalPort } =
      input.urlPluginMetadata
    requireOwner(caller, packageId)
    if (packageId === manifest.id) {
      throw new Error(
        i18n('Yggdrasil’s own interfaces cannot be put on the mesh'),
      )
    }
    const access = input.access as Access
    if (access === 'anyone' && isStartOs(packageId)) {
      throw new Error(
        i18n(
          'The StartOS dashboard can only be offered to your trusted devices.',
        ),
      )
    }

    const binding = await bindingState(effects, {
      packageId,
      hostId,
      internalPort,
    }).once()
    if (!binding?.enabled || !binding.interfaces.includes(interfaceId)) {
      throw new Error(
        i18n(
          'This interface is not available, so it cannot get a Yggdrasil address',
        ),
      )
    }
    const ssl =
      binding.nativeSsl || (!!input.ssl && binding.addSslPort !== null)
    const entry = { packageId, hostId, internalPort, ssl, access }
    const id = exportId(entry)
    const port = meshPort(binding, ssl)

    const store = await storeJson.read().once()
    const exports = present(store?.exports)
    if (exports[id]) {
      throw new Error(i18n('This interface already has a Yggdrasil address'))
    }
    for (const other of Object.values(exports)) {
      if (other.packageId !== packageId || other.hostId !== hostId) continue
      const b = await bindingState(effects, other).once()
      if (b && meshPort(b, other.ssl) === port) {
        throw new Error(
          i18n(
            'Another interface of this service already uses port ${port} on its Yggdrasil address',
            { port },
          ),
        )
      }
    }

    const addresses = { ...(store?.addresses ?? {}) }
    const key = hostKey(packageId, hostId)
    if (addresses[key] === undefined) {
      addresses[key] = Math.max(0, ...Object.values(addresses)) + 1
    }
    await writeStore(effects, {
      addresses,
      exports: { ...exports, [id]: entry },
    })

    const privateKey = await yggdrasilConf.read((c) => c.PrivateKey).once()
    const address = privateKey ? serviceAddress(privateKey, addresses[key]) : ''
    const noDevices =
      access === 'trusted' && !(store?.trustedDevices ?? []).some((d) => !!d)
    return {
      version: '1',
      title: i18n('Yggdrasil Address Added'),
      message: noDevices
        ? i18n(
            'The address is ready, but no device can use it yet: add your devices in Yggdrasil’s Trusted Devices action.',
          )
        : access === 'anyone'
          ? i18n(
              'Every node on the Yggdrasil network can now reach this interface. Make sure it has its own login.',
            )
          : i18n('Your trusted devices can now reach this interface.'),
      result: {
        type: 'single',
        value: `${bracket(address)}:${port}`,
        masked: false,
        copyable: true,
        qr: false,
        launchable: false,
      },
    }
  },
)
