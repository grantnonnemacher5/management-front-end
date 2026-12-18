import { useEffect, useState } from "react";
import DashboardNav, {
  SIDEBAR_COLLAPSED,
  SIDEBAR_EXPANDED,
} from "./DashboardNav";
import DashboardAccountMenu from "./DashboardAccountMenu";

const AUTO_COLLAPSE_MQ = "(max-width: 1280px)";

export default function DashboardChrome({
  companyName,
  identity,
  onLogout,
  adminExtra,
  children,
}) {
  const title = companyName || "";
  const [isNarrow, setIsNarrow] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia(AUTO_COLLAPSE_MQ).matches
  );
  const [collapsed, setCollapsed] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia(AUTO_COLLAPSE_MQ).matches
  );  

  useEffect(() => {
    const mq = window.matchMedia(AUTO_COLLAPSE_MQ);
    const apply = () => {
      const narrow = mq.matches;
      setIsNarrow(narrow);
      setCollapsed(narrow);
    };
    apply();
    if (mq.addEventListener) {
      mq.addEventListener("change", apply);
      return () => mq.removeEventListener("change", apply);
    }
    mq.addListener(apply);
    return () => mq.removeListener(apply);
  }, []);

  const sidebarWidth = collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_EXPANDED;
  const planeInset = 16;
  const contentPad = `${planeInset}px ${planeInset}px 24px ${planeInset}px`;

  return (
    <div className="dashboard-shell">
      <DashboardNav
        collapsed={collapsed}
        width={sidebarWidth}
        onToggleCollapse={
          isNarrow ? () => setCollapsed((c) => !c) : undefined
        }
      />
      <div
        style={{
          marginLeft: sidebarWidth,
          width: `calc(100% - ${sidebarWidth}px)`,
          minHeight: "100vh",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          background: "#f0f2f5",
          overflowX: "hidden",
          transition: "margin-left 0.15s ease, width 0.15s ease",
        }}
      >
        <header
          style={{
            display: "grid",
            gridTemplateColumns: "1fr auto 1fr",
            alignItems: "center",
            minHeight: 56,
            padding: "0 24px",
            background: "#fff",
            borderBottom: "1px solid #e8e8e8",
            boxSizing: "border-box",
            flexShrink: 0,
          }}
        >
          <div aria-hidden="true" />
          <h1
            title={title}
            style={{
              margin: 0,
              padding: 0,
              fontSize: 16,
              fontWeight: 600,
              lineHeight: 1.3,
              color: "#424242",
              textAlign: "center",
              maxWidth: 480,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              fontFamily: "inherit",
            }}
          >
            {title}
          </h1>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              gap: 4,
            }}
          >
            <DashboardAccountMenu identity={identity} onLogout={onLogout} />
            {adminExtra}
          </div>
        </header>
        <div
          style={{
            flex: 1,
            padding: contentPad,
            width: "100%",
            margin: 0,
            boxSizing: "border-box",
            minWidth: 0,
            overflowX: "hidden",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
