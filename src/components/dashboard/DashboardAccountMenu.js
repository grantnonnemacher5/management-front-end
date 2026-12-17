import { useEffect, useRef, useState } from "react";
import { Typography } from "@material-ui/core";

export default function DashboardAccountMenu({ identity, onLogout }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const firstName = identity && identity.firstName;
  const companyName = identity && identity.companyName;
  const csm = identity && identity.csm;
  const label = firstName ? firstName : "Account";

  useEffect(() => {
    if (!open) return undefined;
    function onDocMouseDown(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function onKeyDown(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} style={{ position: "relative", marginRight: 12 }}>
      <button
        type="button"
        className="dashboard-account-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${label}`}
        onClick={() => setOpen((v) => !v)}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          border: "none",
          background: "transparent",
          color: "#333",
          cursor: "pointer",
          padding: "6px 8px",
          borderRadius: 4,
          fontFamily: "inherit",
        }}
      >
        <Typography
          component="span"
          variant="body2"
          style={{ color: "#333", fontWeight: 600 }}
        >
          {label}
        </Typography>
        <span aria-hidden="true" style={{ fontSize: 10, opacity: 0.75 }}>
          ▾
        </span>
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Account"
          style={{
            position: "absolute",
            top: "100%",
            right: 0,
            marginTop: 6,
            minWidth: 260,
            background: "#fff",
            color: "#333",
            border: "1px solid #e0e0e0",
            borderRadius: 8,
            boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
            zIndex: 1300,
            padding: "10px 0 6px",
            textAlign: "left",
          }}
        >
          <div
            style={{ padding: "4px 14px 10px", borderBottom: "1px solid #eee" }}
          >
            <Typography
              variant="body2"
              style={{ fontWeight: 700, color: "#222" }}
            >
              {firstName || "Account"}
            </Typography>
            {companyName ? (
              <Typography
                variant="caption"
                display="block"
                style={{ color: "#616161", marginTop: 2 }}
              >
                {companyName}
              </Typography>
            ) : null}
          </div>

          {csm ? (
            <div
              style={{ padding: "10px 14px", borderBottom: "1px solid #eee" }}
            >
              <Typography
                variant="caption"
                style={{
                  fontWeight: 700,
                  letterSpacing: 0.3,
                  textTransform: "uppercase",
                  fontSize: 11,
                  color: "#666",
                }}
              >
                Your CSM
              </Typography>
              <Typography
                variant="body2"
                style={{ fontWeight: 600, color: "#333", marginTop: 4 }}
              >
                {csm.name}
              </Typography>
              {csm.email ? (
                <div style={{ marginTop: 4 }}>
                  <a
                    className="dashboard-chrome-link"
                    href={`mailto:${csm.email}`}
                    style={{ color: "#616161", fontSize: 12 }}
                    onClick={() => setOpen(false)}
                  >
                    {csm.email}
                  </a>
                </div>
              ) : null}
              {csm.phone ? (
                <div style={{ marginTop: 2 }}>
                  <a
                    className="dashboard-chrome-link"
                    href={`tel:${csm.phone}`}
                    style={{ color: "#616161", fontSize: 12 }}
                    onClick={() => setOpen(false)}
                  >
                    {csm.phone}
                  </a>
                </div>
              ) : null}
            </div>
          ) : (
            <div
              style={{ padding: "10px 14px", borderBottom: "1px solid #eee" }}
            >
              <Typography variant="caption" style={{ color: "#757575" }}>
                No CSM on file for this account.
              </Typography>
            </div>
          )}

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              if (onLogout) onLogout();
            }}
            style={{
              display: "block",
              width: "100%",
              textAlign: "left",
              border: "none",
              background: "transparent",
              padding: "10px 14px",
              cursor: "pointer",
              fontFamily: "inherit",
              fontSize: 14,
              fontWeight: 600,
              color: "#c62828",
            }}
          >
            Log out
          </button>
        </div>
      ) : null}
    </div>
  );
}
