import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.22.0:0',
  releaseNotes: {
    en_US:
      'Updates BCH Explorer to upstream 3.22.0. The backend now runs the published upstream image directly, since 3.22.0 already includes the fixed certificate store and libbrotli1 that the temporary build layer provided.',
    es_ES:
      'Actualiza BCH Explorer a la versión upstream 3.22.0. El backend ahora usa directamente la imagen publicada de upstream, ya que 3.22.0 incluye el almacén de certificados corregido y libbrotli1 que proporcionaba la capa de compilación temporal.',
    de_DE:
      'Aktualisiert BCH Explorer auf Upstream 3.22.0. Das Backend verwendet jetzt direkt das veröffentlichte Upstream-Image, da 3.22.0 bereits den korrigierten Zertifikatsspeicher und libbrotli1 enthält, die die temporäre Build-Schicht bereitstellte.',
    pl_PL:
      'Aktualizuje BCH Explorer do wersji upstream 3.22.0. Backend korzysta teraz bezpośrednio z opublikowanego obrazu upstream, ponieważ 3.22.0 zawiera już naprawiony magazyn certyfikatów i libbrotli1, które dostarczała tymczasowa warstwa kompilacji.',
    fr_FR:
      'Met à jour BCH Explorer vers la version amont 3.22.0. Le backend utilise désormais directement l’image publiée en amont, car la 3.22.0 inclut déjà le magasin de certificats corrigé et libbrotli1 fournis par la couche de compilation temporaire.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
