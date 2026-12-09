import { present, storeJson, writeStore } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { requireOwner } from '../utils'

const { InputSpec, Value } = sdk

/** What exportUrls puts in each address's `info`. */
export type AddressInfo = { exportId: string }

export const urlMetadata = Value.hidden<{
  interfaceId: string
  packageId: string
  hostId: string
  internalPort: number
  ssl: boolean
  public: boolean
  hostname: string
  port: number | null
  info: unknown
}>()

const inputSpec = InputSpec.of({ urlPluginMetadata: urlMetadata })

export const removeAddress = sdk.Action.withInput(
  'remove-address',

  async () => ({
    name: i18n('Remove Yggdrasil Address'),
    description: i18n('Take this interface off the Yggdrasil network'),
    warning: i18n(
      'The interface stops being reachable over Yggdrasil at once. If you add it again later, it gets the same address back.',
    ),
    allowedStatuses: 'any',
    group: null,
    visibility: 'hidden',
    access: 'public',
  }),

  inputSpec,

  async () => null,

  async ({ effects, input, caller }) => {
    const meta = input.urlPluginMetadata
    requireOwner(caller, meta.packageId)
    const id = (meta.info as AddressInfo | null)?.exportId
    const exports = present(await storeJson.read((s) => s.exports).once())
    if (!id || !exports[id] || exports[id].packageId !== meta.packageId) {
      throw new Error(i18n('This Yggdrasil address no longer exists'))
    }
    delete exports[id]
    // The host keeps its address number, so it comes back the same.
    await writeStore(effects, { exports })
    return null
  },
)
