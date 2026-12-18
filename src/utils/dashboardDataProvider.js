import axiosAuth from "./axiosWithAuth"
import { rehandoffDashboardSession } from "./dashboardAuth"

// Thin provider. Hits Node GET /dashboard/summary, which proxies Rails
// GET /api/dashboard/summary (DashboardInfo — same figures as /dashboard/show).

function withDashboardRehandoff(promise) {
    return promise.then((res) => res.data).catch((err) => {
        if (err.response && err.response.status === 401) {
            // API 401 on dashboard calls → get_dashboard_session.
            rehandoffDashboardSession()
            return new Promise(() => {})
        }
        throw err
    })
}

export function getDashboardSummary() {
    return withDashboardRehandoff(axiosAuth().get("/dashboard/summary"))
}

// layout persist — Node GET/PUT /dashboard/layout (company JSON).
export function getDashboardLayout() {
    return withDashboardRehandoff(axiosAuth().get("/dashboard/layout"))
}

export function saveDashboardLayout(layout) {
    return withDashboardRehandoff(
        axiosAuth().put("/dashboard/layout", { layout })
    )
}
