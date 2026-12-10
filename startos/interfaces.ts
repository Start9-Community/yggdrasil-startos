import { yggdrasilConf } from './fileModels/yggdrasil.conf'
import { i18n } from './i18n'
import { sdk } from './sdk'
import { peerHostId, peerPort } from './utils'

/**
 * The peering listener exists only while incoming peering is on. Yggdrasil
 * terminates its own TLS on it.
 */
export const setInterfaces = sdk.setupInterfaces(async ({ effects }) => {
  const listening = await yggdrasilConf
    .read((c) => c.Listen.length > 0)
    .const(effects)
  if (!listening) return []

  const origin = await sdk.MultiHost.of(effects, peerHostId).bindPort(
    peerPort,
    {
      protocol: null,
      transport: ['tcp'],
      preferredExternalPort: peerPort,
      addSsl: null,
      secure: { ssl: true },
    },
  )
  const peering = sdk.createInterface(effects, {
    name: i18n('Peering'),
    id: 'peering',
    description: i18n(
      'Other Yggdrasil nodes connect here with a tls:// peer address. To accept peers from the internet, forward this port on your router.',
    ),
    type: 'p2p',
    masked: false,
    schemeOverride: { ssl: 'tls', noSsl: 'tls' },
    username: null,
    path: '',
    query: {},
  })
  return [await origin.export([peering])]
})
