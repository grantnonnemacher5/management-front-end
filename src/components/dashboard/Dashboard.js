import { useContext, useEffect, useRef, useState } from "react";
import { Typography } from "@material-ui/core";
import { Responsive, WidthProvider } from "react-grid-layout";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import "./dashboardAccessibility.css";
import {
  getDashboardSummary,
  getDashboardLayout,
  saveDashboardLayout,
} from "../../utils/dashboardDataProvider";
import PropertiesMapPanel from "./PropertiesMapPanel";
import RankWidget from "./RankWidget";
import UsageDialsWidget from "./UsageDialsWidget";
import AlertsWidget from "./AlertsWidget";
import DashboardChrome from "./DashboardChrome";
import WidgetHelp from "./WidgetHelp";
import {
  RANK_HELP,
  USAGE_DIALS_HELP,
  ALERTS_ELIGIBILITY_HELP,
} from "./dashboardHelpText";
import UserContext from "../../contexts/UserContext";
import ColorPicker from "../ColorPicker";
import { logoutDashboardSession } from "../../utils/dashboardAuth";

// Responsive breakpoints stack on narrow; persist lg only.
const ResponsiveGrid = WidthProvider(Responsive);

const BREAKPOINTS = { lg: 1200, sm: 0 };
const COLS = { lg: 12, sm: 12 };

// row: Rank | Usage | Alerts; map full width below (desktop / lg).
const DEFAULT_LAYOUT = [
  { i: "rank", x: 0, y: 0, w: 3, h: 3, minW: 2, minH: 2 },
  { i: "usage", x: 3, y: 0, w: 6, h: 3, minW: 2, minH: 2 },
  { i: "alerts", x: 9, y: 0, w: 3, h: 3, minW: 2, minH: 2 },
  { i: "map", x: 0, y: 3, w: 12, h: 5, minW: 2, minH: 2 },
];

// Narrow (sm): stack full-width — avoids KPI overlap when Chrome shrinks.
const STACKED_LAYOUT = [
  { i: "rank", x: 0, y: 0, w: 12, h: 3, minW: 2, minH: 2 },
  { i: "usage", x: 0, y: 3, w: 12, h: 3, minW: 2, minH: 2 },
  { i: "alerts", x: 0, y: 6, w: 12, h: 3, minW: 2, minH: 2 },
  { i: "map", x: 0, y: 9, w: 12, h: 8, minW: 2, minH: 2 },
];

const DEFAULT_BY_ID = DEFAULT_LAYOUT.reduce((acc, item) => {
  acc[item.i] = item;
  return acc;
}, {});

function buildLayouts(lgLayout) {
  return {
    lg: lgLayout,
    sm: STACKED_LAYOUT,
  };
}

const tileStyle = {
  background: "#fff",
  border: "1px solid #e0e0e0",
  borderRadius: 8,
  padding: 0,
  height: "100%",
  boxSizing: "border-box",
  overflow: "hidden",
  display: "flex",
  flexDirection: "column",
  boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 4px 12px rgba(0,0,0,0.04)",
};

const tileHeaderStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 8,
  flexShrink: 0,
  padding: "10px 14px",
  background: "#fff",
  borderBottom: "1px solid #eee",
  borderRadius: "8px 8px 0 0",
};

const TILE_TITLES = {
  rank: "Your Rank",
  usage: "Your Usage",
  map: "Property Map",
  alerts: "Alerts / Eligibility",
};

const TILE_HELP = {
  rank: RANK_HELP,
  usage: USAGE_DIALS_HELP,
  alerts: ALERTS_ELIGIBILITY_HELP,
};

function sanitizeLayout(layout) {
  if (!Array.isArray(layout)) return DEFAULT_LAYOUT;
  return layout.map((item) => {
    const defaults = DEFAULT_BY_ID[item.i] || {};
    return {
      i: item.i,
      x: item.x,
      y: item.y,
      w: item.w,
      h: item.h,
      // Always use current mins so older saved layouts can shrink for a 4-across row.
      minW: defaults.minW != null ? defaults.minW : 2,
      minH: defaults.minH != null ? defaults.minH : 2,
    };
  });
}

function tileBody(id, summary) {
  if (!summary) return <Typography variant="body2">Loading…</Typography>;
  if (id === "rank") {
    return (
      <RankWidget
        current={summary.rank.current}
        improvement={summary.rank.improvement}
      />
    );
  }
  if (id === "usage") {
    return <UsageDialsWidget usage={summary.usage} />;
  }
  if (id === "alerts") {
    return (
      <AlertsWidget
        alerts={summary.alerts}
        cutoffDate={summary.usage && summary.usage.cutoffDate}
      />
    );
  }
  if (id === "map") {
    return (
      <PropertiesMapPanel
        items={summary.properties.items}
        bounds={summary.properties.bounds}
      />
    );
  }
  return null;
}

export default function Dashboard() {
  const { user, setUser, setDashboardIdentity } = useContext(UserContext);
  const [layouts, setLayouts] = useState(() => buildLayouts(DEFAULT_LAYOUT));
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);
  const saveTimer = useRef(null);
  const layoutReadyRef = useRef(false);
  const breakpointRef = useRef("lg");

  useEffect(() => {
    getDashboardSummary()
      .then((data) => {
        setSummary(data);
        if (setDashboardIdentity) {
          setDashboardIdentity((data && data.identity) || null);
        }
      })
      .catch((err) => setError(err.message || "Failed to load dashboard data"));
    return () => {
      if (setDashboardIdentity) setDashboardIdentity(null);
    };
  }, [setDashboardIdentity]);

  useEffect(() => {
    getDashboardLayout()
      .then((data) => {
        if (data && data.layout) {
          setLayouts(buildLayouts(sanitizeLayout(data.layout)));
        }
      })
      .catch((err) => {
        console.log("dashboard layout load failed", err);
      })
      .finally(() => {
        layoutReadyRef.current = true;
      });
  }, []);

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  function handleBreakpointChange(bp) {
    breakpointRef.current = bp;
  }

  // update all breakpoint layouts in state; persist only lg.
  function handleLayoutChange(_currentLayout, allLayouts) {
    if (allLayouts) {
      setLayouts((prev) => ({
        lg: allLayouts.lg || prev.lg,
        sm: STACKED_LAYOUT,
      }));
    }
    if (!layoutReadyRef.current) return;
    if (breakpointRef.current !== "lg") return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    const lgToSave = allLayouts && allLayouts.lg;
    if (!lgToSave) return;
    saveTimer.current = setTimeout(() => {
      const payload = sanitizeLayout(lgToSave);
      saveDashboardLayout(payload).catch((err) => {
        console.log("dashboard layout save failed", err);
        setError(err.message || "Failed to save layout");
      });
    }, 600);
  }

  return (
    <div className="dashboard-poc">
      <DashboardChrome
        companyName={
          summary && summary.identity && summary.identity.companyName
        }
        identity={summary && summary.identity}
        onLogout={() => logoutDashboardSession(setUser, user)}
        adminExtra={user && user.admin ? <ColorPicker /> : null}
      >
        {error && (
          <Typography variant="body2" color="error" style={{ marginBottom: 12 }}>
            {error}
          </Typography>
        )}
        <ResponsiveGrid
          className="layout"
          layouts={layouts}
          breakpoints={BREAKPOINTS}
          cols={COLS}
          rowHeight={80}
          onLayoutChange={handleLayoutChange}
          onBreakpointChange={handleBreakpointChange}
          draggableHandle=".dashboard-tile-handle"
        >
          {Object.keys(TILE_TITLES).map((id) => {
            const centerBody = id !== "map";
            return (
              <div
                key={id}
                style={tileStyle}
                role="region"
                aria-label={TILE_TITLES[id]}
              >
                <div
                  className="dashboard-tile-handle"
                  role="button"
                  tabIndex={0}
                  aria-label={`Drag to move ${TILE_TITLES[id]}`}
                  title={`Drag to move ${TILE_TITLES[id]}`}
                  style={{ ...tileHeaderStyle, cursor: "move" }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                      minWidth: 0,
                    }}
                  >
                    <Typography
                      variant="subtitle1"
                      style={{
                        textAlign: "left",
                        flex: "0 1 auto",
                        fontWeight: 600,
                        fontSize: 15,
                        color: "#333",
                      }}
                    >
                      {TILE_TITLES[id]}
                    </Typography>
                    {TILE_HELP[id] && (
                      <WidgetHelp
                        text={TILE_HELP[id]}
                        label={`${TILE_TITLES[id]} help`}
                      />
                    )}
                  </div>
                </div>
                <div
                  style={{
                    flex: 1,
                    minHeight: 0,
                    padding: id === "map" ? 0 : 14,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: centerBody ? "center" : "stretch",
                    justifyContent: centerBody ? "center" : "flex-start",
                    boxSizing: "border-box",
                    width: "100%",
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height: centerBody ? "auto" : "100%",
                      maxHeight: "100%",
                      minHeight: centerBody ? undefined : 0,
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    {tileBody(id, summary)}
                  </div>
                </div>
              </div>
            );
          })}
        </ResponsiveGrid>
      </DashboardChrome>
    </div>
  );
}
