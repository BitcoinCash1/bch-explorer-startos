import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

/**
 * Whether users may downgrade from this release to an earlier one. Set it per
 * release: `true` only when earlier versions can still read the data this one
 * leaves behind, `false` when this release is one-way.
 */
const ALLOW_DOWNGRADE = false

export const current = VersionInfo.of({
  version: '3.22.0:4',
  releaseNotes: {
    en_US:
      'A new install can now write to its cache folder, instead of filling the log with permission errors.',
    es_ES:
      'Una instalación nueva ya puede escribir en su carpeta de caché, en lugar de llenar el registro de errores de permisos.',
    de_DE:
      'Eine Neuinstallation kann jetzt in ihren Cache-Ordner schreiben, statt das Log mit Berechtigungsfehlern zu füllen.',
    pl_PL:
      'Nowa instalacja może teraz zapisywać w swoim folderze pamięci podręcznej, zamiast zapełniać log błędami uprawnień.',
    fr_FR:
      'Une nouvelle installation peut maintenant écrire dans son dossier de cache, au lieu de remplir le journal d’erreurs de permission.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: ALLOW_DOWNGRADE ? async () => {} : IMPOSSIBLE,
  },
})
