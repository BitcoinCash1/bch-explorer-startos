import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

/**
 * Whether users may downgrade from this release to an earlier one. Set it per
 * release: `true` only when earlier versions can still read the data this one
 * leaves behind, `false` when this release is one-way.
 */
const ALLOW_DOWNGRADE = false

export const current = VersionInfo.of({
  version: '3.22.0:3',
  releaseNotes: {
    en_US:
      'Uses the published 3.22.0 backend image directly, which already carries the certificate and Brotli fixes this package used to add. An output the node returns without a script no longer breaks a transaction page, and with Flowee selected the backend keeps its full memory limit.',
    es_ES:
      'Usa directamente la imagen 3.22.0 publicada del backend, que ya incluye las correcciones de certificados y de Brotli que antes añadía este paquete. Una salida que el nodo devuelve sin script ya no rompe la página de una transacción, y con Flowee seleccionado el backend conserva su límite de memoria completo.',
    de_DE:
      'Verwendet direkt das veröffentlichte Backend-Image 3.22.0, das die Zertifikats- und Brotli-Korrekturen bereits enthält, die dieses Paket bisher ergänzt hat. Eine Ausgabe, die der Knoten ohne Skript liefert, lässt eine Transaktionsseite nicht mehr scheitern, und mit Flowee als Knoten behält das Backend sein volles Speicherlimit.',
    pl_PL:
      'Używa bezpośrednio opublikowanego obrazu backendu 3.22.0, który zawiera już poprawki certyfikatów i Brotli dodawane wcześniej przez ten pakiet. Wyjście zwrócone przez węzeł bez skryptu nie psuje już strony transakcji, a przy wybranym Flowee backend zachowuje pełny limit pamięci.',
    fr_FR:
      'Utilise directement l’image 3.22.0 publiée du backend, qui contient déjà les correctifs de certificats et de Brotli que ce paquet ajoutait. Une sortie renvoyée sans script par le nœud ne casse plus la page d’une transaction, et avec Flowee sélectionné le backend conserve toute sa limite de mémoire.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: ALLOW_DOWNGRADE ? async () => {} : IMPOSSIBLE,
  },
})
