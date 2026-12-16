import { yggdrasilConf } from '../fileModels/yggdrasil.conf'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { nodeAddress, nodeSubnet, peerPort, publicKeyOf } from '../utils'

export const nodeInfo = sdk.Action.withoutInput(
  'node-info',

  async () => ({
    name: i18n('Node Info'),
    description: i18n(
      'Show this node’s Yggdrasil address, subnet and public key',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: i18n('Network'),
    visibility: 'enabled',
  }),

  async () => {
    const conf = await yggdrasilConf.read().once()
    if (!conf?.PrivateKey)
      throw new Error(i18n('Yggdrasil has no private key yet'))
    const key = conf.PrivateKey
    const item = (name: string, value: string, description: string | null) => ({
      type: 'single' as const,
      name,
      description,
      value,
      masked: false,
      copyable: true,
      qr: false,
      launchable: false,
    })
    return {
      version: '1',
      title: i18n('Node Info'),
      message: i18n(
        'The node address is this server’s own identity on the mesh. Services you add to the mesh get their own addresses from the subnet, so they can keep their usual ports.',
      ),
      result: {
        type: 'group',
        value: [
          item(i18n('Node address'), nodeAddress(key), null),
          item(i18n('Subnet'), nodeSubnet(key), null),
          item(
            i18n('Public key'),
            publicKeyOf(key).toString('hex'),
            i18n('Give this to a peer that limits who may connect to it'),
          ),
          item(
            i18n('Incoming peering'),
            conf.Listen.length
              ? i18n(
                  'On, port ${port}: peers use tls://<this server’s address>:${port}',
                  {
                    port: peerPort,
                  },
                )
              : i18n('Off'),
            null,
          ),
        ],
      },
    }
  },
)
