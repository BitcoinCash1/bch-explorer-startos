import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

/**
 * Whether users may downgrade from this release to an earlier one. Set it per
 * release: `true` only when earlier versions can still read the data this one
 * leaves behind, `false` when this release is one-way.
 */
const ALLOW_DOWNGRADE = false

export const current = VersionInfo.of({
  version: '3.22.0:2',
  releaseNotes: {
    en_US:
      'With Flowee selected, block indexing reads coinbase and block transactions directly from Flowee without Fulcrum BCH, confirmation height comes from the Flowee block header, and a missing transaction is reported as not found only after Fulcrum BCH has indexed the Flowee chain tip.',
    es_ES:
      'Con Flowee seleccionado, la indexación de bloques lee las transacciones coinbase y del bloque directamente desde Flowee sin Fulcrum BCH, la altura de confirmación proviene del encabezado del bloque de Flowee, y una transacción ausente solo se informa como no encontrada cuando Fulcrum BCH ya ha indexado la punta de la cadena de Flowee.',
    de_DE:
      'Mit Flowee als Knoten liest die Blockindizierung Coinbase- und Blocktransaktionen direkt von Flowee ohne Fulcrum BCH, die Bestätigungshöhe stammt aus dem Flowee-Blockheader, und eine fehlende Transaktion wird erst als nicht gefunden gemeldet, wenn Fulcrum BCH die Flowee-Kettenspitze indexiert hat.',
    pl_PL:
      'Gdy wybrany jest Flowee, indeksowanie bloków odczytuje transakcje coinbase i transakcje bloku bezpośrednio z Flowee bez Fulcrum BCH, wysokość potwierdzenia pochodzi z nagłówka bloku Flowee, a brakująca transakcja jest zgłaszana jako nieznaleziona dopiero po zindeksowaniu przez Fulcrum BCH aktualnego szczytu łańcucha Flowee.',
    fr_FR:
      'Avec Flowee sélectionné, l’indexation des blocs lit directement les transactions coinbase et les transactions du bloc depuis Flowee sans Fulcrum BCH, la hauteur de confirmation provient de l’en-tête de bloc Flowee, et une transaction absente n’est signalée comme introuvable qu’une fois que Fulcrum BCH a indexé la pointe de la chaîne Flowee.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: ALLOW_DOWNGRADE ? async () => {} : IMPOSSIBLE,
  },
})
