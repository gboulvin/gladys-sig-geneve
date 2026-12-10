# SIG Genève

Tarife und Zähler für Strom, Wasser und Gas der SIG (Services Industriels de Genève) in der Schweiz.

## Installation

Öffnen Sie in Gladys **Integrationen** und den Store der externen Integrationen, suchen Sie **SIG Genève** und klicken Sie auf **Installieren**. Warten Sie, bis der Container gestartet ist.

## Konfiguration

Öffnen Sie den Tab **Konfiguration**. Geben Sie die Tarife Ihrer SIG-Rechnung in CHF ein: Strom und Gas pro kWh, Wasser pro m³. Optional können Sie pro Dienst eine https-URL angeben, die den Tarif als JSON liefert (z. B. vom Open-Data-Portal der SIG), sowie den Namen des Feldes, das ihn enthält: Der Tarif wird dann online (Cloud) im gewählten Intervall gelesen, sonst gilt Ihr manueller Wert. Ein Konto oder Passwort ist nicht nötig.

## Verwendung

Die Integration erstellt drei Geräte: **SIG Strom**, **SIG Wasser** und **SIG Gas**. Jedes hat einen Wert _Tarif_ (CHF, regelmässig aktualisiert, mit Verlauf) und einen Wert _Zählerstand_ (kWh oder m³), den Sie mit der unten beschriebenen Szenenaktion erfassen.

## Szenen und Dashboards

**Auslöser** _Tarif geändert_: wird ausgelöst, wenn ein Tarif vom vorherigen abweicht (Filter nach Dienst; Variablen `energy`, `price`, `previous_price`). **Aktionen** _Zählerstand erfassen_ (Dienst und Wert, Ausgabe `index`) und _Tarife aktualisieren_ (Ausgabe `refreshed`). **Widget** _SIG-Übersicht_: Tarife und Zählerstände live, Quelle jedes Tarifs und eine Aktualisieren-Schaltfläche.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-sig-geneve/issues).
