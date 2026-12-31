interface CpsSparklineProps {
  data: number[];
  accentColor?: string;
  height?: number;
  label?: string;
}

export function CpsSparkline({
  data,
  accentColor = '#EA580C',
  height = 52,
  label = '실시간 CPS 추이',
}: CpsSparklineProps) {
  const width = 320;
  const padY = 6;
  const maxVal = Math.max(8, ...data, 1);
  const stepX = data.length > 1 ? width / (data.length - 1) : width;

  const points = data.map((val, i) => {
    const x = i * stepX;
    const y = height - padY - (val / maxVal) * (height - padY * 2);
    return { x, y };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height} L 0 ${height} Z`
      : '';

  const current = data.length > 0 ? data[data.length - 1] : 0;

  return (
    <div className="w-full">
      <div className="mb-1.5 flex items-baseline justify-between text-xs">
        <span className="font-medium text-[#64635E]">{label}</span>
        <span className="font-mono tabular-nums text-[#64635E]">
          최고 {maxVal.toFixed(1)} · 현재 {current.toFixed(1)} CPS
        </span>
      </div>
      <div className="relative w-full overflow-hidden rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] px-2 py-1.5">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="block h-12 w-full"
          preserveAspectRatio="none"
          aria-label={label}
        >
          <line
            x1="0"
            y1={height / 2}
            x2={width}
            y2={height / 2}
            stroke="#E4E2DA"
            strokeDasharray="3 4"
            strokeWidth="1"
          />
          {areaPath && <path d={areaPath} fill={accentColor} fillOpacity="0.1" />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={accentColor}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {points.length > 0 && (
            <circle
              cx={points[points.length - 1].x}
              cy={points[points.length - 1].y}
              r="3"
              fill={accentColor}
            />
          )}
        </svg>
      </div>
    </div>
  );
}
