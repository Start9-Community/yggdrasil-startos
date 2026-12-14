import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.5.15:2',
  releaseNotes: {
    en_US:
      'Initial release for StartOS. [Yggdrasil 0.5.15 release notes](https://github.com/yggdrasil-network/yggdrasil-go/releases/tag/v0.5.15)',
    es_ES:
      'Versión inicial para StartOS. [Notas de la versión 0.5.15 de Yggdrasil](https://github.com/yggdrasil-network/yggdrasil-go/releases/tag/v0.5.15)',
    de_DE:
      'Erstveröffentlichung für StartOS. [Versionshinweise zu Yggdrasil 0.5.15](https://github.com/yggdrasil-network/yggdrasil-go/releases/tag/v0.5.15)',
    pl_PL:
      'Pierwsze wydanie dla StartOS. [Informacje o wydaniu Yggdrasil 0.5.15](https://github.com/yggdrasil-network/yggdrasil-go/releases/tag/v0.5.15)',
    fr_FR:
      'Version initiale pour StartOS. [Notes de version de Yggdrasil 0.5.15](https://github.com/yggdrasil-network/yggdrasil-go/releases/tag/v0.5.15)',
  },
  migrations: {
    up: async () => {},
    down: IMPOSSIBLE,
  },
})
