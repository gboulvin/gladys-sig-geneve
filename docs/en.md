# SIG Genève

Electricity, water and gas tariffs and meters from SIG (Services Industriels de Genève), Switzerland.

## Installation

In Gladys, open **Integrations**, then the external integrations store, search for **SIG Genève** and click **Install**. Wait for the container to start.

## Configuration

Open the **Configuration** tab. Enter the tariffs of your SIG invoice in CHF: electricity and gas per kWh, water per m³. Optionally give, per service, a https URL returning the tariff as JSON (for example from the SIG open data portal) and the name of the field holding it: the tariff is then read online (cloud) at the chosen interval, otherwise your manual value is used. No account or password is needed.

## Usage

The integration creates three devices: **SIG Electricity**, **SIG Water** and **SIG Gas**. Each one has a _tariff_ feature (CHF, refreshed regularly, with history) and an _index_ feature (meter reading in kWh or m³) that you fill with the scene action below.

## Scenes and dashboards

**Trigger** _Tariff changed_: fired when a tariff differs from the previous one (filter by service; variables `energy`, `price`, `previous_price`). **Actions** _Record a meter reading_ (service and value, output `index`) and _Refresh the tariffs_ (output `refreshed`). **Widget** _SIG overview_: live tariffs and indexes, the source of each tariff and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-sig-geneve/issues).
