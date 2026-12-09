import { storeJson, writeStore } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { normalizeDevice } from '../utils'

const { InputSpec, Value } = sdk

const inputSpec = InputSpec.of({
  devices: Value.textarea({
    name: i18n('Trusted devices'),
    description: i18n(
      'One device per line: its Yggdrasil address, optionally followed by a name, such as "200:1234:abcd::1 my laptop". A /64 subnet (300:…::/64) trusts every device behind a node that routes its subnet. Yggdrasil proves every sender’s address cryptographically, so an address here cannot be faked.',
    ),
    required: false,
    default: null,
    minRows: 4,
  }),
})

export const trustedDevices = sdk.Action.withInput(
  'trusted-devices',

  async () => ({
    name: i18n('Trusted Devices'),
    description: i18n(
      'The devices that may reach services you put on the Yggdrasil network with "Trusted devices only" access',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: i18n('Access'),
    visibility: 'enabled',
  }),

  inputSpec,

  async () => {
    const devices = await storeJson.read((s) => s.trustedDevices).once()
    const text = (devices ?? [])
      .filter((d) => !!d)
      .map((d) => `${d!.address}${d!.label ? ` ${d!.label}` : ''}`)
      .join('\n')
    return { devices: text || null }
  },

  async ({ effects, input }) => {
    const devices = []
    const seen = new Set<string>()
    for (const raw of (input.devices ?? '').split('\n')) {
      const line = raw.trim()
      if (!line) continue
      const [addr, ...rest] = line.split(/\s+/)
      const address = normalizeDevice(addr)
      if (!address) {
        throw new Error(
          i18n(
            'Not a Yggdrasil device address: "${addr}". Use the address the device’s Yggdrasil shows (it starts with 2) or its subnet (starting with 3, ending in ::/64).',
            { addr },
          ),
        )
      }
      if (seen.has(address)) continue
      seen.add(address)
      devices.push({ address, label: rest.join(' ') })
    }
    await writeStore(effects, { trustedDevices: devices })
    return null
  },
)
