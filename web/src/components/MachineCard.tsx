import { ProcessPanel } from "./ProcessPanel";
import type { Metrics, HistoryPoint, DriveSlots } from "../types";
import { bytes, formatCpu, colors, finite, fmt, gib } from "../format";
import { HistoryChart } from "./HistoryChart";
import { GpuPanel } from "./GpuPanel";
import { BatteryStatus } from "./BatteryStatus";
import { MetricTile, Meter, StatRow } from "./Primitives";
import { LlmStatus } from "./LlmStatus";
import { ZfsPanel } from "./ZfsPanel";
export function MachineCard({
  name,
  metrics: d,
  history,
  featured = false,
  driveSlots,
  now,
}: {
  name: string;
  metrics: Metrics;
  history?: HistoryPoint[];
  featured?: boolean;
  driveSlots?: DriveSlots;
  now: number;
}) {
  const gpuUnavailable = finite(d.gpu?.usage)
    ? null
    : d.gpu?.status === "absent"
      ? "No hardware GPU"
      : d.gpu?.reason || "GPU readings unavailable";
  const pressure = d.disk.percent >= 95 ? "bad" : d.disk.percent >= 85 ? "warn" : "";
  const minutes = Math.floor(d.uptime / 60);
  const services = Object.entries(d.services || {})
    .map(([label, healthy]) => `${label} ${healthy ? "online" : "unavailable"}`)
    .join(" · ");
  const fans = Object.entries(d.sensors ?? {})
    .filter(
      ([key, rpm]) => /^fan[1-9]\d*$/.test(key) && typeof rpm === "string" && /^\d+$/.test(rpm),
    )
    .sort(([a], [b]) => Number(a.slice(3)) - Number(b.slice(3)));
  const details = (
    <div className="details">
      <StatRow label="Disk space" tone={pressure}>
        {bytes(d.disk.free)} free · {fmt(d.disk.percent)}% used
      </StatRow>
      <Meter
        label="Disk used"
        value={d.disk.percent}
        color={pressure === "bad" ? colors.red : pressure === "warn" ? colors.amber : colors.blue}
      />
      <StatRow label="Disk read / write">
        {finite(d.disk.read) && finite(d.disk.write)
          ? `${bytes(d.disk.read)}/s · ${bytes(d.disk.write)}/s`
          : "Reading unavailable"}
      </StatRow>
      <StatRow label="Disk IOPS">
        {finite(d.disk.iops) ? `${fmt(d.disk.iops, 1)} operations/s` : "Reading unavailable"}
      </StatRow>
    </div>
  );
  return (
    <article
      className={`machine${d.processes !== undefined ? " with-processes" : ""}`}
      aria-label={`${name} machine`}
    >
      <div className="head">
        <div>
          <h2>{name}</h2>
          <div className="subtitle">
            {d.hardware_model ? `${d.hardware_model} · ` : ""}
            {d.cpu_name}
          </div>
        </div>
        {fans.length > 0 && (
          <div className="fan-speeds">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" width="19" height="19">
              <circle cx="12" cy="12" r="2.1" />
              {[0, 90, 180, 270].map((angle) => (
                <path
                  key={angle}
                  transform={`rotate(${angle} 12 12)`}
                  d="M10 9.4C7.3 6 8.8 1.6 14.1 1.6c3.4 0 5.6 2.3 4.1 4.4-1 1.5-3.5 1.2-5.1 3a3.4 3.4 0 0 0-3.1.4Z"
                />
              ))}
            </svg>
            <ul aria-label="Fan speeds">
              {fans.map(([key, rpm]) => {
                const name = d.sensors?.[`${key}_label`]?.trim();
                const label = `Fan ${key.slice(3)}${name ? ` (${name})` : ""}: ${rpm} RPM`;
                return (
                  <li key={key} aria-label={label} title={label}>
                    {name && <span>{name} </span>}
                    {rpm}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <span className="pill online">● Online</span>
      </div>
      <div className="tiles">
        <MetricTile label="CPU load" value={formatCpu(d.cpu, d.cpu.usage)} unit="%" />
        <MetricTile
          label="Memory used"
          value={fmt(gib(d.memory.used), 1)}
          unit={`/ ${fmt(gib(d.memory.total), 1)} GiB`}
        />
        <MetricTile
          label="CPU temp"
          value={fmt(d.cpu.temperature)}
          unit={finite(d.cpu.temperature) ? "°C" : ""}
        />
        <MetricTile
          label="Disk used"
          value={fmt(gib(d.disk.used))}
          unit={`/ ${fmt(gib(d.disk.total))} GiB`}
        />
      </div>
      <div className="graphs">
        <HistoryChart now={now} kind="cpu" history={history} />
        <HistoryChart now={now} kind="gpu" history={history} unavailable={gpuUnavailable} />
        <HistoryChart now={now} kind="network" history={history} network={d.network} />
      </div>
      {d.processes !== undefined && featured ? (
        <div className="gpu-process-summary">
          <GpuPanel gpu={d.gpu} />
          <ProcessPanel metrics={d} now={now} />
        </div>
      ) : (
        <GpuPanel gpu={d.gpu} />
      )}
      {featured && d.zfs ? (
        <ZfsPanel zfs={d.zfs} now={now} slots={driveSlots} />
      ) : d.processes !== undefined && !featured ? (
        <div className="process-details">
          {details}
          <ProcessPanel metrics={d} now={now} />
        </div>
      ) : (
        details
      )}
      <div className="health-line" data-id="services">
        {d.llm ? (
          <LlmStatus llm={d.llm} now={now} services={services} />
        ) : d.battery ? (
          <BatteryStatus battery={d.battery} />
        ) : featured ? (
          ""
        ) : (
          services || "Live hardware telemetry"
        )}
      </div>
      <div className="footer">
        <span>
          Up {Math.floor(minutes / 1440)}d {Math.floor(minutes / 60) % 24}h
        </span>
        <span>{d.network.address}</span>
        <span>{new Date(d.timestamp * 1000).toLocaleTimeString("en-GB")}</span>
      </div>
    </article>
  );
}
