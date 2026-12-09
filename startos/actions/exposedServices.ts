import { liveExports } from '../exports'
import { present, storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { bracket } from '../utils'

export const exposedServices = sdk.Action.withoutInput(
  'exposed-services',

  async () => ({
    name: i18n('Exposed Services'),
    description: i18n(
      'Review every service you have put on the Yggdrasil network and who can reach it',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: i18n('Access'),
    visibility: 'enabled',
  }),

  async ({ effects }) => {
    const { exports: live, trusted } = await liveExports(effects, 'once')
    const stored = present(await storeJson.read((s) => s.exports).once())
    const liveIds = new Set(live.map((x) => x.id))
    const label = (access: string) =>
      access === 'anyone'
        ? i18n('Anyone on the Yggdrasil network')
        : i18n('Trusted devices only')
    const rows = [
      ...live.map((x) => ({
        name: `${x.export.packageId} (${x.export.hostId})`,
        value: `${bracket(x.address)}:${x.port}`,
        description: label(x.export.access),
      })),
      ...Object.entries(stored)
        .filter(([id]) => !liveIds.has(id))
        .map(([, e]) => ({
          name: `${e.packageId} (${e.hostId})`,
          value: i18n('Paused: the interface is not available right now'),
          description: label(e.access),
        })),
    ]
    return {
      version: '1',
      title: i18n('Exposed Services'),
      message: rows.length
        ? i18n(
            '${devices} trusted device(s). Remove or change an address from the service’s interface page.',
            { devices: trusted.length },
          )
        : i18n(
            'Nothing is on the Yggdrasil network. To add a service, open its interface page and add a Yggdrasil address.',
          ),
      result: {
        type: 'group',
        value: rows.map((r) => ({
          type: 'single' as const,
          name: r.name,
          description: r.description,
          value: r.value,
          masked: false,
          copyable: true,
          qr: false,
          launchable: false,
        })),
      },
    }
  },
)
