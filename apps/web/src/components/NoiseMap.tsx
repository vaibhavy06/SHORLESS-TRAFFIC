"use client";

import React, { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/api";

export interface MapHotspot {
  id: string;
  locality: string;
  center_lat: number;
  center_lng: number;
  report_count: number;
  avg_db_a?: number | null;
  dominant_category: string;
  intensity: number;
  is_recurring: boolean;
}

export interface MapComplaint {
  reference_id: string;
  category: string;
  status: string;
  locality: string;
  approx_latitude: number;
  approx_longitude: number;
  estimated_db_a?: number | null;
  is_demo_data?: boolean;
}

interface NoiseMapProps {
  hotspots?: MapHotspot[];
  complaints?: MapComplaint[];
  heightClass?: string;
  selectedCenter?: [number, number] | null;
  onSelectPoint?: (lat: number, lng: number) => void;
}

export function NoiseMap({
  hotspots = [],
  complaints = [],
  heightClass = "h-[460px]",
  selectedCenter = null,
  onSelectPoint,
}: NoiseMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: "raster",
            tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
            tileSize: 256,
            attribution: "© OpenStreetMap contributors",
          },
        },
        layers: [
          {
            id: "osm-dark",
            type: "raster",
            source: "osm",
            paint: {
              "raster-brightness-max": 0.42,
              "raster-saturation": -0.75,
              "raster-contrast": 0.15,
            },
          },
        ],
      },
      center: [80.315, 26.468], // Kanpur, UP
      zoom: 12,
      attributionControl: false,
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");

    if (onSelectPoint) {
      map.on("click", (e) => {
        onSelectPoint(e.lngLat.lat, e.lngLat.lng);
      });
    }

    mapRef.current = map;

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, [onSelectPoint]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    // Hotspot blurred zone rings
    hotspots.forEach((h) => {
      const size = Math.max(26, Math.min(64, 24 + h.report_count * 10));
      const el = document.createElement("div");
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.borderRadius = "9999px";
      const color = CATEGORY_COLORS[h.dominant_category] || "#C6F36B";
      el.style.background = `${color}28`;
      el.style.border = h.is_recurring ? `2px solid ${color}` : `1px dashed ${color}aa`;
      el.style.boxShadow = h.is_recurring ? `0 0 22px ${color}55` : "none";
      el.style.cursor = "pointer";
      el.title = `${h.locality} (${h.report_count} reports)`;

      const popup = new maplibregl.Popup({ offset: 16 }).setHTML(`
        <div style="font-family: Inter, sans-serif; min-width: 170px;">
          <div style="font-size: 11px; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.05em;">
            ${h.is_recurring ? "Recurring Hotspot" : "Aggregated Zone"}
          </div>
          <div style="font-size: 14px; font-weight: 600; margin-top: 2px; color: #F8FAFC;">${h.locality}</div>
          <div style="margin-top: 6px; font-size: 12px; color: #CBD5E1;">
            Reports: <strong style="color: #C6F36B;">${h.report_count}</strong><br/>
            Dominant: ${CATEGORY_LABELS[h.dominant_category] || h.dominant_category}<br/>
            ${h.avg_db_a ? `Avg est.: <strong>${h.avg_db_a} dB(A)</strong>` : ""}
          </div>
        </div>
      `);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([h.center_lng, h.center_lat])
        .setPopup(popup)
        .addTo(map);
      markersRef.current.push(marker);
    });

    // Individual blurred report dots
    complaints.forEach((c) => {
      const el = document.createElement("div");
      el.style.width = "10px";
      el.style.height = "10px";
      el.style.borderRadius = "9999px";
      el.style.backgroundColor = CATEGORY_COLORS[c.category] || "#75D7E8";
      el.style.border = "2px solid #0B1020";
      el.style.cursor = "pointer";

      const popup = new maplibregl.Popup({ offset: 10 }).setHTML(`
        <div style="font-family: Inter, sans-serif; min-width: 180px;">
          <div style="font-size: 11px; color: #75D7E8; font-weight: 600;">${c.reference_id}</div>
          <div style="font-size: 13px; color: #F8FAFC; font-weight: 600; margin-top: 2px;">${CATEGORY_LABELS[c.category] || c.category}</div>
          <div style="font-size: 12px; color: #94A3B8; margin-top: 4px;">
            Area (blurred): ${c.locality}<br/>
            Status: ${c.status.replace("_", " ")}<br/>
            ${c.estimated_db_a ? `Est.: ${c.estimated_db_a} dB(A)` : ""}
            ${c.is_demo_data ? `<div style="margin-top:4px;color:#FACC15;font-size:10px;">Fictional demo record</div>` : ""}
          </div>
        </div>
      `);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([c.approx_longitude, c.approx_latitude])
        .setPopup(popup)
        .addTo(map);
      markersRef.current.push(marker);
    });

    if (selectedCenter) {
      const pin = document.createElement("div");
      pin.style.width = "18px";
      pin.style.height = "18px";
      pin.style.borderRadius = "9999px";
      pin.style.background = "#C6F36B";
      pin.style.border = "3px solid #0B1020";
      pin.style.boxShadow = "0 0 18px rgba(198,243,107,0.85)";
      const marker = new maplibregl.Marker({ element: pin })
        .setLngLat([selectedCenter[1], selectedCenter[0]])
        .addTo(map);
      markersRef.current.push(marker);
      map.panTo([selectedCenter[1], selectedCenter[0]]);
    }
  }, [hotspots, complaints, selectedCenter]);

  return (
    <div className={`relative w-full overflow-hidden rounded-2xl border border-white/10 bg-navy-surface ${heightClass}`}>
      <div ref={containerRef} className="h-full w-full" />
      <div className="pointer-events-none absolute left-3 top-3 rounded-full border border-white/10 bg-navy/85 px-3 py-1 text-[11px] font-medium text-ink-muted backdrop-blur">
        Kanpur · Spatially blurred (~300m grid)
      </div>
    </div>
  );
}
