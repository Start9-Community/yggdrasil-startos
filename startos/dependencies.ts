import { storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import { sdk } from './sdk'

/** Tor's SOCKS proxy carries every peer connection in Tor mode. */
const tor = sdk.Dependency.optional('tor', {
  description: i18n(
    'Carries all of Yggdrasil’s peer connections when Network Privacy is set to Through Tor',
  ),
  metadata: {
    title: 'Tor',
    icon: 'https://raw.githubusercontent.com/Start9Labs/tor-startos/3f3be49e6072f630490f2fec128d4f033cc2a2df/icon.svg',
  },
  // The first release that serves SOCKS to other services.
  versionRange: '>=0.4.9.11:2',
  kind: 'running',
  healthChecks: ['tor'],
  enabled: async ({ effects }) =>
    (await storeJson.read((s) => s.privacy).const(effects)) === 'tor',
})

export const dependencies = sdk.Dependencies.of().addDependency(tor)
