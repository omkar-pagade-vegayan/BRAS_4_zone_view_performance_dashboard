import { Box, Button, Grid, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import IndiaMapChart from "../../../components/faultDashboard/IndiaMapChart";
import useRouteNavigator from "../../../utils/customNevigator/useRouterNevigator";
import NodesLinksUI from "../../../components/faultDashboard/NodesLinksUI";
import { useAppDispatch, useAppSelector } from "../../../utils/customHooks/reactDataHooks";
import { fetchDashboardData } from "../../../store/FaultDashboardSlice";
import Circle from "../../../components/faultDashboard/Circle";
import ServerStatusCard from "../../../components/faultDashboard/ServerStatusCard";
import ConfigLoginStatus from "../../../components/faultDashboard/ConfigLoginStatus";
import DashboardLogic from "../../../components/faultDashboard/DashboardLogic";
import SNMPStatus from "../../../components/faultDashboard/SNMPStatus";
import SubscriberCountTable from "../../../components/faultDashboard/SubscriberCountTable";

/* --------------------- Custom All/Critical Slider --------------------- */

interface SeverityToggleProps {
  value: "All" | "Critical";
  onChange: (val: "All" | "Critical") => void;
}

const SeverityToggle: React.FC<SeverityToggleProps> = ({ value, onChange }) => {
  const isAll = value === "All";

  return (
    <Box
      onClick={() => onChange(isAll ? "Critical" : "All")}
      sx={{
        width: "5.8vw",
        height: "3.2vh",
        borderRadius: "0.8vh",
        mr:'1vh',
        border: "0.1vw solid #e4e1daff",
        backgroundColor: isAll ? "#2e7d32" : "#d32f2f", // green for All, red for Critical
        position: "relative",
        cursor: "pointer",
        transition: "background-color 0.25s ease",
        boxShadow: "0 1px 3px rgba(0,0,0,0.25)",
        overflow: "hidden",
      }}
    >
      {/* Sliding knob (same physics as Graph toggle) */}
      <Box
        sx={{
          position: "absolute",
          left: isAll ? 0 : "4.7vw",
          width: "1vw",
          height: "2.8vh",
          borderRadius: "0.4vh",
          backgroundColor: "#ffffff",
          transition: "left 0.25s ease",
          top: "0.1vh",
        }}
      />

      {/* Text inside button (moves opposite to knob like your Graph button) */}
      <Typography
        sx={{
          position: "absolute",
          top: "50%",
          transform: "translateY(-50%)",
          left: isAll ? "auto" : 12,
          right: isAll ? 12 : "auto",
          fontSize: "1.5vh",
          fontWeight: 800,
          color: "#ffffff",
          pointerEvents: "none",
          transition: "left 0.25s ease, right 0.25s ease, color 0.25s ease",
        }}
      >
        {isAll ? "All" : "Critical"}
      </Typography>
    </Box>
  );
};

/* --------------------- MAIN DASHBOARD PAGE --------------------- */

const FaultDashboardPage = () => {
  const dispatch = useAppDispatch();
  const { goTo } = useRouteNavigator();

  const [selectedCircle, setSelectedCircle] = useState<string>("ALL");
  const [selection, setSelection] = useState<"All" | "Critical">("All");

useEffect(() => {
  // 1️⃣ initial load (page open / circle change / severity change)
  dispatch(
    fetchDashboardData({
      circle: selectedCircle,
      severity: selection,
    })
  );

  // 2️⃣ 2-min interval refresh
  const intervalId = setInterval(() => {
    console.log("Refreshing dashboard data (2 min interval)...", {
      circle: selectedCircle,
      severity: selection,
    });

    dispatch(
      fetchDashboardData({
        circle: selectedCircle,
        severity: selection,
      })
    );
  }, 120_000);
  return () => {
    clearInterval(intervalId);
  };
}, [selectedCircle, selection, dispatch]);

  function getGridConfig(
    count: number
  ): { cols: number; size: "xs" | "small" | "medium" | "large" } {
    if (count <= 8) return { cols: 2, size: "large" };
    if (count <= 15) return { cols: 3, size: "medium" };
    if (count <= 20) return { cols: 4, size: "medium" };
    if (count <= 25) return { cols: 5, size: "small" };
    return { cols: 6, size: "xs" };
  }

  const dashData = useAppSelector((state) => state.faultDashboard.data);
  if (!dashData || !dashData.brasMetrics) return null;

  const cardCount = 20;
  const { cols, size } = getGridConfig(cardCount);
  const rows = Math.ceil(cardCount / cols);

const handleViewGraphOpen = () => {
  const token = sessionStorage.getItem("token") || "";

  // query params that ViewGraph will read from location.hash
  const params = new URLSearchParams();
  params.set("circle", selectedCircle);

  localStorage.setItem("viewgraph_circle", selectedCircle);

  // Vite base: "/VPortalBRASTest/bras/kpiDashboard/"
  const base = import.meta.env.BASE_URL; // ends with "/"
  const url = `${window.location.origin}${base}index.html#/viewgraph?${params.toString()}`;

  window.open(url, "_blank", "noopener,noreferrer");
};


  return (
    <Box
      sx={{
        height: "95vh",
        overflow: "hidden",
        color: "white",
        p: "1vh",
        backgroundColor: "#282727ff",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        mt:'5vh',
      }}
    >
      {/* Top Header */}
      <Box
        sx={{
          height: "5.5vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "2vh",
          borderRadius: "0.5rem",
          margin: 0,
          mt: 0,
          pt: 0,
        }}
      >
        {/* Left side - SNMP Status and Config Login Status */}
        <Box sx={{ display: "flex", gap: "1vh", alignItems: "center" }}>
          <SNMPStatus />
          <ConfigLoginStatus />
        </Box>

        {/* Center - Title */}
        <NodesLinksUI selectedCircle={selectedCircle} severity={selection} />

        {/* Right side - Dashboard Logic */}
        <Box
          sx={{
            height: "4vh",
            display: "flex",
            alignItems: "center",
            gap: "1vh",
            px: "3vh",
            borderRadius: "0.5vh",
            position: "relative",
            left: "2vw",
            mt: "0.77vh",
          }}
        >
          <DashboardLogic />
        </Box>
      </Box>

      {/* Main Content Area */}
      <Box
        sx={{
          flex: 1,
          display: "flex",
          gap: "1vh",
          height: "90vh",
        }}
      >
        {/* Left Panel - Map */}
        <Box
          sx={{
            width: "36vw",
            height: "87vh",
            border: "0.1vh solid #ffffffff",
            borderRadius: "1vh",
            overflow: "hidden",
            backgroundColor: "#282727ff",
          }}
        >
          <IndiaMapChart />
        </Box>

        {/* ========================  L-SHAPED COMBINED MIDDLE + RIGHT PANEL  ======================== */}
        <Box
          sx={{
            border: "0.1vw solid #fff",
            height: "87vh",
            borderRadius: "1vh",
            pl: "2vh",
          }}
        >
          {/* -------- Controls Header -------- */}
          <Box sx={{ py: "1vh", px: "0.8vh" }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "1vw",
              }}
            >
              <Box
                gap="1vh"
                sx={{
                  display: "flex",
                }}
              >
                <Circle
                  selectedCircle={selectedCircle}
                  setSelectedCircle={setSelectedCircle}
                />

                <Button
                  variant="contained"
                  onClick={handleViewGraphOpen}
                  sx={{
                    minHeight: "3vh",
                    minWidth: "6vh",
                    width: "auto",
                    px: "0.75vw",
                    py: "0.2vw",
                    fontSize: "1.8vh",
                    fontWeight: "bold",
                    color: "#fff",
                    backgroundColor: "#008080",
                    borderRadius: "0.5vh",
                    textTransform: "none",
                  }}
                >
                  View Graph
                </Button>
              </Box>

              <Typography
                sx={{
                  fontWeight: 600,
                  textDecoration: "underline",
                  fontSize: "2.3vh",
                  color: "#ffff",
                }}
              >
                Critical KPI
              </Typography>

              {/* NEW: All/Critical Slider (same style family as your Graph toggle) */}
              <Box display="flex" alignItems="center" gap="0.5vh">
                 <Typography
                sx={{
                  fontWeight: 500,
                  fontSize: "2.1vh",
                  color: "#ffff",
                }}
              >
                Severity
              </Typography>
                <SeverityToggle
                  value={selection}
                  onChange={(val) => setSelection(val)}
                />
              </Box>
            </Box>
          </Box>

          <Box
            sx={{
              width: "64vw",
              height: "80vh",
              display: "grid",
              gridTemplateColumns: "21vw 1fr",
              gridTemplateRows: "auto 1fr",
              gap: "1vh",
              p: "0.6vh",
              borderRadius: "1vh",
              backgroundColor: "#282727ff",
              overflow: "hidden",
              boxSizing: "border-box",
            }}
          >
            {/* ---------------- Left Column – Row 1: Subscribers ---------------- */}
            <Box
              sx={{
                gridColumn: "1",
                width: "20.4vw",
                gridRow: "1",
                borderRadius: "2vh",
                height: "29.1vh",
                minHeight: "21vh",
                mb: "2vh",
                overflow: "hidden",
                transition: "transform 0.5s ease-in-out",
              }}
            >
              <SubscriberCountTable
                selectedCircle={selectedCircle}
                severity={selection}
              />
            </Box>

            {/* ---------------- Left Column – Row 2: 6 Cards ---------------- */}
            <Box
              sx={{
                gridColumn: "1",
                gridRow: "2",
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gridTemplateRows: "repeat(3, 1fr)",
                gap: "1vh",
                backgroundColor: "transparent",
                border: "none",
                borderRadius: 0,
                overflow: "hidden",
                maxHeight: "47vh",
              }}
            >
              <ServerStatusCard
                cardsIdxStart={20}
                cardsIdxEnd={26}
                severity={selection}
                selectedCircle={selectedCircle}
                cardSize={size}
              />
            </Box>

            {/* ---------------- Right Column (Full height) ---------------- */}
            <Box
              sx={{
                gridColumn: "2",
                gridRow: "1 / span 2",
                display: "flex",
                flexDirection: "column",
                gap: "1vh",
                backgroundColor: "transparent",
                border: "none",
                borderRadius: 0,
                overflow: "hidden",
              }}
            >
              {/* -------- Right 20 Cards Grid -------- */}
              <Box
                sx={{
                  flex: 1,
                  display: "grid",
                  gridTemplateColumns: `repeat(${cols}, 1fr)`,
                  gridTemplateRows: `repeat(${rows}, 1fr)`,
                  gap: "1vh",
                  backgroundColor: "transparent",
                  overflow: "hidden",
                }}
              >
                <ServerStatusCard
                  cardsIdxStart={0}
                  cardsIdxEnd={20}
                  severity={selection}
                  selectedCircle={selectedCircle}
                  cardSize={size}
                />
              </Box>
            </Box>
          </Box>
        </Box>

        {/* ========================  END OF L-SHAPED PANEL  ======================== */}
      </Box>

      {/* CSS Animation (if you need global gradient anim somewhere else) */}
      <style>
        {`
          @keyframes gradient {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
        `}
      </style>
    </Box>
  );
};

export default FaultDashboardPage;
