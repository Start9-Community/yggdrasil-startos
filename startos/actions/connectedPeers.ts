import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { adminRequest, Peer } from '../utils'

export const connectedPeers = sdk.Action.withoutInput(
  'connected-peers',

  async () => ({
    name: i18n('Connected Peers'),
    description: i18n('List the peers this node is connected to right now'),
    warning: null,
    allowedStatuses: 'only-running',
    group: i18n('Network'),
    visibility: 'enabled',
  }),

  async () => {
    const peers =
      (await adminRequest<{ peers?: Peer[] }>('getpeers')).peers ?? []
    const up = peers.filter((p) => p.up)
    return {
      version: '1',
      title: i18n('Connected Peers'),
      message: up.length
        ? i18n('${n} peer(s) connected', { n: up.length })
        : i18n('No peers connected. Add peers with the Peering action.'),
      result: {
        type: 'group',
        value: up.map((p) => ({
          type: 'single' as const,
          name: `${p.inbound ? '←' : '→'} ${p.remote ?? ''}`,
          description: p.key ?? null,
          value: p.uptime
            ? i18n('Up ${minutes} min', { minutes: Math.round(p.uptime / 60) })
            : '',
          masked: false,
          copyable: false,
          qr: false,
          launchable: false,
        })),
      },
    }
  },
)
