import { Typography } from "@material-ui/core";

// Alerts / eligibility chrome — same payload as Rails AlertService via summary.alerts.
// Alerts first, eligibility second; dense empty + coverage bar + literacy footer.

const blockStyle = {
  flexShrink: 0,
  width: "100%",
  boxSizing: "border-box",
  padding: "8px 0",
};

const sectionLabelStyle = {
  fontWeight: 700,
  letterSpacing: 0.3,
  textTransform: "uppercase",
  fontSize: 11,
  color: "#666",
  marginBottom: 4,
};

function formatCutoff(iso) {
  if (!iso) return null;
  const parts = String(iso).split("-");
  if (parts.length >= 2) return `${parts[1]}/${parts[0]}`;
  return iso;
}

function coverageTone(pct) {
  if (pct == null) return "#9e9e9e";
  if (pct < 50) return "#ff3333";
  if (pct < 75) return "#edb82a";
  return "#35b274";
}

export default function AlertsWidget({ alerts, cutoffDate }) {
  const items = (alerts && alerts.items) || [];
  const eligible = alerts ? alerts.eligibleCount : 0;
  const total = alerts ? alerts.totalCount : 0;
  const empty = items.length === 0;
  const through = formatCutoff(cutoffDate);
  const coveragePct =
    total > 0 && Number.isFinite(Number(eligible))
      ? Math.max(
          0,
          Math.min(100, Math.round((Number(eligible) / Number(total)) * 100)),
        )
      : null;
  const barFill = coverageTone(coveragePct);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        minHeight: 0,
        textAlign: "left",
        boxSizing: "border-box",
        justifyContent: "center",
        gap: 4,
      }}
    >
      <div
        style={{
          ...blockStyle,
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          borderBottom: "1px solid #eee",
          paddingTop: 4,
          paddingBottom: 16,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            marginBottom: 4,
            flexShrink: 0,
          }}
        >
          <Typography style={{ ...sectionLabelStyle, marginBottom: 0 }}>
            Alerts
          </Typography>
          <Typography
            variant="caption"
            style={{
              fontWeight: 700,
              fontSize: 10,
              lineHeight: 1.2,
              color: empty ? "#616161" : "#c62828",
              background: empty ? "#eeeeee" : "#ffebee",
              border: empty ? "1px solid #e0e0e0" : "1px solid #ef9a9a",
              borderRadius: 10,
              padding: "2px 7px",
            }}
          >
            {items.length} Open
          </Typography>
        </div>

        {empty ? (
          <div style={{ flexShrink: 0 }}>
            <Typography
              variant="body2"
              style={{ fontWeight: 600, color: "#333" }}
            >
              No open alerts
            </Typography>
          </div>
        ) : (
          <div
            style={{ overflowY: "auto", flex: 1, minHeight: 0, width: "100%" }}
          >
            {items.map((item, index) => (
              <div
                key={`${item.alertType}-${item.propertyName}-${item.month}-${index}`}
                style={{
                  padding: "6px 0",
                  borderBottom: "1px solid #eee",
                }}
              >
                <Typography
                  variant="caption"
                  style={{ fontWeight: 700, color: "#c62828" }}
                >
                  {item.alertType || "Alert"}
                  {item.month ? ` · ${item.month}` : ""}
                </Typography>
                <Typography variant="body2" style={{ fontWeight: 600 }}>
                  {item.propertyName || "Unknown property"}
                </Typography>
                <Typography
                  variant="caption"
                  color="textSecondary"
                  display="block"
                >
                  {item.description || ""}
                </Typography>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ ...blockStyle, paddingTop: 8, paddingBottom: 6 }}>
        <Typography style={sectionLabelStyle}>Eligibility</Typography>
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <Typography
            variant="h5"
            style={{
              fontWeight: 700,
              lineHeight: 1.2,
              color: "#333",
              fontSize: 22,
            }}
          >
            {eligible}
            <Typography
              component="span"
              variant="h6"
              style={{ fontWeight: 500, color: "#757575", fontSize: 18 }}
            >
              {" "}
              / {total}
            </Typography>
          </Typography>
          {coveragePct != null ? (
            <Typography
              variant="caption"
              style={{
                fontWeight: 600,
                fontSize: 12,
                color: "#424242",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {coveragePct}%
            </Typography>
          ) : null}
        </div>
        <div
          aria-hidden="true"
          style={{
            marginTop: 6,
            height: 6,
            borderRadius: 3,
            background: "#e8e8e8",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: coveragePct == null ? "0%" : `${coveragePct}%`,
              height: "100%",
              borderRadius: 3,
              background: barFill,
            }}
          />
        </div>
        <Typography
          variant="caption"
          display="block"
          style={{ color: "#757575", marginTop: 4, lineHeight: 1.3 }}
        >
          {through
            ? `Properties current through ${through}`
            : "Properties current through cutoff"}
        </Typography>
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
          flexShrink: 0,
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
          Open alerts · data gaps for this portfolio
        </Typography>
      </div>
    </div>
  );
}
