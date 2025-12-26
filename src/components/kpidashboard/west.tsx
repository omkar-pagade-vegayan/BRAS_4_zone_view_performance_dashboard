import { Box } from "@mui/material";
import { useState, useMemo } from "react";
import ZoneWiseView from "../common/zoneWiseView";
import CountCard from "./countCard";
import IndiaMapDashboard from "./IndiaMapDashboard";
import { ZONE_STATES } from "./Zone_states";
import { useKpiData } from "./KpiData";

const West = () => {
  const [selectedFilter, setSelectedFilter] = useState<3 | 30>(3);
  const [selectedState, setSelectedState] = useState<string>(""); // empty = zone view
  const {
    zoneData,
    zonePerformance,
    mapSeverityData,
    mapKpiBreakdown,
    loading,
  } = useKpiData();
  const zone = "West";

  const westPerf = useMemo(() => {
    const perf = zonePerformance.find((z) => z.zone === zone);
    return perf ? perf.performance : 0;
  }, [zonePerformance]);

  //  if no state selected → show zone-level data
  //  if state selected → show that state's data
  const currentZoneData = useMemo(() => {
    if (!zoneData.length) return undefined;

    if (selectedState) {
      return zoneData.find(
        (z) => z.state === selectedState && z.days === selectedFilter
      );
    }

    return zoneData.find((z) => z.zone === zone && z.days === selectedFilter);
  }, [zoneData, zone, selectedFilter, selectedState]);

  const getLastThreeDates = () => {
    const dates: string[] = [];
    for (let i = 3; i >= 1; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(
        d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })
      );
    }
    return dates;
  };

  const cardsWithTrends = useMemo(() => {
    if (!currentZoneData) return [];

    const labels =
      selectedFilter === 3
        ? getLastThreeDates()
        : currentZoneData.categories[0]?.values.map(
            (_, i) => `Week ${i + 1}`
          ) || ["Week 1", "Week 2", "Week 3", "Week 4"];

    return currentZoneData.categories.map((cat, index) => ({
      id: index + 1,
      title: cat.title,
      trendData: cat.values.map((v, i) => ({
        value: v,
        label: `${v}%`,
        date: labels[i] || "",
      })),
    }));
  }, [currentZoneData, selectedFilter]);

  const getColorByValue = (val: number) => {
    if (val > 95) return "#007734"; //  Green
    if (val >= 90 && val <= 95) return "#eaac00ff"; //  Orange
    return "#E74C3C"; //  Red
  };

  const MapData = useMemo(() => {
    const zoneStates = ZONE_STATES[zone] || [];

    return mapSeverityData
      .filter((m) => zoneStates.includes(m.circle)) // only states in this zone
      .map((m) => ({
        id: m.circle,
        label: m.circle,
        alias: m.circle,
        value: m.performance,
        severity: m.severity,
      }));
  }, [mapSeverityData, zone]);

  if (loading) {
    return (
      <Box
        sx={{
          height: "45vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontSize: "2vh",
          color: "#00796b",
        }}
      >
        Loading KPI data...
      </Box>
    );
  }

  const noData = !currentZoneData;

  return (
    <Box
      sx={{
        bgcolor: "#f8f8e8",
        boxShadow: 2,
        p: "1vh 1vw",
        mb: "1vh",
        border: "0.1vw solid #cec1c1",
        height: "45vh",
        maxWidth: "90vw",
        borderRadius: "0.6vw",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box sx={{ width: "100%", mb: "1vh" }}>
        <CountCard zoneLabel={`${zone} Zone`} count={westPerf} />
      </Box>

      {/* Filters */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          width: "100%",
          gap: "1vw",
          flexWrap: "wrap",
        }}
      >
        {/* State Buttons */}
        <Box sx={{ display: "flex", gap: "0.5vw", flexWrap: "wrap" }}>
          {/* All States */}
          <Box
            sx={{
              px: "0.8vw",
              py: "0.6vh",
              borderRadius: "0.8vh",
              bgcolor: selectedState === "" ? "#00796b" : "#e0f2f1",
              color: selectedState === "" ? "#fff" : "#00796b",
              fontWeight: 600,
              fontSize: "1.5vh",
              cursor: "pointer",
              "&:hover": { bgcolor: "#00796b", color: "#fff" },
            }}
            onClick={() => setSelectedState("")}
          >
            All States
          </Box>

          {(ZONE_STATES[zone] || [])
            .filter((state) => {
              const sData = mapSeverityData.find((m) => m.circle === state);
              return sData && sData.severity !== "NA";
            })
            .map((state) => (
              <Box
                key={state}
                sx={{
                  px: "0.8vw",
                  py: "0.4vh",
                  borderRadius: "0.8vh",
                  bgcolor: selectedState === state ? "#00796b" : "#e0f2f1",
                  color: selectedState === state ? "#fff" : "#00796b",
                  fontWeight: 600,
                  fontSize: "1.5vh",
                  cursor: "pointer",
                  "&:hover": { bgcolor: "#00796b", color: "#fff" },
                }}
                onClick={() => setSelectedState(state)}
              >
                {state}
              </Box>
            ))}
        </Box>
        {/* <Box sx={{ display: "flex", gap: "0.5vw", flexWrap: "wrap" }}>
          <Box
            sx={{
              px: "0.8vw",
              py: "0.6vh",
              borderRadius: "0.8vh",
              bgcolor: selectedState === "" ? "#00796b" : "#e0f2f1",
              color: selectedState === "" ? "#fff" : "#00796b",
              fontWeight: 600,
              fontSize: "1.5vh",
              cursor: "pointer",
              "&:hover": { bgcolor: "#00796b", color: "#fff" },
            }}
            onClick={() => setSelectedState("")}
          >
            All States
          </Box>

          {(ZONE_STATES[zone] || []).map((state) => (
            <Box
              key={state}
              sx={{
                px: "0.8vw",
                py: "0.4vh",
                borderRadius: "0.8vh",
                bgcolor: selectedState === state ? "#00796b" : "#e0f2f1",
                color: selectedState === state ? "#fff" : "#00796b",
                fontWeight: 600,
                fontSize: "1.5vh",
                cursor: "pointer",
                "&:hover": { bgcolor: "#00796b", color: "#fff" },
              }}
              onClick={() => setSelectedState(state)}
            >
              {state}
            </Box>
          ))}
        </Box> */}

        {/* Day Filters */}
        <Box sx={{ display: "flex", gap: "0.6vw" }}>
          {[3, 30].map((day) => (
            <Box
              key={day}
              sx={{
                px: "0.9vw",
                py: "0.4vh",
                borderRadius: "0.8vh",
                bgcolor: selectedFilter === day ? "#00796b" : "#e0f2f1",
                color: selectedFilter === day ? "#fff" : "#00796b",
                fontWeight: 600,
                cursor: "pointer",
                "&:hover": { bgcolor: "#00796b", color: "#fff" },
              }}
              onClick={() => setSelectedFilter(day as 3 | 30)}
            >
              {day} Days
            </Box>
          ))}
        </Box>
      </Box>

      {/* KPI + Map */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          flex: 1,
          gap: "1vw",
          alignItems: "center",
        }}
      >
        {/* KPI Cards */}
        <Box
          sx={{
            flex: 0.6,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            height: "100%",
          }}
        >
          {noData ? (
            <Box
              sx={{ fontSize: "2vh", color: "#E74C3C", textAlign: "center" }}
            >
              No KPI data available for {selectedState || `${zone} Zone`} (
              {selectedFilter} days)
            </Box>
          ) : (
            <ZoneWiseView
              cards={cardsWithTrends}
              getColorByValue={getColorByValue}
              // onTrendClick={(trend) => {
              //   const base = `${window.location.origin}/VPortalBRASTest/bras/kpiDashboard/index.html#/detailed-kpi`;
              //   const url = `${base}?state=${
              //     selectedState || zone
              //   }&label=${encodeURIComponent(trend.label)}&value=${
              //     trend.value
              //   }&zoneCount=${westPerf}`;
              //   window.open(url, "_blank");
              // }}
            />
          )}
        </Box>
        {/* /Now in this i have to get values dynamically from DB / */}
        {/* //we have show Map only accoring to Zones only as i was doing earlier just values will be dynamic */}

        {/* Map */}
        <Box sx={{ flex: 0.4, borderRadius: "0.8vh", overflow: "hidden" }}>
          <IndiaMapDashboard
            MapData={MapData}
            mapKpiBreakdown={mapKpiBreakdown}
            count={westPerf}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default West;
