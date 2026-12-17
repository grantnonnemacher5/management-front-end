import { Typography } from "@material-ui/core"
import WidgetHelp from "./WidgetHelp"

function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n))
}

function needleAngle(yoyPercent) {
    if (yoyPercent == null || !Number.isFinite(Number(yoyPercent))) return 0
    return clamp(Number(yoyPercent), -30, 30) * 3
}

function formatNum(value, digits) {
    if (value == null || value === "") return "N/A"
    const n = Number(value)
    if (!Number.isFinite(n)) return "N/A"
    return n.toFixed(digits)
}

function formatMoney(value) {
    if (value == null || value === "") return "N/A"
    const n = Number(value)
    if (!Number.isFinite(n)) return "N/A"
    return n.toLocaleString("en-US", { style: "currency", currency: "USD" })
}

function formatInt(value) {
    if (value == null || value === "") return "N/A"
    const n = Number(value)
    if (!Number.isFinite(n)) return "N/A"
    return Math.round(n).toLocaleString("en-US")
}

function formatYoy(yoyPercent) {
    if (yoyPercent == null || !Number.isFinite(Number(yoyPercent))) {
        return { text: "YoY N/A", tone: null }
    }
    const n = Number(yoyPercent)
    const abs = Math.abs(n).toFixed(1)
    if (n > 0) return { text: `↑ ${abs}% vs prev`, tone: "bad" }
    if (n < 0) return { text: `↓ ${abs}% vs prev`, tone: "good" }
    return { text: "0% vs prev", tone: null }
}

function DialHelpBody({ children }) {
    return (
        <Typography
            component="div"
            variant="body2"
            style={{ maxWidth: 280, lineHeight: 1.45, padding: 4 }}
        >
            {children}
        </Typography>
    )
}

function Dial({
    title,
    gradientId,
    heroValue,
    unitLabel,
    previousLine,
    yoyPercent,
    help,
}) {
    const angle = needleAngle(yoyPercent)
    const yoy = formatYoy(yoyPercent)
    const cx = 60
    const cy = 58
    const r = 48
    const rad = ((angle - 90) * Math.PI) / 180
    const nx = cx + r * Math.cos(rad)
    const ny = cy + r * Math.sin(rad)
    const tickInner = cy - r + 2
    const tickOuter = cy - r + 10

    return (
        <div
            style={{
                flex: 1,
                minWidth: 120,
                textAlign: "center",
                padding: "0 6px",
                boxSizing: "border-box",
            }}
        >
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 2,
                    marginBottom: 4,
                }}
            >
                <Typography
                    variant="caption"
                    style={{
                        fontWeight: 600,
                        fontSize: 12,
                        color: "#333",
                        lineHeight: 1.2,
                    }}
                >
                    {title}
                </Typography>
                {help}
            </div>
            <svg width="120" height="70" viewBox="0 0 120 70" aria-hidden="true">
                <defs>
                    <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#35b274" />
                        <stop offset="50%" stopColor="#edb82a" />
                        <stop offset="100%" stopColor="#ff3333" />
                    </linearGradient>
                </defs>
                <path
                    d="M 12 58 A 48 48 0 0 1 108 58"
                    fill="none"
                    stroke="#eeeeee"
                    strokeWidth="12"
                    strokeLinecap="round"
                />
                <path
                    d="M 12 58 A 48 48 0 0 1 108 58"
                    fill="none"
                    stroke={`url(#${gradientId})`}
                    strokeWidth="10"
                    strokeLinecap="round"
                />
                <line
                    x1={cx}
                    y1={tickInner}
                    x2={cx}
                    y2={tickOuter}
                    stroke="#9e9e9e"
                    strokeWidth="2"
                    strokeLinecap="round"
                />
                <line
                    x1={cx}
                    y1={cy}
                    x2={nx}
                    y2={ny}
                    stroke="#222"
                    strokeWidth="2.25"
                    strokeLinecap="round"
                />
                <circle cx={cx} cy={cy} r="4.5" fill="#222" />
                <circle cx={cx} cy={cy} r="1.75" fill="#fff" />
            </svg>
            <div
                style={{
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "center",
                    flexWrap: "wrap",
                    gap: 4,
                    marginTop: 2,
                }}
            >
                <Typography
                    variant="body1"
                    component="span"
                    style={{
                        fontWeight: 700,
                        fontSize: 20,
                        color: "#222",
                        lineHeight: 1.15,
                        fontVariantNumeric: "tabular-nums",
                    }}
                >
                    {heroValue}
                </Typography>
                <Typography
                    variant="caption"
                    component="span"
                    style={{
                        fontSize: 11,
                        fontWeight: 600,
                        color: "#757575",
                        lineHeight: 1.2,
                    }}
                >
                    {unitLabel}
                </Typography>
            </div>
            <Typography
                variant="caption"
                display="block"
                style={{
                    marginTop: 4,
                    fontSize: 12,
                    fontWeight: 600,
                    color:
                        yoy.tone === "bad"
                            ? "#c62828"
                            : yoy.tone === "good"
                              ? "#2e7d32"
                              : "#616161",
                    lineHeight: 1.25,
                }}
            >
                {yoy.text}
            </Typography>
            <Typography
                variant="caption"
                display="block"
                style={{
                    marginTop: 2,
                    fontSize: 12,
                    color: "#616161",
                    lineHeight: 1.3,
                }}
            >
                {previousLine}
            </Typography>
        </div>
    )
}

export default function UsageDialsWidget({ usage }) {
    const cost = usage.cost || {}
    const consumption = usage.consumption || {}
    const carbon = usage.carbon || {}
    const unit = carbon.unit || "lbs"

    const costHelp = (
        <WidgetHelp
            label="Cost help"
            content={
                <DialHelpBody>
                    <p style={{ margin: "0 0 8px" }}>
                        <strong>Cost per SF</strong>
                        <br />
                        Previous 12 Months:{" "}
                        <strong>{formatMoney(cost.previousPerSqFt)}</strong>
                        <br />
                        Current 12 Months:{" "}
                        <strong>{formatMoney(cost.currentPerSqFt)}</strong>
                    </p>
                    <p style={{ margin: 0 }}>
                        <strong>Total cost</strong>
                        <br />
                        Previous 12 Months:{" "}
                        <strong>{formatMoney(cost.previousTotal)}</strong>
                        <br />
                        Current 12 Months: <strong>{formatMoney(cost.currentTotal)}</strong>
                    </p>
                </DialHelpBody>
            }
        />
    )

    const consumptionHelp = (
        <WidgetHelp
            label="Consumption help"
            content={
                <DialHelpBody>
                    <p style={{ margin: "0 0 8px" }}>
                        <strong>kBtu per SF</strong>
                        <br />
                        Previous 12 Months:{" "}
                        <strong>
                            {consumption.previousPerSqFt == null
                                ? "N/A"
                                : `${formatNum(consumption.previousPerSqFt, 2)} kBtu`}
                        </strong>
                        <br />
                        Current 12 Months:{" "}
                        <strong>
                            {consumption.currentPerSqFt == null
                                ? "N/A"
                                : `${formatNum(consumption.currentPerSqFt, 2)} kBtu`}
                        </strong>
                    </p>
                    <p style={{ margin: 0 }}>
                        <strong>Total kBtu</strong>
                        <br />
                        Previous 12 Months:{" "}
                        <strong>
                            {consumption.previousTotal == null
                                ? "N/A"
                                : `${formatInt(consumption.previousTotal)} kBtu`}
                        </strong>
                        <br />
                        Current 12 Months:{" "}
                        <strong>
                            {consumption.currentTotal == null
                                ? "N/A"
                                : `${formatInt(consumption.currentTotal)} kBtu`}
                        </strong>
                    </p>
                </DialHelpBody>
            }
        />
    )

    const carbonHelp = (
        <WidgetHelp
            label="Carbon help"
            content={
                <DialHelpBody>
                    <p style={{ margin: "0 0 8px" }}>
                        <strong>
                            CO<sub>2</sub> per SF
                        </strong>
                        <br />
                        Previous 12 Months:{" "}
                        <strong>
                            {carbon.previousPerSqFt == null
                                ? "N/A"
                                : `${formatNum(carbon.previousPerSqFt, 2)} ${unit}.`}
                        </strong>
                        <br />
                        Current 12 Months:{" "}
                        <strong>
                            {carbon.currentPerSqFt == null
                                ? "N/A"
                                : `${formatNum(carbon.currentPerSqFt, 2)} ${unit}.`}
                        </strong>
                    </p>
                    <p style={{ margin: 0 }}>
                        <strong>
                            Total CO<sub>2</sub>
                        </strong>
                        <br />
                        Previous 12 Months:{" "}
                        <strong>
                            {carbon.previousTotal == null
                                ? "N/A"
                                : `${formatInt(carbon.previousTotal)} ${unit}.`}
                        </strong>
                        <br />
                        Current 12 Months:{" "}
                        <strong>
                            {carbon.currentTotal == null
                                ? "N/A"
                                : `${formatInt(carbon.currentTotal)} ${unit}.`}
                        </strong>
                    </p>
                </DialHelpBody>
            }
        />
    )

    return (
        <div
            style={{
                width: "100%",
                display: "flex",
                flexDirection: "column",
                minHeight: 0,
                alignItems: "stretch",
                justifyContent: "center",
                gap: 8,
                boxSizing: "border-box",
            }}
        >
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-evenly",
                    width: "100%",
                    alignItems: "flex-start",
                }}
            >
                <Dial
                    title="Cost"
                    gradientId="ep-gauge-cost"
                    heroValue={
                        cost.currentPerSqFt == null
                            ? "N/A"
                            : `$${formatNum(cost.currentPerSqFt, 2)}`
                    }
                    unitLabel="/ SF"
                    previousLine={`Prev 12 mo  $${formatNum(cost.previousPerSqFt, 2)}`}
                    yoyPercent={cost.yoyPercentChange}
                    help={costHelp}
                />
                <Dial
                    title="Consumption"
                    gradientId="ep-gauge-consumption"
                    heroValue={formatNum(consumption.currentPerSqFt, 2)}
                    unitLabel="kBtu / SF"
                    previousLine={`Prev 12 mo  ${formatNum(
                        consumption.previousPerSqFt,
                        2,
                    )} kBtu`}
                    yoyPercent={consumption.yoyPercentChange}
                    help={consumptionHelp}
                />
                <Dial
                    title="Carbon"
                    gradientId="ep-gauge-carbon"
                    heroValue={formatNum(carbon.currentPerSqFt, 2)}
                    unitLabel={`${unit} / SF`}
                    previousLine={`Prev 12 mo  ${formatNum(
                        carbon.previousPerSqFt,
                        2,
                    )} ${unit}`}
                    yoyPercent={carbon.yoyPercentChange}
                    help={carbonHelp}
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
                    }}
                >
                    Eligible properties only · needle = YoY % · left better
                </Typography>
            </div>
        </div>
    )
}
