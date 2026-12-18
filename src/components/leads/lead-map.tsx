"use client";
import "leaflet/dist/leaflet.css";
import { useEffect, useMemo } from "react";
import L from "leaflet";
import { AttributionControl, Circle, MapContainer, Marker, TileLayer, Tooltip, ZoomControl, useMap } from "react-leaflet";
import { mapCenter, type Lead } from "@/lib/mock";

const IG = "linear-gradient(45deg,#FA7E1E,#D62976 50%,#962FBF)";

function pinHtml(l: Lead, on: boolean) {
  const s = on ? 42 : 32;
  const dark = l.score >= 80;
  const bg = on ? IG : dark ? "#141414" : "#fff";
  const fg = on || dark ? "#fff" : "#141414";
  const shadow = on ? "0 0 0 5px rgb(214 41 118 / .18), 0 6px 16px rgb(0 0 0 / .28)" : "0 2px 8px rgb(0 0 0 / .22)";
  return `<div class="liq-pin" style="width:${s}px;height:${s}px;background:${bg};color:${fg};font-size:${on ? 14 : 12}px;box-shadow:${shadow}">${l.score}</div>`;
}

const icon = (l: Lead, on: boolean) => L.divIcon({ className: "", html: pinHtml(l, on), iconSize: [44, 44], iconAnchor: [22, 22] });

const meIcon = L.divIcon({
  className: "",
  html: `<div style="width:16px;height:16px;border-radius:50%;background:#0866FF;border:3px solid #fff;box-shadow:0 0 0 7px rgb(8 102 255 / .2),0 1px 4px rgb(0 0 0 / .25)"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

/** Flies to the active lead, offset left so the floating detail panel doesn't cover the pin. */
function FlyTo({ lead, offsetX }: { lead: Lead | null; offsetX: number }) {
  const map = useMap();
  useEffect(() => {
    if (!lead) return;
    const z = Math.max(map.getZoom(), 15);
    const pt = map.project(L.latLng(lead.lat, lead.lng), z).add([offsetX, 0]);
    map.flyTo(map.unproject(pt, z), z, { duration: 0.7, easeLinearity: 0.3 });
  }, [lead, offsetX, map]);
  return null;
}

/** Keeps Leaflet's size in sync with the container (sidebar collapse, window resize). */
function SizeSync() {
  const map = useMap();
  useEffect(() => {
    const el = map.getContainer();
    const ro = new ResizeObserver(() => map.invalidateSize({ pan: false }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [map]);
  return null;
}

export default function LeadMap({ leads, activeId, onSelect }: { leads: Lead[]; activeId: number | null; onSelect: (id: number) => void }) {
  const active = useMemo(() => leads.find((l) => l.id === activeId) ?? null, [leads, activeId]);
  return (
    <>
      <style>{`
        .liq-pin{display:grid;place-items:center;border-radius:9999px;border:2px solid #fff;font-weight:650;font-family:var(--font-onest),system-ui;font-variant-numeric:tabular-nums;margin:auto;transition:transform .15s ease}
        .leaflet-marker-icon:hover .liq-pin{transform:scale(1.1)}
        .leaflet-marker-icon{display:grid;place-items:center}
        .leaflet-tooltip.liq-tip{border:none;border-radius:12px;padding:8px 12px;box-shadow:0 0 0 1px rgb(20 20 20/.06),0 8px 24px -6px rgb(20 20 20/.18);font-family:var(--font-onest),system-ui;color:#141414}
        .leaflet-tooltip.liq-tip:before{display:none}
        .leaflet-control-attribution{border-radius:8px 0 0 0;background:rgb(255 255 255/.8)!important;font-size:10.5px}
        .leaflet-bottom.leaflet-left .leaflet-control-attribution{border-radius:0 8px 0 0}
        .leaflet-control-zoom a{width:34px!important;height:34px!important;line-height:34px!important;font-size:18px!important}
      `}</style>
      <MapContainer
        center={mapCenter}
        zoom={13.5}
        zoomSnap={0.25}
        zoomControl={false}
        attributionControl={false}
        scrollWheelZoom
        dragging
        className="absolute inset-0 h-full w-full"
      >
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" maxZoom={19} />
        <AttributionControl position="bottomleft" prefix={false} />
        <ZoomControl position="topleft" />
        <Circle center={mapCenter} radius={3000} pathOptions={{ color: "#141414", weight: 1.25, dashArray: "5 7", fillColor: "#141414", fillOpacity: 0.035 }} interactive={false} />
        <Marker position={mapCenter} icon={meIcon} interactive={false} />
        {leads.map((l) => {
          const on = l.id === activeId;
          return (
            <Marker
              key={`${l.id}-${on}`}
              position={[l.lat, l.lng]}
              icon={icon(l, on)}
              zIndexOffset={on ? 1000 : l.score}
              riseOnHover
              eventHandlers={{ click: () => onSelect(l.id) }}
            >
              <Tooltip direction="top" offset={[0, on ? -22 : -17]} className="liq-tip" opacity={1}>
                <div className="text-[13px] font-semibold leading-tight">{l.name}</div>
                <div className="mt-0.5 text-[12px] text-sub">
                  {l.cat} · {l.dist} · ★ {l.rating}
                </div>
              </Tooltip>
            </Marker>
          );
        })}
        <FlyTo lead={active} offsetX={191} />
        <SizeSync />
      </MapContainer>
    </>
  );
}
