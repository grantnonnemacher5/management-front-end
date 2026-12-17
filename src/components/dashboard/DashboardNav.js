import logo from "../../images/branding/logo.png";
import HomeIcon from "@material-ui/icons/Home";
import BusinessIcon from "@material-ui/icons/Business";
import SwapHorizIcon from "@material-ui/icons/SwapHoriz";
import SchoolIcon from "@material-ui/icons/School";
import DescriptionOutlinedIcon from "@material-ui/icons/DescriptionOutlined";
import SettingsIcon from "@material-ui/icons/Settings";
import ChevronLeftIcon from "@material-ui/icons/ChevronLeft";
import ChevronRightIcon from "@material-ui/icons/ChevronRight";

function SitemapIcon({ style, ...rest }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="currentColor"
      style={style}
      focusable="false"
      {...rest}
    >
      <rect x="9" y="2" width="6" height="4.5" rx="0.75" />
      <rect x="11.25" y="6.5" width="1.5" height="3.5" />
      <rect x="3.5" y="10" width="17" height="1.5" />
      <rect x="3.5" y="10" width="1.5" height="7" />
      <rect x="11.25" y="10" width="1.5" height="7" />
      <rect x="19" y="10" width="1.5" height="7" />
      <rect x="1.5" y="17" width="5.5" height="4.5" rx="0.75" />
      <rect x="9.25" y="17" width="5.5" height="4.5" rx="0.75" />
      <rect x="17" y="17" width="5.5" height="4.5" rx="0.75" />
    </svg>
  );
}

const NAV_ITEMS = [
  { label: "Dashboard", Icon: HomeIcon, active: true },
  { label: "Portfolios", Icon: SitemapIcon, active: false },
  { label: "Properties", Icon: BusinessIcon, active: false },
  { label: "Onboarding", Icon: SwapHorizIcon, active: false },
  { label: "Learn", Icon: SchoolIcon, active: false },
  { label: "Reports", Icon: DescriptionOutlinedIcon, active: false },
];

function railsSettingsHref() {
  const base = (process.env.REACT_APP_EP_BASE_URL || "").replace(/\/$/, "");
  return base ? `${base}/settings` : "/settings";
}

const SIDEBAR_EXPANDED = 280;
const SIDEBAR_COLLAPSED = 72;
/** @deprecated use SIDEBAR_EXPANDED — kept so older imports keep working */
const SIDEBAR_WIDTH = SIDEBAR_EXPANDED;

const itemBase = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  width: "100%",
  border: "none",
  background: "transparent",
  fontSize: 14,
  fontWeight: 600,
  padding: "10px 16px",
  borderRadius: 6,
  fontFamily: "inherit",
  textAlign: "left",
  boxSizing: "border-box",
};

function NavItem({ label, Icon, active, href, collapsed }) {
  const enabled = active || !!href;
  return (
    <button
      type="button"
      disabled={!enabled}
      aria-current={active ? "page" : undefined}
      aria-label={enabled ? label : `${label} (coming soon)`}
      title={enabled ? label : "Coming soon — not wired yet"}
      onClick={(e) => {
        e.preventDefault();
        if (href) {
          window.location.assign(href);
        }
      }}
      style={{
        ...itemBase,
        justifyContent: collapsed ? "center" : "flex-start",
        padding: collapsed ? "10px 8px" : "10px 16px",
        gap: collapsed ? 0 : 10,
        cursor: href ? "pointer" : active ? "default" : "not-allowed",
        color: active ? "#fff" : "#616161",
        background: active ? "#e36b1a" : "transparent",
      }}
    >
      <Icon style={{ fontSize: 20, flexShrink: 0 }} aria-hidden="true" />
      {!collapsed && <span>{label}</span>}
    </button>
  );
}

export default function DashboardNav({
  collapsed = false,
  onToggleCollapse,
  width = SIDEBAR_EXPANDED,
}) {
  return (
    <aside
      aria-label="Dashboard sections"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        bottom: 0,
        width,
        zIndex: 1200,
        display: "flex",
        flexDirection: "column",
        background: "#fff",
        borderRight: "1px solid #d0d4d8",
        boxSizing: "border-box",
        overflow: "hidden",
        transition: "width 0.15s ease",
      }}
    >
      <div
        style={{
          padding: collapsed ? "16px 8px 8px" : "16px 14px 8px",
          flexShrink: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <img
          src={logo}
          alt="EnergyPrint"
          style={{
            height: collapsed ? 28 : 50,
            width: collapsed ? 40 : 212,
            objectFit: collapsed ? "cover" : "contain",
            objectPosition: "left center",
            display: "block",
            maxWidth: "100%",
          }}
        />
      </div>
      <nav
        style={{
          flex: 1,
          minHeight: 0,
          overflow: "hidden",
          padding: collapsed ? "20px 6px 4px" : "20px 10px 4px",
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        {NAV_ITEMS.map((item) => (
          <NavItem
            key={item.label}
            label={item.label}
            Icon={item.Icon}
            active={item.active}
            collapsed={collapsed}
          />
        ))}
      </nav>
      <div
        style={{
          flexShrink: 0,
          padding: collapsed ? "8px 6px 16px" : "8px 10px 16px",
          borderTop: "1px solid #eee",
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        {typeof onToggleCollapse === "function" && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            style={{
              ...itemBase,
              justifyContent: "center",
              padding: collapsed ? "8px" : "8px 16px",
              cursor: "pointer",
              color: "#616161",
              background: "transparent",
            }}
          >
            {collapsed ? (
              <ChevronRightIcon style={{ fontSize: 20 }} aria-hidden="true" />
            ) : (
              <>
                <ChevronLeftIcon style={{ fontSize: 20 }} aria-hidden="true" />
                <span>Collapse</span>
              </>
            )}
          </button>
        )}
        <NavItem
          label="Settings"
          Icon={SettingsIcon}
          active={false}
          href={railsSettingsHref()}
          collapsed={collapsed}
        />
      </div>
    </aside>
  );
}

export { SIDEBAR_WIDTH, SIDEBAR_EXPANDED, SIDEBAR_COLLAPSED };
