import { yggdrasilConf } from '../fileModels/yggdrasil.conf'
import { storeJson, writeStore } from '../fileModels/store.json'
import { sdk } from '../sdk'
import { adminEndpoint, ifName, newPrivateKey } from '../utils'

/**
 * Creates the node's key on first install (a restore brings the old one back,
 * and with it the same addresses), and pins the settings the package depends
 * on: the interface name the firewall matches, the admin API on loopback, no
 * multicast discovery (the container is not on your LAN), and node info kept
 * private.
 */
export const seedConfig = sdk.setupOnInit(async (effects) => {
  const conf = await yggdrasilConf.read().once()
  const next = {
    ...conf,
    PrivateKey: conf?.PrivateKey ?? newPrivateKey(),
    Peers: conf?.Peers ?? [],
    Listen: conf?.Listen ?? [],
    AllowedPublicKeys: conf?.AllowedPublicKeys ?? [],
    IfName: ifName,
    IfMTU: 65535,
    AdminListen: adminEndpoint,
    MulticastInterfaces: [],
    NodeInfoPrivacy: true,
  }
  if (JSON.stringify(next) !== JSON.stringify(conf)) {
    await yggdrasilConf.write(effects, next)
  }
  if (!(await storeJson.read().once())) await writeStore(effects, {})
})
