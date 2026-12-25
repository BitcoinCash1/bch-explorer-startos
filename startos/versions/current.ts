import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.22.1:0',
  releaseNotes: {
    en_US: 'Updates BCH Explorer to upstream 3.22.1.',
    es_ES: 'Actualiza BCH Explorer a la versión upstream 3.22.1.',
    de_DE: 'Aktualisiert BCH Explorer auf Upstream 3.22.1.',
    pl_PL: 'Aktualizuje BCH Explorer do wersji upstream 3.22.1.',
    fr_FR: 'Met à jour BCH Explorer vers la version amont 3.22.1.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
