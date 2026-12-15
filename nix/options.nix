{ config, lib, pkgs, ... }:
let inherit (lib) mkEnableOption mkOption types; in {
  options.services.fleet-monitor = {
    enable = mkEnableOption "Fleet Monitor";
    mode = mkOption { type = types.enum [ "agent" "dashboard" ]; default = "agent"; description = "Serve host metrics only, or host metrics and the fleet dashboard."; };
    package = mkOption { type = types.package; default = pkgs.callPackage ./collector.nix { }; description = "Collector executable package."; };
    dashboardPackage = mkOption { type = types.package; default = pkgs.callPackage ./dashboard.nix { }; description = "Compiled dashboard with index.html."; };
    name = mkOption { type = types.str; default = config.networking.hostName; description = "Name shown for this machine."; };
    interface = mkOption { type = types.nullOr types.str; default = null; description = "Network interface to measure; null selects the default IPv4 route."; };
    listenAddress = mkOption { type = types.str; default = "127.0.0.1"; description = "Bind address. Use a trusted LAN/VPN address for remote agents."; };
    port = mkOption { type = types.port; default = 8099; description = "HTTP port."; };
    allowedClients = mkOption { type = types.listOf types.str; default = [ "127.0.0.1" "::1" ]; description = "Source IP addresses or CIDR subnets permitted to access the dashboard and metrics."; };
    peers = mkOption { type = types.attrsOf types.str; default = { }; description = "Fixed peer names mapped to their /api/metrics URLs."; };
    healthChecks = mkOption { type = types.attrsOf types.str; default = { }; description = "Named HTTP health URLs; HTTP 200 is healthy."; };
    llamaUrl = mkOption { type = types.nullOr types.str; default = null; description = "Optional llama.cpp server base URL. Enable --metrics on the server; only model identity and aggregate activity are collected."; };
    title = mkOption { type = types.str; default = "Fleet Monitor"; description = "Heading above the host cards."; };
    publicUrl = mkOption { type = types.nullOr types.str; default = null; description = "Reachable HTTP(S) dashboard URL shown as a QR code. This does not change binding or access rules."; };
    featuredHost = mkOption { type = types.nullOr types.str; default = null; description = "Host shown in the full-height right column (usually the ZFS host)."; };
    hostOrder = mkOption { type = types.listOf types.str; default = [ ]; description = "Preferred host order; other configured hosts follow."; };
    compactHosts = mkOption { type = types.listOf types.str; default = [ ]; description = "Hosts shown in a compact footer instead of a card."; };
    driveSlots = mkOption {
      type = types.attrsOf (types.attrsOf (types.submodule {
        options = {
          slot = mkOption { type = types.ints.positive; description = "Physical enclosure slot number."; };
        };
      }));
      apply = mappings:
        if lib.all (ports: lib.all (key: builtins.match "[1-9][0-9]*" key != null) (builtins.attrNames ports)) (builtins.attrValues mappings)
        then mappings
        else throw "fleet-monitor.driveSlots keys must be positive ATA port numbers, not drive serials";
      default = { };
      description = "Per-host mapping from ATA controller port numbers (positive integer string keys) to physical enclosure slots. This describes enclosure wiring and survives drive replacement; serials and /dev/sdX names are not used.";
    };
    alertHosts = mkOption { type = types.listOf types.str; default = [ ]; description = "Hosts expected to stay online; alert when their telemetry disappears. Live machines also report hardware and service alerts."; };
    hideOfflineFooter = mkOption { type = types.bool; default = false; description = "Hide the footer and offline host list to reserve space for network telemetry."; };
    unifi = {
      enable = mkEnableOption "read-only UniFi Network telemetry";
      url = mkOption { type = types.str; default = ""; description = "HTTPS Integration API base URL, including /proxy/network/integration/v1 on UniFi OS."; };
      siteId = mkOption { type = types.str; default = ""; description = "UniFi site UUID."; };
      legacySite = mkOption { type = types.str; default = ""; description = "Optional local UniFi OS site name (usually default) for read-only WAN byte rates and PoE watts through /proxy/network/api/s/<site>/stat/device. Empty disables this compatibility endpoint."; };
      apiKeyFile = mkOption { type = types.str; default = ""; description = "Runtime path to the API key; never put its contents in the Nix store. NixOS loads it as a systemd credential."; };
      certificateSha256 = mkOption { type = types.str; default = ""; description = "Optional SHA256 certificate pin for a local self-signed controller. Empty uses normal TLS verification."; };
    };
    processes.enable = mkEnableOption "read-only top process memory/CPU telemetry (executable names and PIDs are exposed to allowed clients)";
    intelGPU = mkEnableOption "Intel i915 performance counters (CAP_PERFMON on Linux)";
    amdGpuName = mkOption { type = types.nullOr types.str; default = null; description = "Enable AMD sysfs telemetry and override its display name."; };
    zfsPool = mkOption { type = types.nullOr types.str; default = null; description = "Optional ZFS pool to monitor."; };
    sensorFile = mkOption {
      type = types.nullOr types.path;
      default = null;
      description = ''
        Optional file written by a trusted local sensor reader. Use one reading
        per line, such as `fan2: 2450` for fan speed in RPM or `temp_sda: 32`
        for drive temperature in degrees Celsius. Add `fan2_label: CPU` to
        show a short name beside that speed. The agent ignores files
        modified more than 120 seconds ago.
      '';
    };
    environment = mkOption { type = types.attrsOf types.str; default = { }; description = "Additional collector environment variables."; };
  };
}
