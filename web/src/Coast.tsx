// An original motion poster. The sample has no media files, network calls or project access.
export function Coast({ time, grade }: { time: number; grade: boolean }) {
  const palette = grade
    ? ["#e24525", "#ff9561", "#ffd599", "#ec6539", "#bc3926", "#77222c", "#301d2b", "#161b25"]
    : ["#276080", "#83afc4", "#e6d9bd", "#729ab0", "#517c93", "#31516d", "#213a50", "#142532"];
  const sky = grade ? "sunset" : "morning";
  const offset = time * 5;
  const rise = grade ? Math.max(0, 1 - time / 1.2) : 0;
  return (
    <svg
      className="coast"
      viewBox="0 0 1280 720"
      role="img"
      aria-label={grade ? "Pacific title sequence at sunset" : "Original blue Pacific title sequence"}
    >
      <defs>
        <linearGradient id={sky} x2="0" y2="1">
          <stop stopColor={palette[0]} />
          <stop offset=".65" stopColor={palette[1]} />
          <stop offset="1" stopColor={palette[2]} />
        </linearGradient>
        <pattern id={sky + "-grain"} width="4" height="4" patternUnits="userSpaceOnUse">
          <path stroke="#101123" opacity=".08" d="M0 2h4" />
          <path stroke="white" opacity=".08" d="M1 0v4" />
        </pattern>
      </defs>
      <rect width="1280" height="450" fill={`url(#${sky})`} />
      <circle cx="1020" cy={314 - time * 4} r="87" fill="#ffedbe" />
      <path
        fill="#fff2cb"
        opacity=".52"
        d="M-10 164h232l-33-4-32-2-27-8-40 4-34 6zm930 96h302l-65-4-30-6-25 3-128 2zm-357 52h157l-65-6-42 3z"
        transform={`translate(${offset},0)`}
      />
      <path
        fill={palette[3]}
        d="M0 200l135 63 42-6 72 37 49-8 70 19 40 28 48 2 16 9 107 12 79 32 90-6 76 12 53-24 19 4 154-41 101-56 30 8 99-37v220H0z"
      />
      <path
        fill={palette[4]}
        d="M0 185l34 13 27 28 60 22 136 82 58 1 127 42 120 26 40 18H0zm1280 96-96 40-32-4-115 45-50 32-74 18h367z"
      />
      <rect y="412" width="1280" height="310" fill={palette[3]} />
      {Array.from({ length: 50 }, (_, i) => {
        const y = 414 + i * 5;
        const dx = Math.sin(i * 5 + time * 2) * 24;
        const w = 128 * (1 - i / 54) + Math.sin(17 * i) * 35;
        return (
          <path
            key={i}
            stroke="#ffebad"
            opacity=".67"
            strokeWidth={1 + (i % 3)}
            d={`M${998 + dx - w - i * 2} ${y}h${w * 2}`}
          />
        );
      })}
      <g fill="#fff4d9" textAnchor="middle" transform={`translate(0,${rise * 45})`} opacity={1 - rise}>
        <text x="640" y="214" fontSize="142" fontWeight="850" letterSpacing={grade ? "9" : "3"}>
          PACIFIC
        </text>
        <text x="640" y="264" fontSize="20" letterSpacing="12" fontWeight="550">
          THE NORTH COAST
        </text>
      </g>
      <g transform={`translate(${offset * 2},${-2 * Math.sin(time)})`} stroke={palette[7]} strokeWidth="3" fill="none">
        <path d="M182 208q15 -1 20 7q5 -13 20 -15m-5 29q12 -2 17 4q4 -8 15 -10m12 -38q8 0 12 5q6 -9 14 -9" />
      </g>
      <path
        fill={palette[5]}
        transform={`translate(${-offset},0)`}
        d="M0 241l85 64 46 14 54 55 75 20 85 4 20 17 156 35 35 21H0zm1370 100-98 28-62 51-79 21-18 15-103 20h360z"
      />
      <g transform={`translate(${offset * 1.7},0)`} fill={palette[7]}>
        <path d="M640 506h82l-14 9h-52zM682 500v-81l-38 81zm5 0v-59l24 59z" />
        <path d="M647 520h62m-56 4h68m-57 5h30" stroke={palette[7]} opacity=".55" strokeWidth="2" />
      </g>
      <path
        fill={palette[6]}
        d="m0 358 179 54 44 54 84 8 105 52 35 5 84 54H0zM1280 420l-48 23-16 35-54 9-28 31-64 21-16 13-46 5-45 32h317z"
      />
      <g fill={palette[7]} transform={`translate(${-offset * 2},0)`}>
        <path d="M0 442l169 13 108 66 147 18 115 68 77 12 72 79 110 22H0zm1500 22-183 61-58 15-78 76-72 6-189 98h580z" />
        {Array.from({ length: 38 }, (_, i) => {
          const x = i * 11,
            y = 453 + Math.max(0, x - 144) * 0.4;
          const h = 36 + Math.cos(i * 7) * 32 + (i % 5) * 19;
          return (
            <path
              key={i}
              transform={`translate(${x},${y}) scale(${h / 100})`}
              d="M0-100l-10 35 5-2-11 27 6-2-13 28 9-3-13 29h54L14-17l9 3-13-28 6 2-11-27 5 2z"
            />
          );
        })}
      </g>
      <rect width="1280" height="720" fill={`url(#${sky}-grain)`} />
    </svg>
  );
}
