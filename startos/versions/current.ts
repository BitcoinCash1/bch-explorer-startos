import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.22.0:0',
  releaseNotes: {
    en_US: `Updates BCH Explorer to 3.22.0.

**Features**

- Address pages show recent activity as a strip of linked blocks
- Stale blocks can be browsed
- Transaction details show script bytes inline, with readable script and OP_RETURN text
- Charts offer a logarithmic scale, and Goggles a four-year range

**Fixes**

- An address page now reports a transaction the node fails to return instead of leaving it out
- Historical fiat prices are corrected
- A health check no longer gets stuck, and stopping the service no longer takes longer than it should
- A new install can now write to its cache folder, instead of filling the log with permission errors

**Security**

- Includes the November 2026 Node.js security fixes

[Full release notes](https://gitlab.melroy.org/bitcoincash/bitcoin-cash-explorer/-/releases)`,
    es_ES: `Actualiza BCH Explorer a 3.22.0.

**Novedades**

- Las páginas de dirección muestran la actividad reciente como una franja de bloques enlazados
- Se pueden explorar los bloques obsoletos
- Los detalles de la transacción muestran los bytes del script en línea, con el texto legible del script y de OP_RETURN
- Los gráficos ofrecen una escala logarítmica, y Goggles un rango de cuatro años

**Correcciones**

- Una página de dirección ahora informa de una transacción que el nodo no devuelve, en lugar de omitirla
- Se corrigen los precios históricos en moneda fiduciaria
- Una comprobación de estado ya no se queda bloqueada y detener el servicio ya no tarda más de lo debido
- Una instalación nueva ya puede escribir en su carpeta de caché, en lugar de llenar el registro de errores de permisos

**Seguridad**

- Incluye las correcciones de seguridad de Node.js de noviembre de 2026

[Notas de la versión completas](https://gitlab.melroy.org/bitcoincash/bitcoin-cash-explorer/-/releases)`,
    de_DE: `Aktualisiert BCH Explorer auf 3.22.0.

**Neu**

- Adressseiten zeigen die jüngste Aktivität als Leiste verlinkter Blöcke
- Veraltete Blöcke können eingesehen werden
- Transaktionsdetails zeigen die Skript-Bytes direkt an, mit lesbarem Skript- und OP_RETURN-Text
- Diagramme bieten eine logarithmische Skala und Goggles einen Zeitraum von vier Jahren

**Korrekturen**

- Eine Adressseite meldet jetzt eine Transaktion, die der Knoten nicht liefert, statt sie auszulassen
- Historische Fiat-Preise sind korrigiert
- Eine Zustandsprüfung bleibt nicht mehr hängen, und das Stoppen des Dienstes dauert nicht mehr länger als nötig
- Eine Neuinstallation kann jetzt in ihren Cache-Ordner schreiben, statt das Log mit Berechtigungsfehlern zu füllen

**Sicherheit**

- Enthält die Node.js-Sicherheitskorrekturen vom November 2026

[Vollständige Versionshinweise](https://gitlab.melroy.org/bitcoincash/bitcoin-cash-explorer/-/releases)`,
    pl_PL: `Aktualizuje BCH Explorer do wersji 3.22.0.

**Nowości**

- Strony adresów pokazują ostatnią aktywność jako pasek bloków z odnośnikami
- Można przeglądać przestarzałe bloki
- Szczegóły transakcji pokazują bajty skryptu bezpośrednio, z czytelnym tekstem skryptu i OP_RETURN
- Wykresy oferują skalę logarytmiczną, a Goggles czteroletni zakres

**Poprawki**

- Strona adresu zgłasza teraz transakcję, której węzeł nie zwrócił, zamiast ją pomijać
- Poprawiono historyczne ceny w walutach fiat
- Kontrola stanu już się nie zawiesza, a zatrzymanie usługi nie trwa już dłużej, niż powinno
- Nowa instalacja może teraz zapisywać w swoim folderze pamięci podręcznej, zamiast zapełniać log błędami uprawnień

**Bezpieczeństwo**

- Zawiera poprawki bezpieczeństwa Node.js z listopada 2026

[Pełne informacje o wydaniu](https://gitlab.melroy.org/bitcoincash/bitcoin-cash-explorer/-/releases)`,
    fr_FR: `Met à jour BCH Explorer vers 3.22.0.

**Nouveautés**

- Les pages d’adresse affichent l’activité récente sous forme d’une bande de blocs cliquables
- Les blocs orphelins peuvent être consultés
- Les détails d’une transaction affichent les octets du script en ligne, avec le texte lisible du script et de OP_RETURN
- Les graphiques proposent une échelle logarithmique, et Goggles une plage de quatre ans

**Corrections**

- Une page d’adresse signale désormais une transaction que le nœud ne renvoie pas, au lieu de l’omettre
- Les prix historiques en monnaie fiduciaire sont corrigés
- Une vérification d’état ne reste plus bloquée et l’arrêt du service ne prend plus plus de temps que nécessaire
- Une nouvelle installation peut maintenant écrire dans son dossier de cache, au lieu de remplir le journal d’erreurs de permission

**Sécurité**

- Inclut les correctifs de sécurité Node.js de novembre 2026

[Notes de version complètes](https://gitlab.melroy.org/bitcoincash/bitcoin-cash-explorer/-/releases)`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
