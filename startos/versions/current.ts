import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.5.15:1',
  releaseNotes: {
    en_US: `Packaging update; Yggdrasil itself stays at 0.5.15.

- Requires StartOS 0.4.3 or later
- Port 14242 now accepts TCP only; it no longer opens UDP
- Stopping the service no longer waits for a health check in progress`,
    es_ES: `Actualización del paquete; Yggdrasil sigue en la versión 0.5.15.

- Requiere StartOS 0.4.3 o posterior
- El puerto 14242 ahora solo acepta TCP; ya no abre UDP
- Detener el servicio ya no espera a que termine una comprobación de estado en curso`,
    de_DE: `Paketaktualisierung; Yggdrasil selbst bleibt bei 0.5.15.

- Erfordert StartOS 0.4.3 oder neuer
- Port 14242 nimmt nur noch TCP an und öffnet kein UDP mehr
- Das Stoppen des Dienstes wartet nicht mehr auf eine laufende Zustandsprüfung`,
    pl_PL: `Aktualizacja pakietu; sam Yggdrasil pozostaje w wersji 0.5.15.

- Wymaga StartOS 0.4.3 lub nowszego
- Port 14242 przyjmuje teraz tylko TCP i nie otwiera już UDP
- Zatrzymanie usługi nie czeka już na trwające sprawdzanie stanu`,
    fr_FR: `Mise à jour du paquet ; Yggdrasil reste en version 0.5.15.

- Nécessite StartOS 0.4.3 ou version ultérieure
- Le port 14242 n'accepte plus que le TCP et n'ouvre plus d'UDP
- L'arrêt du service n'attend plus la fin d'une vérification d'état en cours`,
  },
  migrations: {
    up: async () => {},
    down: IMPOSSIBLE,
  },
})
