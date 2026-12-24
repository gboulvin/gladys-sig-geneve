# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-10

### Added

- First version of the SIG Genève integration: electricity, water and gas devices with their tariff (manual or read online from a https URL) and meter index.
- `tariff_changed` scene trigger, `record_reading` and `refresh_tariffs` scene actions, and the `energy_overview` dashboard widget.
- Manifest texts in English, French, German and Spanish; documentation in the same four languages; new cover image.
- Integration limited to Switzerland (`countries: ["CH"]`), cloud transport.

### Changed

- Integration SDK checked at its latest version (0.16.1, no bump needed).

### Removed

- The template's demo devices (weather station, plug, light, switch, motion sensor, camera), Open-Meteo example and demo manifest entries.

[Unreleased]: https://github.com/gboulvin/gladys-sig-geneve/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-sig-geneve/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-sig-geneve/releases/tag/v1.1.0
