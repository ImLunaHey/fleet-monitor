# Changelog

## [0.7.1](https://github.com/ImLunaHey/fleet-monitor/compare/v0.7.0...v0.7.1) (2026-12-21)


### Bug Fixes

* **dashboard:** show CPU usage as 100% per logical core ([#14](https://github.com/ImLunaHey/fleet-monitor/issues/14)) ([90c4dca](https://github.com/ImLunaHey/fleet-monitor/commit/90c4dca75ae9877558b2a626fff932c9a0b46acb))

## [0.7.0](https://github.com/ImLunaHey/fleet-monitor/compare/v0.6.0...v0.7.0) (2026-12-15)


### Features

* **dashboard:** show optional fan labels beside speeds ([#12](https://github.com/ImLunaHey/fleet-monitor/issues/12)) ([95c6cbe](https://github.com/ImLunaHey/fleet-monitor/commit/95c6cbea7f104a754811969b3e4eb517035a23ae))

## [0.6.0](https://github.com/ImLunaHey/fleet-monitor/compare/v0.5.0...v0.6.0) (2026-12-15)


### Features

* **dashboard:** show fan speeds on machine cards ([#11](https://github.com/ImLunaHey/fleet-monitor/issues/11)) ([51cb253](https://github.com/ImLunaHey/fleet-monitor/commit/51cb253f3689bae75b32dac2138fd9ca655a94f0))


### Bug Fixes

* **collector:** isolate service checks and release locks before HTTP writes ([#7](https://github.com/ImLunaHey/fleet-monitor/issues/7)) ([bf7317c](https://github.com/ImLunaHey/fleet-monitor/commit/bf7317cbd3afad35dcb0e5ed3a549e97fe312deb))
* **dashboard:** retry startup configuration and skip duplicate history writes ([#8](https://github.com/ImLunaHey/fleet-monitor/issues/8)) ([0c44d86](https://github.com/ImLunaHey/fleet-monitor/commit/0c44d86e0e5d9ffbaa01ae3bf7fa89440af4bc7a))

## [0.5.0](https://github.com/ImLunaHey/fleet-monitor/compare/v0.4.0...v0.5.0) (2026-11-25)


### Features

* **dashboard:** add LAN QR access and responsive touch layouts ([#4](https://github.com/ImLunaHey/fleet-monitor/issues/4)) ([d42ece3](https://github.com/ImLunaHey/fleet-monitor/commit/d42ece3bf09326a62b5fe11b9ea4de68f7c713a3))
* **telemetry:** show passive process rankings and ZFS ARC memory ([#6](https://github.com/ImLunaHey/fleet-monitor/issues/6)) ([d130a02](https://github.com/ImLunaHey/fleet-monitor/commit/d130a02952e7464302ba69c581bdcecd426d11c5))

## [0.4.0](https://github.com/ImLunaHey/fleet-monitor/compare/v0.3.0...v0.4.0) (2026-11-23)


### Features

* **dashboard:** retain offline machine cards and simplify drive columns ([ba55a08](https://github.com/ImLunaHey/fleet-monitor/commit/ba55a08add5d067292d03360638cc727f317e65c))

## [0.3.0](https://github.com/ImLunaHey/fleet-monitor/compare/v0.2.2...v0.3.0) (2026-11-23)


### Features

* **zfs:** configure physical drive slots independently of ATA ports ([08366eb](https://github.com/ImLunaHey/fleet-monitor/commit/08366eb29596fe3bc7dc5c4e1eed4d374df3fb97))


### Bug Fixes

* **nix:** validate physical slot mapping port keys after merging ([1b3f8e8](https://github.com/ImLunaHey/fleet-monitor/commit/1b3f8e83df2c0d750cb4c75daf7afac0944a1545))
* **zfs:** map ATA ports to physical slots instead of drive serials ([33a8991](https://github.com/ImLunaHey/fleet-monitor/commit/33a89914434366a93e88e59f28aef3a1b3dc7002))
* **zfs:** show configured physical slots without inference markers ([d0625fc](https://github.com/ImLunaHey/fleet-monitor/commit/d0625fca63b02cc15bafdf362e54c1b0a544a86e))

## [0.2.2](https://github.com/ImLunaHey/fleet-monitor/compare/v0.2.1...v0.2.2) (2026-11-23)


### Bug Fixes

* **release:** automate versioning and artifact publication with release-please ([888fd9c](https://github.com/ImLunaHey/fleet-monitor/commit/888fd9c8e42f72336da5106e77bd6cad4745c0ba))
