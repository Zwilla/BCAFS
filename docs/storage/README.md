# Speicher

Speicher und Wahrheit sind getrennt.

## Unterstützte Backends

- SSD
- NAS
- OPFS
- IndexedDB
- Object Storage
- Cold Storage

## Ziel

Speicherorte austauschbar machen.

## Verfügbarkeit: Verankerung ist nicht Archiv

Dass Daten auf der Kette verankert sind, beweist ihre Existenz und Unversehrtheit, nicht ihre spätere Abrufbarkeit. Knoten dürfen alte Blöcke und verbrauchte Ausgaben verwerfen (SV Node `-prune`, Teranode-Pruner). BCAFS trennt deshalb drei Ebenen:

| Ebene | Wer | Was |
|---|---|---|
| **Eigene Kopie** (Pflicht) | Eigentümer, Empfänger | Chiffrat und BEEF der eigenen History-Book-Seiten, lokal und auf eigenen Sicherungen |
| **Verteilung** | bezahlte UHRP-Hosts (BRC-26), mehrere, mit Ablaufzeit und Verlängerung | Chiffrat und Archiv-Pakete, nach Hash abrufbar ([RFC-0105](../../RFC/RFC-0105.md)) |
| **Verankerung** | BSV-Kette | Hashes, Signaturen, Seiten; beweist Existenz und Reihenfolge |

Fallen alle UHRP-Hosts aus, bleibt der Hash gültig, aber er verweist auf nichts mehr. Dann hilft nur die eigene Kopie: erneut hochladen und neue Hosts bezahlen. Einzelheiten: [RFC-0300 §13a](../../RFC/RFC-0300.md), [RFC-0105](../../RFC/RFC-0105.md).
