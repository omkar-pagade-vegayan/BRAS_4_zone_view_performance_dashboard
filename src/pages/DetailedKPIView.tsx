import React, { useState } from "react";
import {
  Box,
  Typography,
  Select,
  MenuItem,
  FormControl,
  // InputLabel, 
} from "@mui/material";
import { useLocation } from "react-router-dom";

import { useDateFilters } from "../components/kpidashboard/KpiData"; // adjust path
import { useKpiAlarmData } from "../components/kpidashboard/KpiData";
import DetailedKPIViewCards from "../pages/DetailedKPIViewCards";
import { useEffect } from "react";

const DetailedKPIView: React.FC = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const selectedState = queryParams.get("state") || "Unknown";
  const zoneCount = queryParams.get("zoneCount") || "";
  const [filter, setFilter] = useState("All");
  const { dateFilters, loading: dateLoading } = useDateFilters();
  // Determine selected or default date range
  const selectedDate = filter !== "All" ? filter : null;
  const [defaultDate] = useState(() => {
    const now = new Date();
    const d = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 19).replace("T", " ");
  });

  useEffect(() => {
    if (!dateLoading && dateFilters.length > 0 && filter === "All") {
      // Find the matching date filter closest to defaultDate
      const defaultItem =
        dateFilters.find((f) => f.value.includes(defaultDate.slice(0, 10))) ||
        dateFilters[0];

      setFilter(defaultItem.value);
    }
  }, [dateLoading, dateFilters, filter, defaultDate]);

  // const dateParam = selectedDate || defaultDate;
  const getDbType = (date: string | null): string => {
    if (!date) return "Current"; // default if no date selected

    const today = new Date();
    const sel = new Date(date);

    const diffDays = Math.floor(
      (today.getTime() - sel.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays > 3) return "Historic";

    if (date.toLowerCase().includes("week")) return "Historic";

    return "Current";
  };

  const zoneParam = selectedState;
  const dbType = getDbType(selectedDate);
  const { mainTable } = useKpiAlarmData(selectedDate, zoneParam, dbType);

  useEffect(() => {
    console.log("mainTable", mainTable);
  }, [mainTable]);
  return (
    <Box sx={{ p: "2vh" }}>
      <Box
        display="flex"
        alignItems="center"
        justifyContent="center" // centers title by default
        position="relative"
        // mb={1}
      >
        {/* Centered Title */}
        <Typography
          variant="h5"
          sx={{
            fontSize: "2.4vh",
            fontWeight: "700",
            textAlign: "center",
          }}
        >
          Detailed KPI View — {selectedState} ({zoneCount}%)
        </Typography>
        {/* Right-aligned Date Filter */}
        <Box
          sx={{
            position: "absolute",
            right: 0,
            display: "flex",
            alignItems: "center",
            gap: "1vh",
            mr: "2vh",
            borderRadius: "0.4vh",
            padding: "0.5vh 1vh",
            // mb: "1vh",
          }}
        >
          <Typography
            sx={{
              fontSize: "2vh",
              fontWeight: 600,
              whiteSpace: "nowrap",
            }}
          >
            Date Filter:
          </Typography>

          <FormControl size="small" sx={{ minWidth: "10vw" }}>
            <Select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              disabled={dateLoading}
              sx={{
                fontSize: "1.9vh",
                backgroundColor: "white",
                height: "4vh",
              }}
            >
              {!dateLoading &&
                dateFilters.map((item, idx) => (
                  <MenuItem key={idx} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
            </Select>
          </FormControl>
        </Box>
      </Box>
      <DetailedKPIViewCards
        selectedDate={selectedDate || defaultDate}
        selectedZone={zoneParam}
        dbType={getDbType(selectedDate || defaultDate)}
      />
    </Box>
  );
};

export default DetailedKPIView;
