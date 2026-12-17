import { Typography } from "@material-ui/core"

function rankTone(rank) {
    if (rank == null || rank === "" || rank === "N/A") {
        return { fill: "#edb82a", label: "Not ranked", key: "na" }
    }
    const n = Number(rank)
    if (!Number.isFinite(n)) {
        return { fill: "#edb82a", label: "Not ranked", key: "na" }
    }
    if (n >= 0 && n < 4) {
        return { fill: "#ff3333", label: "Below median", key: "poor" }
    }
    if (n >= 4 && n < 6) {
        return { fill: "#edb82a", label: "Near median", key: "mid" }
    }
    if (n >= 6 && n <= 10) {
        return { fill: "#35b274", label: "Above median", key: "good" }
    }
    return { fill: "#edb82a", label: "Near median", key: "mid" }
}

function formatRank(rank) {
    if (rank == null || rank === "") return "N/A"
    const n = Number(rank)
    if (!Number.isFinite(n)) return "N/A"
    return n.toFixed(1)
}

function parseRank(rank) {
    if (rank == null || rank === "" || rank === "N/A") return null
    const n = Number(rank)
    return Number.isFinite(n) ? n : null
}

function RankRing({ value }) {
    const n = parseRank(value)
    const tone = rankTone(value)
    const size = 72
    const stroke = 7
    const r = (size - stroke) / 2
    const c = 2 * Math.PI * r
    const clamped = n == null ? 0 : Math.max(0, Math.min(10, n))
    const progress = n == null ? 0 : clamped / 10
    const dash = progress * c
    const medianAngle = (5 / 10) * 360 - 90
    const medianRad = (medianAngle * Math.PI) / 180
    const cx = size / 2
    const cy = size / 2
    const tickInner = r - stroke / 2 - 1
    const tickOuter = r + stroke / 2 + 1
    const tx1 = cx + tickInner * Math.cos(medianRad)
    const ty1 = cy + tickInner * Math.sin(medianRad)
    const tx2 = cx + tickOuter * Math.cos(medianRad)
    const ty2 = cy + tickOuter * Math.sin(medianRad)

    return (
        <div
            style={{
                position: "relative",
                width: size,
                height: size,
                flexShrink: 0,
            }}
            aria-hidden="true"
        >
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                <circle
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill="none"
                    stroke="#e8e8e8"
                    strokeWidth={stroke}
                />
                <circle
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill="none"
                    stroke={tone.fill}
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    strokeDasharray={`${dash} ${c - dash}`}
                    transform={`rotate(-90 ${cx} ${cy})`}
                />
                <line
                    x1={tx1}
                    y1={ty1}
                    x2={tx2}
                    y2={ty2}
                    stroke="#9e9e9e"
                    strokeWidth="2"
                    strokeLinecap="round"
                />
            </svg>
            <div
                style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 20,
                    fontWeight: 700,
                    color: "#222",
                    fontVariantNumeric: "tabular-nums",
                    lineHeight: 1,
                }}
            >
                {formatRank(value)}
            </div>
        </div>
    )
}

function RankInstrument({ value, title, subtitle }) {
    const tone = rankTone(value)
    const display = formatRank(value)

    return (
        <div
            style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                minWidth: 0,
                flex: "1 1 0",
                padding: "0 4px",
                textAlign: "center",
            }}
        >
            <RankRing value={value} />
            <Typography
                variant="caption"
                component="div"
                style={{
                    marginTop: 8,
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#333",
                    lineHeight: 1.25,
                }}
            >
                {title}
            </Typography>
            <Typography
                variant="caption"
                component="div"
                style={{
                    marginTop: 2,
                    fontSize: 10,
                    color: "#757575",
                    lineHeight: 1.3,
                }}
            >
                {subtitle}
            </Typography>
            <span
                style={{
                    marginTop: 6,
                    display: "inline-block",
                    fontSize: 10,
                    fontWeight: 600,
                    lineHeight: 1.2,
                    padding: "2px 7px",
                    borderRadius: 10,
                    color: tone.key === "na" ? "#616161" : "#fff",
                    background: tone.key === "na" ? "#eeeeee" : tone.fill,
                }}
            >
                {tone.label}
            </span>
            <span
                style={{
                    position: "absolute",
                    width: 1,
                    height: 1,
                    padding: 0,
                    margin: -1,
                    overflow: "hidden",
                    clip: "rect(0,0,0,0)",
                    whiteSpace: "nowrap",
                    border: 0,
                }}
            >
                {title}: {display}. {tone.label}. Scale 0.1 to 10, higher is better.
            </span>
        </div>
    )
}

export default function RankWidget({ current, improvement }) {
    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                width: "100%",
                height: "100%",
                boxSizing: "border-box",
                minHeight: 0,
                justifyContent: "center",
                gap: 8,
            }}
        >
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-evenly",
                    alignItems: "flex-start",
                    width: "100%",
                    gap: 4,
                }}
            >
                <RankInstrument
                    value={current}
                    title="Current intensity"
                    subtitle="vs EP database · last 12 mo"
                />
                <RankInstrument
                    value={improvement}
                    title="Improvement"
                    subtitle="YoY change in intensity"
                />
            </div>
            <div
                role="note"
                style={{
                    marginTop: 2,
                    padding: "6px 10px",
                    borderRadius: 6,
                    background: "#f5f5f5",
                    border: "1px solid #eeeeee",
                    textAlign: "center",
                }}
            >
                <Typography
                    variant="caption"
                    component="p"
                    style={{
                        margin: 0,
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#424242",
                        lineHeight: 1.4,
                        letterSpacing: 0.1,
                    }}
                >
                    Scale 0.1–10 · 5 = median · higher is better
                </Typography>
            </div>
        </div>
    )
}
