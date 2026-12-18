import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Esri World Imagery — same family as legacy dashboard.js ArcGIS imagery layer.
const IMAGERY_URL =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const IMAGERY_ATTR = 'Tiles &copy; <a href="https://www.esri.com/">Esri</a>';

function rankColor(rank) {
  if (rank == null || rank === "") return "#edb82a";
  const n = Number(rank);
  if (n >= 0 && n < 4) return "#ff3333";
  if (n >= 4 && n < 6) return "#edb82a";
  if (n >= 6 && n <= 10) return "#35b274";
  return "#edb82a";
}

function formatRank(rank) {
  if (rank == null || rank === "") return "N/A";
  return Number(rank).toFixed(1);
}

function rankForView(item, viewBy) {
  if (viewBy === "improvement-rank") return item.improvementRank;
  return item.currentRank;
}

function propertyHref(id) {
  const base = (process.env.REACT_APP_EP_BASE_URL || "").replace(/\/$/, "");
  return `${base}/properties/${id}`;
}

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function rankIcon(rank) {
  const label = formatRank(rank);
  const bg = rankColor(rank);
  return L.divIcon({
    className: "ep-rank-marker",
    html: `<div style="width:32px;height:32px;border-radius:50%;background:${bg};color:#fff;font:700 11px/32px sans-serif;text-align:center;border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.4);">${label}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });
}

function buildMarkers(items, viewBy) {
  return (items || [])
    .map((item) => {
      const lat = Number(item.lat);
      const lng = Number(item.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
      return {
        id: item.id,
        lat,
        lng,
        displayName: item.displayName,
        rank: rankForView(item, viewBy || "name"),
      };
    })
    .filter(Boolean);
}

function fitMap(map, bounds, markers) {
  if (
    bounds &&
    bounds.n != null &&
    bounds.s != null &&
    bounds.e != null &&
    bounds.w != null
  ) {
    map.fitBounds(
      [
        [Number(bounds.s), Number(bounds.w)],
        [Number(bounds.n), Number(bounds.e)],
      ],
      { padding: [40, 40], maxZoom: 10 },
    );
    return;
  }
  if (markers.length === 1) {
    map.setView([markers[0].lat, markers[0].lng], 8);
  } else if (markers.length > 1) {
    const points = markers.map((m) => [m.lat, m.lng]);
    map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 10 });
  }
}

export default function PropertyMapWidget({ items, bounds, viewBy }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);

  const markers = useMemo(() => buildMarkers(items, viewBy), [items, viewBy]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = L.map(containerRef.current, {
      scrollWheelZoom: false,
      attributionControl: false,
      center: [39.8, -98.5],
      zoom: 4,
    });
    L.tileLayer(IMAGERY_URL, { attribution: IMAGERY_ATTR }).addTo(map);
    mapRef.current = map;
    layerRef.current = L.layerGroup().addTo(map);

    let ro;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        map.invalidateSize();
      });
      ro.observe(containerRef.current);
    } else {
      map.invalidateSize();
    }

    return () => {
      if (ro) ro.disconnect();
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markers.forEach((m) => {
      const name = escapeHtml(m.displayName);
      const href = escapeHtml(propertyHref(m.id));
      L.marker([m.lat, m.lng], { icon: rankIcon(m.rank) })
        .bindPopup(
          `<a href="${href}" style="color:#c45a0f;font-weight:700;text-decoration:underline;">${name}</a>` +
            `<br /><span style="color:#616161;">Rank ${formatRank(m.rank)}</span>`,
        )
        .addTo(layer);
    });
    if (markers.length) {
      fitMap(map, bounds, markers);
      map.invalidateSize();
    }
  }, [markers, bounds]);

  if (!markers.length) {
    return (
      <div
        style={{
          height: "100%",
          minHeight: 160,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f5f5f5",
          color: "#757575",
          fontSize: 12,
          borderRadius: 6,
        }}
      >
        No property coordinates to plot
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Property map with rank markers"
      style={{ height: "100%", minHeight: 160, width: "100%" }}
    />
  );
}
