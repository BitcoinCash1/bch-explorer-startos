import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

/**
 * Whether users may downgrade from this release to an earlier one. Set it per
 * release: `true` only when earlier versions can still read the data this one
 * leaves behind, `false` when this release is one-way.
 */
const ALLOW_DOWNGRADE = false

export const current = VersionInfo.of({
  version: '3.22.0:1',
  releaseNotes: {
    en_US:
      'With Flowee selected, transactions are read from the block Fulcrum BCH names, so older transactions and coinbases load in full, and an unknown transaction id is reported as not found instead of as an empty pending transaction.',
    es_ES:
      'Con Flowee seleccionado, las transacciones se leen del bloque que indica Fulcrum BCH, de modo que las transacciones antiguas y las coinbase se cargan completas, y un identificador de transacción desconocido se muestra como no encontrado en lugar de como una transacción pendiente vacía.',
    de_DE:
      'Mit Flowee als Knoten werden Transaktionen aus dem Block gelesen, den Fulcrum BCH nennt. Ältere Transaktionen und Coinbase-Transaktionen werden dadurch vollständig geladen, und eine unbekannte Transaktions-ID wird als nicht gefunden gemeldet statt als leere ausstehende Transaktion.',
    pl_PL:
      'Gdy wybrany jest Flowee, transakcje są odczytywane z bloku wskazanego przez Fulcrum BCH, więc starsze transakcje i transakcje coinbase wczytują się w całości, a nieznany identyfikator transakcji jest zgłaszany jako nieznaleziony zamiast jako pusta oczekująca transakcja.',
    fr_FR:
      'Avec Flowee sélectionné, les transactions sont lues dans le bloc indiqué par Fulcrum BCH : les anciennes transactions et les coinbase s’affichent en entier, et un identifiant de transaction inconnu est signalé comme introuvable au lieu d’une transaction en attente vide.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: ALLOW_DOWNGRADE ? async () => {} : IMPOSSIBLE,
  },
})
