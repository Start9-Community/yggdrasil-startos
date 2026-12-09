import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.5.15:0',
  releaseNotes: {
    en_US: 'Initial release for StartOS: Yggdrasil 0.5.15.',
    es_ES: 'Lanzamiento inicial para StartOS: Yggdrasil 0.5.15.',
    de_DE: 'Erstveröffentlichung für StartOS: Yggdrasil 0.5.15.',
    pl_PL: 'Pierwsze wydanie dla StartOS: Yggdrasil 0.5.15.',
    fr_FR: 'Version initiale pour StartOS : Yggdrasil 0.5.15.',
  },
  migrations: {
    up: async () => {},
    down: IMPOSSIBLE,
  },
})
