// dashboard logout + 401 re-handoff.
// Rails: GET/POST /logout → user_sessions#destroy.
// Rails: GET /api/get_dashboard_session → new JWT if Authlogic session alive.
//
// Important: do NOT setUser(loggedIn:false) before navigating. That re-renders
// PrivateRoute (no jwt → Redirect /signup) and races/cancels the Rails hop.

function railsBaseUrl() {
  return (process.env.REACT_APP_EP_BASE_URL || "").replace(/\/$/, "");
}

export function railsLogoutUrl() {
  const base = railsBaseUrl();
  return base ? `${base}/logout` : null;
}

export function railsDashboardHandoffUrl() {
  const base = railsBaseUrl();
  return base ? `${base}/api/get_dashboard_session` : null;
}

export function isDashboardPath(pathnameOrHref) {
  return String(pathnameOrHref || "").includes("dashboard");
}

/** Clear React JWT, then full-page navigate to Rails /logout. */
export function logoutDashboardSession(_setUser, _user) {
  localStorage.removeItem("jwt");
  const url = railsLogoutUrl();
  if (url) {
    window.location.assign(url);
    return;
  }
  // Env missing — SPA fallback (Rails session may still be alive).
  window.location.assign("/login");
}

/** Clear bad JWT, then full-page navigate to get_dashboard_session (re-mint or Rails login). */
export function rehandoffDashboardSession() {
  localStorage.removeItem("jwt");
  const url = railsDashboardHandoffUrl();
  if (url) {
    window.location.assign(url);
    return;
  }
  window.location.assign("/login?expired=true");
}
