import { setupManifest } from '@start9labs/start-sdk'
import { yggdrasilCommit, yggdrasilVersion } from '../utils'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'yggdrasil',
  title: 'Yggdrasil',
  license: 'LGPL-3.0-only',
  packageRepo: 'https://github.com/Start9-Community/yggdrasil-startos',
  upstreamRepo: 'https://github.com/yggdrasil-network/yggdrasil-go',
  marketingUrl: 'https://yggdrasil-network.github.io/',
  donationUrl: null,
  description: { short, long },
  volumes: ['main'],
  images: {
    yggdrasil: {
      source: {
        dockerBuild: {
          buildArgs: {
            YGGDRASIL_VERSION: yggdrasilVersion,
            YGGDRASIL_COMMIT: yggdrasilCommit,
          },
        },
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
  // Yggdrasil brings up its own tun interface (ygg0).
  virtualNetworking: true,
  // Offers a Yggdrasil address on every service's interface page.
  plugins: ['url-v0'],
})
