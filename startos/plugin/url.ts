import { addAddress } from '../actions/addAddress'
import { AddressInfo, removeAddress } from '../actions/removeAddress'
import { setAccess } from '../actions/setAccess'
import { liveExports } from '../exports'
import { sdk } from '../sdk'
import { bracket } from '../utils'

/** Puts "Add Yggdrasil Address" on every service interface in StartOS. */
export const registerUrlPlugin = sdk.setupOnInit(async (effects) =>
  sdk.plugin.url.register(effects, { tableAction: addAddress }),
)

/** Lists each served address on its interface, beside the LAN and Tor ones. */
export const exportUrls = sdk.plugin.url.setupExportedUrls(
  async ({ effects }) => {
    const { exports } = await liveExports(effects, 'const')
    for (const x of exports) {
      const info: AddressInfo = { exportId: x.id }
      await sdk.plugin.url
        .exportUrl(effects, {
          hostnameInfo: {
            packageId: x.export.packageId,
            hostId: x.export.hostId,
            internalPort: x.export.internalPort,
            ssl: x.export.ssl,
            public: x.export.access === 'anyone',
            hostname: bracket(x.address),
            port: x.port,
            info,
          },
          removeAction: removeAddress,
          overflowActions: [setAccess],
        })
        .catch((e) => console.error(`Failed to export ${x.id}`, e))
    }
  },
)
