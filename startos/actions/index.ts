import { sdk } from '../sdk'
import { addAddress } from './addAddress'
import { addPublicPeers } from './addPublicPeers'
import { networkPrivacy } from './networkPrivacy'
import { connectedPeers } from './connectedPeers'
import { exposedServices } from './exposedServices'
import { nodeInfo } from './nodeInfo'
import { peering } from './peering'
import { removeAddress } from './removeAddress'
import { setAccess } from './setAccess'
import { trustedDevices } from './trustedDevices'

export const actions = sdk.Actions.of()
  .addAction(nodeInfo)
  .addAction(addPublicPeers)
  .addAction(peering)
  .addAction(networkPrivacy)
  .addAction(connectedPeers)
  .addAction(trustedDevices)
  .addAction(exposedServices)
  .addAction(addAddress)
  .addAction(removeAddress)
  .addAction(setAccess)
