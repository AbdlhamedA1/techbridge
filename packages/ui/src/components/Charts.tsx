import { cx } from "../lib/cx";

export type ChartTone = "ink" | "lilac" | "pink" | "blue" | "yellow";

export interface TrendSeries {
  label: string;
  tone: ChartTone;
  values: number[];
  /** A plan reads as a plan: dashed, so it never looks like a second result. */
  dashed?: boolean;
}

export interface TrendChartProps {
  /** Axis labels, one per value in every series. */
  labels: string[];
  series: TrendSeries[];
  /** Top of the scale; defaults to the largest value rounded up. */
  max?: number;
  /** Read out to screen readers in place of the drawing. */
  summary: string;
  className?: string;
}

const scale = (values: number[], max: number): number[] =>
  values.map((value) => 100 - Math.min(100, Math.max(0, (value / max) * 100)));

const toPoints = (values: number[]): string =>
  values
    .map((value, index) => {
      const x = values.length === 1 ? 0 : (index / (values.length - 1)) * 100;
      return `${x.toFixed(2)},${value.toFixed(2)}`;
    })
    .join(" ");

/**
 * Two-series trend over time. Drawn in a fixed viewBox with non-scaling
 * strokes, so the same markup works at any width without measuring the DOM.
 */
export function TrendChart({ labels, series, max, summary, className }: TrendChartProps) {
  const peak = max ?? Math.max(1, ...series.flatMap((item) => item.values));
  // Fill under the measured series, not under the plan, so a dashed plan never
  // paints the whole plot.
  const fillSeries = series.find((item) => !item.dashed) ?? series[0];
  const top = Math.ceil(peak / 4) * 4;
  const ticks = [top, (top * 3) / 4, top / 2, top / 4, 0];

  return (
    <div className={cx("tb-trend", className)}>
      <div className="tb-trend__axis" aria-hidden="true">
        {ticks.map((tick) => (
          <span key={tick}>{Math.round(tick)}</span>
        ))}
      </div>
      <div className="tb-trend__body">
        <div className="tb-trend__plot">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            role="img"
            aria-label={summary}
            className="tb-trend__svg"
          >
            {ticks.map((tick, index) => (
              <line
                key={tick}
                x1="0"
                x2="100"
                y1={(index / (ticks.length - 1)) * 100}
                y2={(index / (ticks.length - 1)) * 100}
                className="tb-trend__grid"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {fillSeries ? (
              <polygon
                points={`0,100 ${toPoints(scale(fillSeries.values, top))} 100,100`}
                className={cx("tb-trend__area", `tb-trend__area--${fillSeries.tone}`)}
              />
            ) : null}
            {series.map((item) => {
              const points = scale(item.values, top);
              const line = toPoints(points);
              return (
                <g key={item.label}>
                  <polyline
                    points={line}
                    className={cx(
                      "tb-trend__line",
                      `tb-trend__line--${item.tone}`,
                      item.dashed && "tb-trend__line--dashed",
                    )}
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              );
            })}
          </svg>
        </div>
        <div className="tb-trend__labels" aria-hidden="true">
          {labels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

export interface DonutSegment {
  label: string;
  value: number;
  tone: ChartTone;
}

export interface DonutChartProps {
  segments: DonutSegment[];
  centerValue: string;
  centerLabel: string;
  className?: string;
}

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Share of the whole, with a legend that carries the counts and percentages. */
export function DonutChart({ segments, centerValue, centerLabel, className }: DonutChartProps) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  let offset = 0;

  return (
    <div className={cx("tb-donut", className)}>
      <div className="tb-donut__figure">
        <svg viewBox="0 0 100 100" role="img" aria-label={`${centerLabel}: ${centerValue}`}>
          <circle cx="50" cy="50" r={RADIUS} className="tb-donut__track" />
          {total > 0
            ? segments.map((segment) => {
                const length = (segment.value / total) * CIRCUMFERENCE;
                const dash = `${length} ${CIRCUMFERENCE - length}`;
                const element = (
                  <circle
                    key={segment.label}
                    cx="50"
                    cy="50"
                    r={RADIUS}
                    className={cx("tb-donut__segment", `tb-donut__segment--${segment.tone}`)}
                    strokeDasharray={dash}
                    strokeDashoffset={-offset}
                  />
                );
                offset += length;
                return element;
              })
            : null}
        </svg>
        <div className="tb-donut__center">
          <span className="tb-donut__value">{centerValue}</span>
          <span className="tb-donut__label">{centerLabel}</span>
        </div>
      </div>
      <ul className="tb-donut__legend">
        {segments.map((segment) => (
          <li key={segment.label}>
            <span className={cx("tb-donut__dot", `tb-donut__dot--${segment.tone}`)} aria-hidden="true" />
            <span className="tb-donut__name">{segment.label}</span>
            <span className="tb-donut__count">
              {total > 0 ? Math.round((segment.value / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
