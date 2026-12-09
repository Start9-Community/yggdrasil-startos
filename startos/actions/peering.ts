import { yggdrasilConf } from '../fileModels/yggdrasil.conf'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { peerPort, publicPeersSite } from '../utils'

const { InputSpec, Value } = sdk

const lines = (text: string | null | undefined) => [
  ...new Set(
    (text ?? '')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean),
  ),
]

const peerUri = String.raw`(?:tls|tcp|quic|ws|wss|socks|sockstls|unix)://\S+`
const publicKey = String.raw`[0-9a-fA-F]{64}`
const listOf = (re: string) => String.raw`\s*${re}(?:\s*\n\s*${re})*\s*`

const inputSpec = InputSpec.of({
  peers: Value.textarea({
    name: i18n('Peers'),
    description: i18n(
      'Nodes this server connects to, one peer address per line, such as tls://203.0.113.7:443. Use a friend’s node, or public peers near you from ${site} (Add Public Peers picks them for you).',
      { site: publicPeersSite },
    ),
    required: false,
    default: null,
    patterns: [
      {
        regex: listOf(peerUri),
        description: i18n(
          'One peer address per line, starting with tls://, tcp://, quic://, ws://, wss:// or socks://',
        ),
      },
    ],
  }),
  incoming: Value.toggle({
    name: i18n('Accept incoming peers'),
    description: i18n(
      'Let other nodes connect to this one on port ${port}. Needed for devices that peer with your server directly. To accept peers from the internet, also forward the port on your router.',
      { port: peerPort },
    ),
    default: false,
  }),
  allowedKeys: Value.textarea({
    name: i18n('Allowed peer keys'),
    description: i18n(
      'Optional. If set, only nodes with these public keys (one per line) may connect as incoming peers. This limits who can peer with this node; it does not limit who can reach your services. That is what Trusted Devices is for.',
    ),
    required: false,
    default: null,
    patterns: [
      {
        regex: listOf(publicKey),
        description: i18n('One 64-character hexadecimal public key per line'),
      },
    ],
  }),
})

export const peering = sdk.Action.withInput(
  'peering',

  async () => ({
    name: i18n('Peering'),
    description: i18n(
      'Choose the nodes this server connects to, and whether other nodes may connect to it',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: i18n('Network'),
    visibility: 'enabled',
  }),

  inputSpec,

  async () => {
    const conf = await yggdrasilConf.read().once()
    return {
      peers: conf?.Peers.join('\n') || null,
      incoming: (conf?.Listen.length ?? 0) > 0,
      allowedKeys: conf?.AllowedPublicKeys.join('\n') || null,
    }
  },

  async ({ effects, input }) => {
    const conf = await yggdrasilConf.read().once()
    // Whole-file write: merge would union the lists and never drop a peer.
    await yggdrasilConf.write(effects, {
      ...conf,
      Peers: lines(input.peers),
      Listen: input.incoming ? [`tls://[::]:${peerPort}`] : [],
      AllowedPublicKeys: lines(input.allowedKeys).map((k) => k.toLowerCase()),
    })
    return null
  },
)
