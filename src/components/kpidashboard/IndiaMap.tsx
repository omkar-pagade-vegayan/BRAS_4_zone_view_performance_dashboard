import React from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
} from "react-simple-maps";
import centroid from "@turf/centroid";
import type { MapDataItem } from "./IndiaMapType";
import indiaMapJson from "../kpidashboard/indiaMap.json";

interface IndiaMapProps {
  MapData: MapDataItem[];
}

// Offsets for overlapping states
const markerOffsets: Record<string, [number, number]> = {
  NCR: [10, -10],
  HAR: [-10, -10],
  UP: [0, 10],
  UPE: [5, 5],
  UPW: [-5, 5],
  PB: [5, -5],
  RAJ: [-5, -5],
  JK: [0, -10],
  HPHP: [0, 10],
};

const IndiaMap: React.FC<IndiaMapProps> = ({ MapData }) => {
  const getColor = (stateName: string) => {
    const state = MapData.find((s) => s.label === stateName);
    if (!state) return "#ddd";
    if (state.value >= 80) return "#007734";
    if (state.value >= 60) return "#3CB371";
    if (state.value >= 40) return "#00cf80";
    if (state.value >= 20) return "#eac500";
    return "#E74C3C";
  };

  return (
    <ComposableMap
      projection="geoMercator"
      projectionConfig={{ center: [80, 23], scale: 1000 }}
      width={600}
      height={600}
    >
      <Geographies geography={indiaMapJson}>
        {({ geographies }) => (
          <>
            {/* Non-highlighted states */}
            {geographies
              .filter(
                (geo) =>
                  !MapData.some(
                    (s) =>
                      s.label ===
                      (geo.properties?.alias || geo.properties?.name)
                  )
              )
              .map((geo, i) => (
                <Geography
                  key={i}
                  geography={geo}
                  fill="#eee"
                  stroke="#333"
                  strokeWidth={1}
                />
              ))}

            {/* Highlighted states */}
            {geographies
              .filter((geo) =>
                MapData.some(
                  (s) =>
                    s.label === (geo.properties?.alias || geo.properties?.name)
                )
              )
              .map((geo, i) => {
                const stateName = geo.properties?.alias || geo.properties?.name;
                const [x, y] = centroid(geo as any).geometry.coordinates;
                const offset = markerOffsets[stateName] || [0, 0];

                return (
                  <React.Fragment key={i}>
                    <Geography
                      geography={geo}
                      fill="#eee"
                      stroke="#333"
                      strokeWidth={1.5}
                    />
                    <Marker coordinates={[x + offset[0], y + offset[1]]}>
                      <circle
                        r={8}
                        fill={getColor(stateName)}
                        stroke="#000"
                        strokeWidth={1.5}
                      />
                      <text
                        textAnchor="middle"
                        y={-12}
                        style={{
                          fontSize: "0.8vh",
                          fill: "#000",
                          fontWeight: 600,
                          pointerEvents: "none",
                        }}
                      >
                        {stateName}
                      </text>
                    </Marker>
                  </React.Fragment>
                );
              })}
          </>
        )}
      </Geographies>
    </ComposableMap>
  );
};

export default IndiaMap;
