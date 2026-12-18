import { useMemo, useState } from "react"
import {
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Typography,
} from "@material-ui/core"

function rankBadgeStyle(rank) {
    let background = "#edb82a"
    if (rank != null && rank !== "") {
        const n = Number(rank)
        if (n >= 0 && n < 4) background = "#ff3333"
        else if (n >= 4 && n < 6) background = "#edb82a"
        else if (n >= 6 && n <= 10) background = "#35b274"
    }
    return {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 32,
        minWidth: 32,
        height: 32,
        borderRadius: "50%",
        background,
        color: "#fff",
        fontSize: 11,
        fontWeight: 700,
        flexShrink: 0,
        marginRight: 10,
    }
}

function formatRank(rank) {
    if (rank == null || rank === "") return "N/A"
    return Number(rank).toFixed(1)
}

function addressLine(item) {
    const street = [item.street1, item.street2].filter(Boolean).join(" ").trim()
    const cityStateZip = [item.city, [item.state, item.zip].filter(Boolean).join(" ")]
        .filter(Boolean)
        .join(", ")
    if (street && cityStateZip) return `${street} · ${cityStateZip}`
    return street || cityStateZip || ""
}

function rankForView(item, viewBy) {
    if (viewBy === "improvement-rank") return item.improvementRank
    return item.currentRank
}

function propertyHref(id) {
    const base = (process.env.REACT_APP_EP_BASE_URL || "").replace(/\/$/, "")
    return `${base}/properties/${id}`
}

function sortItems(items, viewBy, direction) {
    const sorted = [...items].sort((a, b) => {
        if (viewBy === "name") {
            return (a.displayName || "").localeCompare(b.displayName || "", undefined, {
                sensitivity: "base",
            })
        }
        const ra = rankForView(a, viewBy)
        const rb = rankForView(b, viewBy)
        const na = ra == null || ra === "" ? Number.POSITIVE_INFINITY : Number(ra)
        const nb = rb == null || rb === "" ? Number.POSITIVE_INFINITY : Number(rb)
        if (na !== nb) return na - nb
        return (a.displayName || "").localeCompare(b.displayName || "", undefined, {
            sensitivity: "base",
        })
    })
    if (direction === "desc") sorted.reverse()
    return sorted
}

export default function PropertyListWidget({
    items,
    viewBy: viewByProp,
    onViewByChange,
    direction: directionProp,
    onDirectionChange,
}) {
    const [viewByLocal, setViewByLocal] = useState("name")
    const [directionLocal, setDirectionLocal] = useState("asc")

    const viewBy = viewByProp != null ? viewByProp : viewByLocal
    const direction = directionProp != null ? directionProp : directionLocal
    const setViewBy = onViewByChange || setViewByLocal
    const setDirection = onDirectionChange || setDirectionLocal

    const sorted = useMemo(
        () => sortItems(items || [], viewBy, direction),
        [items, viewBy, direction]
    )

    return (
        <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
            <div
                style={{
                    display: "flex",
                    gap: 8,
                    marginBottom: 6,
                    flexShrink: 0,
                    alignItems: "center",
                    justifyContent: "space-between",
                }}
            >
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                    <FormControl size="small" variant="outlined" style={{ minWidth: 130 }}>
                        <InputLabel id="property-view-by-label">View by</InputLabel>
                        <Select
                            labelId="property-view-by-label"
                            label="View by"
                            value={viewBy}
                            onChange={(e) => setViewBy(e.target.value)}
                        >
                            <MenuItem value="name">Property Name</MenuItem>
                            <MenuItem value="current-rank">Current Rank</MenuItem>
                            <MenuItem value="improvement-rank">Improvement Rank</MenuItem>
                        </Select>
                    </FormControl>
                    <FormControl size="small" variant="outlined" style={{ minWidth: 100 }}>
                        <InputLabel id="property-sort-label">Sort</InputLabel>
                        <Select
                            labelId="property-sort-label"
                            label="Sort"
                            value={direction}
                            onChange={(e) => setDirection(e.target.value)}
                        >
                            <MenuItem value="asc">Ascending</MenuItem>
                            <MenuItem value="desc">Descending</MenuItem>
                        </Select>
                    </FormControl>
                </div>
                <Typography
                    variant="caption"
                    style={{ flexShrink: 0, color: "#757575", fontWeight: 600 }}
                >
                    {sorted.length} properties
                </Typography>
            </div>
            <div
                style={{ overflowY: "auto", flex: 1, minHeight: 0 }}
                role="list"
                aria-label="Properties"
            >
                {sorted.map((item) => {
                    const rank = rankForView(item, viewBy)
                    return (
                        <div
                            key={item.id}
                            role="listitem"
                            className="dashboard-property-row"
                            style={{
                                display: "flex",
                                alignItems: "flex-start",
                                padding: "7px 6px 7px 8px",
                                borderBottom: "1px solid #eee",
                            }}
                        >
                            <span
                                style={rankBadgeStyle(rank)}
                                aria-label={`Rank ${formatRank(rank)}`}
                            >
                                {formatRank(rank)}
                            </span>
                            <div
                                style={{
                                    flex: 1,
                                    minWidth: 0,
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "stretch",
                                    textAlign: "left",
                                }}
                            >
                                <Typography
                                    variant="body2"
                                    component="a"
                                    className="dashboard-property-link"
                                    href={propertyHref(item.id)}
                                    style={{
                                        fontWeight: 600,
                                        fontSize: 13,
                                        color: item.currentThroughCutoff === false ? "#616161" : "#c45a0f",
                                        textDecoration: "none",
                                        display: "block",
                                        textAlign: "left",
                                    }}
                                >
                                    {item.displayName}
                                </Typography>
                                <Typography
                                    variant="caption"
                                    display="block"
                                    style={{ textAlign: "left", color: "#616161", lineHeight: 1.35 }}
                                >
                                    {addressLine(item)}
                                </Typography>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
