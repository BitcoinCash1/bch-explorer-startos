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
- Fix: the explorer now starts even when its cache folder cannot be prepared. It then runs without the disk cache.
- Fix: a pruned Bitcoin Cash Node could never complete the task that the explorer puts on it. The task now turns pruning off too.
- New "Node" health check: it fails when the explorer gets no blocks from the node. Before, all checks were green and the explorer stayed empty.
- Fix: a node on testnet3 or regtest now shows a failing "Node" check. A testnet3 node was shown as mainnet before.
- Fix: with Knuth as the node, the total of the mempool fees was 100,000,000 times too high.`,
    es_ES: `- Corrección: una comprobación de estado podía quedarse bloqueada y detener el servicio podía tardar más de lo debido.
- Corrección: el explorador arranca ahora aunque no se pueda preparar su carpeta de caché. En ese caso funciona sin la caché en disco.
- Corrección: un Bitcoin Cash Node con poda nunca podía completar la tarea que el explorador crea en él. La tarea ahora también desactiva la poda.
- Nueva comprobación de estado "Nodo": falla cuando el explorador no recibe bloques del nodo. Antes todas las comprobaciones estaban en verde y el explorador quedaba vacío.
- Corrección: un nodo en testnet3 o regtest muestra ahora la comprobación "Nodo" fallida. Antes, un nodo en testnet3 se mostraba como mainnet.
- Corrección: con Knuth como nodo, el total de comisiones de la mempool era 100.000.000 de veces demasiado alto.`,
    de_DE: `- Korrektur: Eine Zustandsprüfung konnte hängen bleiben, und das Stoppen des Dienstes konnte länger dauern als nötig.
- Korrektur: Der Explorer startet jetzt auch dann, wenn sein Cache-Ordner nicht vorbereitet werden kann. Er läuft dann ohne den Festplatten-Cache.
- Korrektur: Ein Bitcoin Cash Node mit Pruning konnte die Aufgabe des Explorers nie abschließen. Die Aufgabe schaltet jetzt auch das Pruning aus.
- Neue Zustandsprüfung "Knoten": Sie schlägt fehl, wenn der Explorer keine Blöcke vom Knoten bekommt. Vorher waren alle Prüfungen grün, und der Explorer blieb leer.
- Korrektur: Ein Knoten auf testnet3 oder regtest zeigt jetzt eine fehlgeschlagene Prüfung "Knoten". Ein Knoten auf testnet3 wurde vorher als Mainnet angezeigt.
- Korrektur: Mit Knuth als Knoten war die Summe der Mempool-Gebühren 100.000.000-mal zu hoch.`,
    pl_PL: `- Poprawka: kontrola stanu mogła się zawiesić, a zatrzymanie usługi mogło trwać dłużej, niż powinno.
- Poprawka: eksplorator uruchamia się teraz także wtedy, gdy nie można przygotować jego folderu pamięci podręcznej. Działa wtedy bez pamięci podręcznej na dysku.
- Poprawka: Bitcoin Cash Node z przycinaniem nigdy nie mógł ukończyć zadania, które tworzy na nim eksplorator. Zadanie wyłącza teraz także przycinanie.
- Nowa kontrola stanu "Węzeł": zgłasza błąd, gdy eksplorator nie otrzymuje bloków z węzła. Wcześniej wszystkie kontrole były zielone, a eksplorator pozostawał pusty.
- Poprawka: węzeł w sieci testnet3 lub regtest pokazuje teraz błąd kontroli "Węzeł". Wcześniej węzeł w sieci testnet3 był pokazywany jako mainnet.
- Poprawka: z węzłem Knuth suma opłat w mempoolu była 100 000 000 razy za wysoka.`,
    fr_FR: `- Correction : une vérification d’état pouvait rester bloquée et l’arrêt du service pouvait prendre plus de temps que nécessaire.
- Correction : l’explorateur démarre désormais même si son dossier de cache ne peut pas être préparé. Il fonctionne alors sans le cache sur disque.
- Correction : un Bitcoin Cash Node élagué ne pouvait jamais terminer la tâche que l’explorateur crée sur lui. La tâche désactive maintenant aussi l’élagage.
- Nouvelle vérification d’état « Nœud » : elle échoue quand l’explorateur ne reçoit aucun bloc du nœud. Avant, toutes les vérifications étaient au vert et l’explorateur restait vide.
- Correction : un nœud sur testnet3 ou regtest affiche maintenant une vérification « Nœud » en échec. Un nœud sur testnet3 était affiché comme mainnet auparavant.
- Correction : avec Knuth comme nœud, le total des frais du mempool était 100 000 000 de fois trop élevé.`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: ALLOW_DOWNGRADE ? async () => {} : IMPOSSIBLE,
  },
})
