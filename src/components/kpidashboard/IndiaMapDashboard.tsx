import React, { useEffect, useMemo } from "react";
import { MapContainer, GeoJSON, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import indiaGeo from "../kpidashboard/indiaMap.json";
import type { MapDataItem } from "./IndiaMapType";
import { GROUPED_STATE_MAP } from "./Zone_states";
// import index.css;

interface IndiaMapDashboardProps {
  MapData: MapDataItem[];
  onStateClick?: (stateName: string) => void;
  mapKpiBreakdown: {
    circle: string;
    performanceScore?: number | string;
    kpis: string;
  }[];
  count?: number | string;
}

// Fit the map tightly and zoom in
// Component to fit bounds after map is mounted
const FitIndiaBounds: React.FC<{ geoData: any }> = ({ geoData }) => {
  const map = useMap();
  useEffect(() => {
    const geoJsonLayer = L.geoJSON(geoData);
    const bounds = geoJsonLayer.getBounds();

    if (bounds.isValid()) {
      map.fitBounds(bounds, {
        padding: [5, 5],
        maxZoom: 7,
        animate: true,
      });
    } else {
      console.warn("⚠️ No valid map bounds to fit.");
    }
  }, [map, geoData]);

  return null;
};

//state labels
//state labels
const AddStateLabels: React.FC<{ geoData: any }> = ({ geoData }) => {
  const map = useMap();

  useEffect(() => {
    const geoJsonLayer = L.geoJSON(geoData);
    const addedGroups = new Set<string>();

    geoJsonLayer.eachLayer((layer: any) => {
      const feature = layer.feature;
      const alias = feature.properties?.alias?.toUpperCase?.() || "";
      const alias1 = feature.properties?.alias1?.toUpperCase?.() || "";

      // Determine the display label
      let displayLabel = "";
      if (alias) {
        displayLabel = alias; // use alias if present
      } else {
        displayLabel = ""; // hide label if alias is blank
      }

      // Handle grouped alias like NESA - show once
      if (alias1 && !addedGroups.has(alias1)) {
        addedGroups.add(alias1);

        // Find all states in this alias1 group
        const groupFeatures = geoJsonLayer.getLayers().filter((l: any) => {
          const a1 = l.feature.properties?.alias1?.toUpperCase?.() || "";
          return a1 === alias1;
        });

        // Compute average position for label placement
        const centers = groupFeatures.map((l: any) =>
          l.getBounds().getCenter()
        );
        const avgLat = centers.reduce((a, c) => a + c.lat, 0) / centers.length;
        const avgLng = centers.reduce((a, c) => a + c.lng, 0) / centers.length;
        const center = L.latLng(avgLat, avgLng);

        // Add one marker for the alias1 label
        if (alias1) {
          L.marker(center, {
            icon: L.divIcon({
              className: "state-label",
              html: `<div style="font-size:0.8rem;font-weight:700;color:#000;text-align:center;">${alias1}</div>`,
              iconSize: [100, 20],
              iconAnchor: [50, 10],
            }),
            interactive: false,
          }).addTo(map);
        }
        return; // skip adding individual labels for this group
      }

      // Show label only for those having alias (not blank)
      // Show label only for those having alias (not blank)
      // BUT skip if alias1 belongs to a grouped alias (to avoid duplicates)
      if (
        displayLabel &&
        !Object.keys(GROUPED_STATE_MAP).includes(alias1) // skip grouped ones
      ) {
        const center = layer.getBounds().getCenter();
        L.marker(center, {
          icon: L.divIcon({
            className: "state-label",
            html: `<div style="font-size:0.7rem;font-weight:700;color:#000;text-align:center;">${displayLabel}</div>`,
            iconSize: [80, 20],
            iconAnchor: [40, 10],
          }),
          interactive: false,
        }).addTo(map);
      }
    });
  }, [geoData, map]);

  return null;
};

// const AddStateLabels: React.FC<{ geoData: any }> = ({ geoData }) => {
//   const map = useMap();

//   useEffect(() => {
//     const geoJsonLayer = L.geoJSON(geoData);
//     geoJsonLayer.eachLayer((layer: any) => {
//       const feature = layer.feature;
//       let name = feature.properties?.alias || feature.properties?.name;

//       // Replace NE state labels (AR, NL, etc.) with a single “NESA” label (only once)
//       if (NESA_STATES.includes(name.toUpperCase())) {
//         name = "NESA";
//       }
//       const center = layer.getBounds().getCenter();

//       const marker = L.marker(center, {
//         icon: L.divIcon({
//           className: "state-label",
//           html: `<div style="font-size:0.7rem;font-weight:700;color:#000;text-align:center;">${name}</div>`,
//           iconSize: [80, 20],
//           iconAnchor: [40, 10],
//         }),
//         interactive: false,
//       });
//       marker.addTo(map);
//     });
//   }, [geoData, map]);

//   return null;
// };

const IndiaMapDashboard: React.FC<IndiaMapDashboardProps> = ({
  MapData,
  onStateClick,
  mapKpiBreakdown,
  count,
}) => {
  const filteredGeo = useMemo(() => {
    const allowedLabels = MapData.map((m) => m.label.toUpperCase());
    const expandedLabels = new Set<string>();

    // Include both group and member states
    allowedLabels.forEach((label) => {
      expandedLabels.add(label);
      if (GROUPED_STATE_MAP[label]) {
        GROUPED_STATE_MAP[label].forEach((member) =>
          expandedLabels.add(member)
        );
      }
    });

    const filteredFeatures = (indiaGeo as any).features.filter((f: any) => {
      const alias = f.properties?.alias?.toUpperCase?.() || "";
      const alias1 = f.properties?.alias1?.toUpperCase?.() || "";
      const name = f.properties?.name?.toUpperCase?.() || "";
      return (
        expandedLabels.has(alias) ||
        expandedLabels.has(alias1) ||
        expandedLabels.has(name)
      );
    });

    return { ...indiaGeo, features: filteredFeatures };
  }, [MapData]);

  // const filteredGeo = useMemo(() => {
  //   const allowedStates = MapData.map((s) => s.label.toLowerCase());
  //   const filteredFeatures = (indiaGeo as any).features.filter((f: any) => {
  //     const name =
  //       f.properties?.alias?.toLowerCase() || f.properties?.name?.toLowerCase();
  //     return allowedStates.includes(name);
  //   });
  //   return { ...indiaGeo, features: filteredFeatures };
  // }, [MapData]);

  const getColor = (stateCode: string, dbData: any[]) => {
    const upperCode = stateCode.toUpperCase();

    // If this code belongs to a grouped zone (NESA, MPCG, etc.)
    const groupName = Object.keys(GROUPED_STATE_MAP).find((key) =>
      GROUPED_STATE_MAP[key].includes(upperCode)
    );

    // Case 1: If part of a group, color by group’s severity
    if (groupName) {
      const groupData = dbData.find(
        (d) => d.label?.toUpperCase() === groupName
      );
      if (groupData) {
        switch (groupData.severity) {
          case "P0":
            return "#00B050";
          case "P1":
            return "#E74C3C";
          case "P2":
            return "#FFA500";
          default:
            return "#CCC";
        }
      }
    }

    // Case 2: Match individual directly (like PB, HAR)
    const stateData = dbData.find((d) => d.label?.toUpperCase() === upperCode);

    if (stateData) {
      switch (stateData.severity) {
        case "P0":
          return "#00B050";
        case "P1":
          return "#E74C3C";
        case "P2":
          return "#FFA500";
        default:
          return "#CCC";
      }
    }

    // Default color (no match)
    return "#EEE";
  };

  const onEachFeature = (feature: any, layer: L.Layer) => {
    const alias = feature.properties?.alias?.toUpperCase?.() || "";
    const alias1 = feature.properties?.alias1?.toUpperCase?.() || "";
    const name = feature.properties?.name?.toUpperCase?.() || "";

    // Determine the main identifier
    const effectiveCode = alias1 || alias || name;

    // Get fill color based on severity / group
    const fillColor = getColor(effectiveCode, MapData);

    (layer as L.Path).setStyle({
      fillColor,
      fillOpacity: 0.8,
      color: "#333",
      weight: 1,
    });

    layer.on({
      click: () => {
        onStateClick?.(effectiveCode);

        const stateData = MapData.find(
          (s) => s.label.toUpperCase() === effectiveCode
        );

        const zoneCount = count;
        const trendLabel = stateData?.label || effectiveCode;
        const trendValue = stateData?.severity || "";

        const base = `${window.location.origin}/VPortalBRASTest/bras/kpiDashboard/index.html#/detailed-kpi`;
        // const base = `${window.location.origin}/VPortalBRASTest/bras/kpiDashboard/index.html#/detailed-kpi`;
        const url = `${base}?state=${encodeURIComponent(
          effectiveCode
        )}&label=${encodeURIComponent(trendLabel)}&value=${encodeURIComponent(
          trendValue
        )}&zoneCount=${encodeURIComponent(zoneCount ?? "")}`;

        window.open(url, "_blank");
      },

      mouseover: (e: L.LeafletMouseEvent) => {
        const target = e.target as L.Path;
        target.setStyle({
          weight: 2,
          color: "#000",
          fillOpacity: 0.9,
        });

        const breakdownItem = mapKpiBreakdown?.find(
          (b) => b.circle.toUpperCase() === effectiveCode
        );

        const perfScore = breakdownItem?.performanceScore || null;
        const breakdownHtml = breakdownItem
          ? breakdownItem.kpis
              .split("|")
              .map((k) => `<div>${k.replace("^", ": ")}</div>`)
              .join("")
          : "<div>No KPI Data</div>";

        const tooltipHtml = `
        <div style="font-size:0.75rem;font-weight:600;text-align:center;">
          <strong>${effectiveCode} : ${
          perfScore ? `${perfScore}` : "N/A"
        }</strong>
          <hr style="margin:4px 0;border-top:1px solid #ccc;" />
          <div style="text-align:left;">${breakdownHtml}</div>
        </div>`;

        target
          .bindTooltip(tooltipHtml, {
            permanent: false,
            direction: "top",
            className: "custom-kpi-tooltip",
          })
          .openTooltip(e.latlng);
      },

      mouseout: (e: L.LeafletMouseEvent) => {
        const target = e.target as L.Path;
        target.setStyle({
          fillColor,
          weight: 1,
          color: "#333",
          fillOpacity: 0.8,
        });
        target.unbindTooltip();
      },
    });
  };

  return (
    <div
      style={{
        position: "relative", //  allows absolute positioning of legend
        flex: "0 0 42%",
        marginLeft: "5vh",
        height: "30vh",
        borderRadius: "0.8vh",
        overflow: "hidden",
        border: "1px solid #ccc",
        // marginTop: "2vh",
        boxShadow: "0 6px 15px rgb(0 0 0 / 10%)",
      }}
    >
 

      {/* =================== MAP =================== */}
      <MapContainer
        style={{
          width: "100%",
          height: "100%",
          borderRadius: "1vh",
          background: "transparent",
          top: "1vh",
          right: "1vh",
          // position: "absolute",
          // bottom: "1vh", //  Push map to bottom
          // left: "1vh", //  Align map to left
          // width: "60%", //  Reduce map width (adjust as needed)
          // height: "65%", //  Reduce map height (adjust as needed)
          // borderRadius: "1vh",
          // background: "transparent",
        }}
        // center={[30.5, 80]}
        // zoom={10}
        center={[23.5, 80]}
        zoom={6}
        zoomControl={false}
        doubleClickZoom={false}
        scrollWheelZoom={true}
        dragging={true}
        touchZoom={false}
        keyboard={false}
        attributionControl={false}
      >
        <FitIndiaBounds geoData={filteredGeo} />

        <GeoJSON
          data={filteredGeo as any}
          onEachFeature={onEachFeature as any}
        />
        <AddStateLabels geoData={filteredGeo} />
      </MapContainer>
    </div>
  );
};

export default IndiaMapDashboard;
