import { useEffect, useState } from "react"
import PropertyListWidget from "./PropertyListWidget"
import PropertyMapWidget from "./PropertyMapWidget"

const NARROW_MQ = "(max-width: 1200px)"

const paneStyle = {
    boxSizing: "border-box",
    minWidth: 0,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    background: "transparent",
}

function useNarrowViewport() {
    const [narrow, setNarrow] = useState(() =>
        typeof window !== "undefined" && window.matchMedia(NARROW_MQ).matches
    )
    useEffect(() => {
        const mq = window.matchMedia(NARROW_MQ)
        const apply = () => setNarrow(mq.matches)
        apply()
        if (mq.addEventListener) {
            mq.addEventListener("change", apply)
            return () => mq.removeEventListener("change", apply)
        }
        mq.addListener(apply)
        return () => mq.removeListener(apply)
    }, [])
    return narrow
}

export default function PropertiesMapPanel({ items, bounds }) {
    const [viewBy, setViewBy] = useState("name")
    const [direction, setDirection] = useState("asc")
    const narrow = useNarrowViewport()

    return (
        <div
            style={{
                display: "flex",
                flexDirection: narrow ? "column" : "row",
                gap: narrow ? 10 : 0,
                height: "100%",
                minHeight: 0,
            }}
        >
            <div
                style={{
                    ...paneStyle,
                    flex: narrow ? "0 0 42%" : "0 0 32%",
                    padding: "10px 12px 10px 14px",
                    borderRight: narrow ? "none" : "1px solid #eee",
                    borderBottom: narrow ? "1px solid #eee" : "none",
                }}
            >
                <PropertyListWidget
                    items={items}
                    viewBy={viewBy}
                    onViewByChange={setViewBy}
                    direction={direction}
                    onDirectionChange={setDirection}
                />
            </div>
            <div style={{ ...paneStyle, flex: 1, padding: 0, minHeight: narrow ? 160 : 0 }}>
                <PropertyMapWidget items={items} bounds={bounds} viewBy={viewBy} />
            </div>
        </div>
    )
}
