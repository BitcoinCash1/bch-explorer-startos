import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

/**
 * Whether users may downgrade from this release to an earlier one. Set it per
 * release: `true` only when earlier versions can still read the data this one
 * leaves behind, `false` when this release is one-way.
 */
const ALLOW_DOWNGRADE = false

export const current = VersionInfo.of({
  version: '3.19.3:1',
  releaseNotes: {
    en_US:
      'BCH Explorer 3.19.3 on the latest StartOS packaging. The explorer now reads your node’s network and RPC login from the small file the node shares for other services, instead of opening the node’s data, so update your node first: Bitcoin Cash Node 29.0.0:17, Bitcoin Cash Daemon 0.22.2:8, Flowee the Hub 2026.5.2:19 or Knuth 1.10.0:1 or newer. Knuth can be chosen as the node. The Web UI no longer serves the backend’s internal maintenance endpoints, addresses are checked against their checksum before they are looked up, and Repair MariaDB now runs only while the explorer is stopped. The backend image also carries an updated certificate store and compression library.',
    es_ES:
      'BCH Explorer 3.19.3 con el empaquetado más reciente de StartOS. El explorador ahora lee la red y el inicio de sesión RPC de tu nodo desde el pequeño archivo que el nodo comparte con otros servicios, en lugar de abrir los datos del nodo, así que actualiza primero tu nodo: Bitcoin Cash Node 29.0.0:17, Bitcoin Cash Daemon 0.22.2:8, Flowee the Hub 2026.5.2:19 o Knuth 1.10.0:1 o posterior. Knuth se puede elegir como nodo. La interfaz web ya no expone los endpoints internos de mantenimiento del backend, las direcciones se comprueban con su suma de verificación antes de consultarlas y Reparar MariaDB solo se ejecuta con el explorador detenido. La imagen del backend incluye además un almacén de certificados y una biblioteca de compresión actualizados.',
    de_DE:
      'BCH Explorer 3.19.3 mit der neuesten StartOS-Paketierung. Der Explorer liest Netzwerk und RPC-Anmeldung Ihres Knotens jetzt aus der kleinen Datei, die der Knoten für andere Dienste freigibt, statt die Daten des Knotens zu öffnen. Aktualisieren Sie daher zuerst Ihren Knoten: Bitcoin Cash Node 29.0.0:17, Bitcoin Cash Daemon 0.22.2:8, Flowee the Hub 2026.5.2:19 oder Knuth 1.10.0:1 oder neuer. Knuth kann als Knoten gewählt werden. Die Weboberfläche stellt die internen Wartungsendpunkte des Backends nicht mehr bereit, Adressen werden vor der Abfrage anhand ihrer Prüfsumme geprüft, und MariaDB reparieren läuft nur noch bei gestopptem Explorer. Das Backend-Image enthält außerdem einen aktualisierten Zertifikatsspeicher und eine aktualisierte Kompressionsbibliothek.',
    pl_PL:
      'BCH Explorer 3.19.3 w najnowszym pakowaniu StartOS. Eksplorator odczytuje teraz sieć i dane logowania RPC węzła z małego pliku, który węzeł udostępnia innym usługom, zamiast otwierać dane węzła, więc najpierw zaktualizuj węzeł: Bitcoin Cash Node 29.0.0:17, Bitcoin Cash Daemon 0.22.2:8, Flowee the Hub 2026.5.2:19 lub Knuth 1.10.0:1 albo nowszy. Knuth można wybrać jako węzeł. Interfejs WWW nie udostępnia już wewnętrznych punktów końcowych konserwacji backendu, adresy są sprawdzane pod kątem sumy kontrolnej przed wyszukaniem, a Napraw MariaDB działa tylko przy zatrzymanym eksploratorze. Obraz backendu zawiera też zaktualizowany magazyn certyfikatów i bibliotekę kompresji.',
    fr_FR:
      'BCH Explorer 3.19.3 avec le dernier empaquetage StartOS. L’explorateur lit désormais le réseau et l’identifiant RPC de votre nœud dans le petit fichier que le nœud partage avec les autres services, au lieu d’ouvrir les données du nœud ; mettez donc d’abord votre nœud à jour : Bitcoin Cash Node 29.0.0:17, Bitcoin Cash Daemon 0.22.2:8, Flowee the Hub 2026.5.2:19 ou Knuth 1.10.0:1 ou plus récent. Knuth peut être choisi comme nœud. L’interface web n’expose plus les points de terminaison de maintenance internes du backend, les adresses sont vérifiées par leur somme de contrôle avant d’être recherchées, et Réparer MariaDB ne s’exécute plus que lorsque l’explorateur est arrêté. L’image du backend embarque aussi un magasin de certificats et une bibliothèque de compression mis à jour.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: ALLOW_DOWNGRADE ? async () => {} : IMPOSSIBLE,
  },
})
