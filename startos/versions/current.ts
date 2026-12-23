import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

/**
 * Whether users may downgrade from this release to an earlier one. Set it per
 * release: `true` only when earlier versions can still read the data this one
 * leaves behind, `false` when this release is one-way.
 */
const ALLOW_DOWNGRADE = false

export const current = VersionInfo.of({
  version: '3.22.0:5',
  releaseNotes: {
    en_US: `- Fix: a health check could get stuck, and stopping the service could take longer than it should.
- Fix: the explorer now starts even when its cache folder cannot be prepared. It then runs without the disk cache.`,
    es_ES: `- Corrección: una comprobación de estado podía quedarse bloqueada y detener el servicio podía tardar más de lo debido.
- Corrección: el explorador arranca ahora aunque no se pueda preparar su carpeta de caché. En ese caso funciona sin la caché en disco.`,
    de_DE: `- Korrektur: Eine Zustandsprüfung konnte hängen bleiben, und das Stoppen des Dienstes konnte länger dauern als nötig.
- Korrektur: Der Explorer startet jetzt auch dann, wenn sein Cache-Ordner nicht vorbereitet werden kann. Er läuft dann ohne den Festplatten-Cache.`,
    pl_PL: `- Poprawka: kontrola stanu mogła się zawiesić, a zatrzymanie usługi mogło trwać dłużej, niż powinno.
- Poprawka: eksplorator uruchamia się teraz także wtedy, gdy nie można przygotować jego folderu pamięci podręcznej. Działa wtedy bez pamięci podręcznej na dysku.`,
    fr_FR: `- Correction : une vérification d’état pouvait rester bloquée et l’arrêt du service pouvait prendre plus de temps que nécessaire.
- Correction : l’explorateur démarre désormais même si son dossier de cache ne peut pas être préparé. Il fonctionne alors sans le cache sur disque.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: ALLOW_DOWNGRADE ? async () => {} : IMPOSSIBLE,
  },
})
