import React, { useState, useEffect, useMemo } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Divider,
  Grid,
  Button,
  TableCell,
  Table,
  TableRow,
  TableHead,
  TableBody,
  TablePagination,
  CircularProgress,
  TextField,
  IconButton,
} from "@mui/material";
import MemoryIcon from "@mui/icons-material/Memory";
import NetworkCheckIcon from "@mui/icons-material/NetworkCheck";
import SpeedIcon from "@mui/icons-material/Speed";
import SettingsIcon from "@mui/icons-material/Settings";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import DnsIcon from "@mui/icons-material/Dns";
import * as XLSX from "xlsx";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import RemoveIcon from "@mui/icons-material/Remove"; // for No Change
import SwapVertIcon from "@mui/icons-material/SwapVert";
import SearchIcon from "@mui/icons-material/Search";

import { useKpiAlarmData } from "../../../components/kpidashboard/KpiData";
import type {
  SubRow,
  MainKpiRow,
  NodeSubRow,
  NodeRow,
  KpiSummaryRow,
} from "../../../components/kpidashboard/KpiData";

import { fetchKpiSummaryData } from "../../../components/kpidashboard/KpiData";

const KPI_CARDS = [
  { name: "Main KPI", icon: <MemoryIcon color="primary" /> },
  { name: "Capacity KPI", icon: <SpeedIcon color="primary" /> },
  { name: "Network Health KPI", icon: <NetworkCheckIcon color="primary" /> },
  { name: "Service KPI", icon: <SettingsIcon color="primary" /> },
  { name: "Service Improvement", icon: <TrendingUpIcon color="primary" /> },
  { name: "Latency", icon: <AccessTimeIcon color="primary" /> },
  { name: "Node Details", icon: <DnsIcon color="primary" /> },
];

const getSeverityFromAlarmCnt = (count: number): string => {
  if (count > 20) return "P1"; // High severity
  if (count > 10) return "P2"; // Medium severity
  return "P0"; // Low severity
};

const getSeverityColor = (sev?: string) => {
  switch (sev) {
    case "P0":
      return "#00B050";
    case "P1":
      return "#E74C3C";
    case "P2":
      return "#FFA500";
    default:
      return "#CCC";
  }
};

const getDbType = (date: string): string => {
  const today = new Date();
  const sel = new Date(date);

  const diffDays = Math.floor(
    (today.getTime() - sel.getTime()) / (1000 * 60 * 60 * 24)
  );

  // More than 3 days old → Historic
  if (diffDays > 3) return "Historic";

  // If this date represents a week value → Historic
  if (date.toLowerCase().includes("week")) return "Historic";

  return "Current";
};

// Safe numeric parser: handles 100, "100.00", "100%", "100.00%", " 100 % " etc.
const toNumeric = (
  value: string | number | null | undefined,
  defaultValue = 0
): number => {
  if (value === null || value === undefined) return defaultValue;

  if (typeof value === "number") {
    // already a number
    if (Number.isNaN(value)) return defaultValue;
    return value;
  }

  // string case
  const str = String(value).trim();
  const parsed = parseFloat(str); // stops at first non-numeric char

  if (Number.isNaN(parsed)) return defaultValue;
  return parsed;
};

// Parse a KPI % value that may or may not contain '%' from DB
const parsePercent = (
  value: string | number | null | undefined
): number | null => {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") {
    if (Number.isNaN(value)) return null;
    return value;
  }

  const str = String(value).trim();
  // remove % if present
  const cleaned = str.replace("%", "");
  const num = parseFloat(cleaned);
  if (Number.isNaN(num)) return null;
  return num;
};

// Format with 1 decimal normally, but for 100 → "100%" (no .0)
const formatPercent = (
  value: string | number | null | undefined
): string => {
  const numRaw = parsePercent(value);
  if (numRaw === null) return "-";

  const num = Math.min(numRaw, 100); // clamp at 100

  if (num >= 100) {
    return "100%";
  }

  return `${num.toFixed(1)}%`;
};

const DetailedKPIViewCards: React.FC<{
  selectedDate: string;
  selectedZone: string;
  dbType: string;
}> = ({ selectedDate, selectedZone, dbType }) => {
  const {
    mainTable,
    subTable,
    subDetailedTable,
    nodeTable, // 4th
    nodeSubTable, // 5th
    nodeSubDetailedTable, // 6th
    loading,
  } = useKpiAlarmData(selectedDate, selectedZone, dbType);

  const [selectedKpi, setSelectedKpi] = useState<string | null>(null); // Main KPI card selection
  const [selectedNode, setSelectedNode] = useState<string | null>(null); // Node panel selection
  const [summaryData, setSummaryData] = useState<KpiSummaryRow[]>([]);
  const [allSummaryData, setAllSummaryData] = useState<KpiSummaryRow[]>([]);
  const [showSummaryCard, setShowSummaryCard] = useState(false);
  const [filteredSummary, setFilteredSummary] = useState<KpiSummaryRow[]>([]);
  const [loadingSubKpiCard, setLoadingSubKpiCard] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [nodeSearch, setNodeSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [showSearch, setShowSearch] = useState(false);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  useEffect(() => {
    async function loadSummary() {
      const dbTypeLocal = getDbType(selectedDate);
      const res = await fetchKpiSummaryData(
        selectedDate,
        selectedZone,
        dbTypeLocal
      );

      setSummaryData(res.summaryTable);
      setAllSummaryData(res.allTable);
      setFilteredSummary(res.summaryTable);
    }

    loadSummary();
  }, [selectedDate, selectedZone]);

  useEffect(() => {
    if (!selectedKpi) return;

    setLoadingSubKpiCard(true);

    const t = setTimeout(() => {
      setLoadingSubKpiCard(false);
    }, 500); // artificial delay for smooth UI

    return () => clearTimeout(t);
  }, [selectedKpi, selectedNode]);

  useEffect(() => {
    if (!showSummaryCard) return;

    setSummaryLoading(true);

    const timer = setTimeout(() => {
      setSummaryLoading(false);
    }, 600);

    return () => clearTimeout(timer);
  }, [selectedKpi, summaryData, showSummaryCard]);

  // Card-specific views
  const [mainCardView, setMainCardView] = useState<
    "DEFAULT" | "NODE_SUB" | "SUMMARY"
  >("DEFAULT");

  const getStatusIcon = (status: string | undefined) => {
    const s = status?.toLowerCase() ?? "";

    if (s === "surge") {
      return (
        <ArrowUpwardIcon
          sx={{ color: "green", fontSize: "2.5vh", fontWeight: "bold" }}
        />
      );
    }

    if (s === "dip") {
      return (
        <ArrowDownwardIcon
          sx={{ color: "red", fontSize: "2.4vh", fontWeight: "bold" }}
        />
      );
    }

    if (s === "no change") {
      return <RemoveIcon sx={{ color: "#555", fontSize: "2.2vh" }} />;
    }

    return null;
  };

  const RowBox = ({
    label,
    value,
    sev,
    onClick,
  }: {
    label: string;
    value: string | number;
    sev?: string;
    onClick?: () => void;
  }) => {
    return (
      <Box
        onClick={onClick}
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          p: 1,
          mb: 1,
          borderRadius: "0.6vw",
          backgroundColor: "#f5f5f5",
          cursor: onClick ? "pointer" : "default",
          "&:hover": onClick ? { backgroundColor: "#e8e8e8" } : {},
        }}
      >
        <Typography sx={{ fontSize: "2.1vh", fontWeight: 600, color: "#333" }}>
          {label}
        </Typography>

        <Typography
          sx={{
            fontSize: "2.1vh",
            fontWeight: 700,
            color:
              sev === "P1"
                ? "#E74C3C"
                : sev === "P2"
                ? "#FFA500"
                : sev === "P0"
                ? "#00B050"
                : "#666",
          }}
        >
          {value}
        </Typography>
      </Box>
    );
  };

  const downloadExcel = (rows: KpiSummaryRow[]) => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, "Summary Data");
    XLSX.writeFile(wb, `${selectedKpi}_Summary.xlsx`);
  };

  const visibleCards = useMemo(() => {
    // No KPI selected → show first 6 cards
    if (!selectedKpi) return KPI_CARDS.slice(0, 6);

    // If Main KPI selected → show ONLY Main KPI
    if (selectedKpi === "Main KPI")
      return KPI_CARDS.filter((c) => c.name === "Main KPI");

    // If other KPI selected → show Main + selected KPI
    return KPI_CARDS.filter(
      (c) => c.name === "Main KPI" || c.name === selectedKpi
    );
  }, [selectedKpi]);

  //  Utility function
  const normalize = (value: string | number | null | undefined): string =>
    String(value ?? "")
      .toLowerCase()
      .trim();

  useEffect(() => {
    if (selectedNode) {
      const normalizedNode = normalize(selectedNode);
      const filteredSubKpis = nodeSubTable.filter(
        (sub) => normalize(sub.NodeName) === normalizedNode
      );
      console.log("Filtered Sub KPIs (effect):", filteredSubKpis);
    }
  }, [selectedNode, nodeSubTable]);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Filter summary based on selectedKpi + selectedNode
  useEffect(() => {
    if (!selectedKpi) return;

    const kpiNormalized = normalize(String(selectedKpi ?? ""));

    let filtered = summaryData.filter(
      (row) => normalize(String(row.MainKPI ?? "")) === kpiNormalized
    );

    // If a node is selected → apply node filter too
    if (selectedNode) {
      const nodeNormalized = normalize(String(selectedNode ?? ""));
      filtered = filtered.filter(
        (row) => normalize(String(row.NodeName ?? "")) === nodeNormalized
      );
    }

    setFilteredSummary(filtered);
  }, [selectedKpi, selectedNode, summaryData]);

  useEffect(() => {
    const topNodeData = selectedKpi
      ? nodeSubTable.filter(
          (r) => normalize(r.MainKpi) === normalize(selectedKpi)
        )
      : nodeTable;

    if (topNodeData.length > 0) {
      setSelectedNode(String(topNodeData[0].NodeName));
    }
  }, [selectedKpi, nodeTable, nodeSubTable]);

  return (
    <>
      {loading && (
        <Box
          sx={{
            position: "fixed",
            inset: 0,
            background: "rgba(255,255,255,0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2000,
          }}
        >
          <CircularProgress size={70} />
        </Box>
      )}

      <Box sx={{ display: "flex", gap: 2, p: 2, height: "92vh" }}>
        {/* LEFT SIDE GRID */}
        <Grid container spacing={2} sx={{ width: "75%", height: "100%" }}>
          {visibleCards.map((card, index) => {
            const isMainKpiCard = card.name === "Main KPI";
            const dataToShow = isMainKpiCard
              ? mainTable
              : subTable.filter(
                  (s) =>
                    s.MainKPI?.toLowerCase().trim() ===
                    card.name.toLowerCase().trim()
                );

            const mainKpiMatch = mainTable.find(
              (m) =>
                m.MainKPI?.toLowerCase().trim() ===
                card.name.toLowerCase().trim()
            );

            const mainKpiScore = mainKpiMatch
              ? formatPercent(mainKpiMatch.Performance)
              : "-";

            return (
              <Grid key={index} size={{ xs: 12, md: 4 }}>
                <Card
                  onClick={async () => {
                    // Main KPI should NOT be clickable
                    if (isMainKpiCard) return;

                    // Select KPI
                    setSelectedKpi(card.name);

                    // Sub KPI view should be DEFAULT
                    setMainCardView("DEFAULT");

                    // Fetch summary API when non-main KPI clicked
                    const dbTypeLocal = getDbType(selectedDate);

                    const res = await fetchKpiSummaryData(
                      selectedDate,
                      selectedZone,
                      dbTypeLocal
                    );

                    setSummaryData(res.summaryTable);
                    setAllSummaryData(res.allTable);
                    // Show Summary Card below
                    setShowSummaryCard(true);
                  }}
                  sx={{
                    height: "43vh",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-start",
                    borderRadius: "1.04vw",
                    overflowY: isMainKpiCard ? "hidden" : "scroll",
                    boxShadow: isMainKpiCard
                      ? "0 6px 25px rgba(0, 0, 0, 0.2)"
                      : "0 4px 15px rgba(0, 0, 0, 0.1)",
                    background: isMainKpiCard
                      ? "linear-gradient(135deg, #c2dffe 0%, #d7f6ff 100%)"
                      : "#fff",
                    cursor: !isMainKpiCard ? "pointer" : "default",
                    transition: "transform 0.2s ease, box-shadow 0.3s ease",
                    "&:hover": !isMainKpiCard
                      ? { transform: "scale(1.03)", backgroundColor: "#f5faff" }
                      : {},
                  }}
                >
                  <CardContent>
                    <Box display="flex" alignItems="center" gap={1}>
                      {card.icon}
                      <Typography
                        variant="h6"
                        sx={{ fontWeight: 600, fontSize: "2.1vh" }}
                      >
                        {card.name}
                      </Typography>
                      {!isMainKpiCard && (
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 600,
                            color: "black",
                            backgroundColor: "#c4e1ff",
                            width: "5vw",
                            height: "3vh",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            borderRadius: "1vh",
                            marginLeft: "2vh",
                            fontSize: "2.1vh",
                            boxShadow: " 0 3px 7px rgb(0 0 0 / 10%)",
                          }}
                        >
                          {mainKpiScore}
                        </Typography>
                      )}
                    </Box>

                    <Divider sx={{ my: 1 }} />

                    {dataToShow.length > 0 ? (
                      dataToShow.map((item, i) => {
                        // unified % handling
                        const rawPerf = isMainKpiCard
                          ? (item as MainKpiRow).Performance
                          : (item as SubRow).SubKpiPerformance;

                        const numericPerf = parsePercent(rawPerf) ?? 0; // for bar width
                        const displayPerf = formatPercent(rawPerf); // for display

                        const color = getSeverityColor(
                          isMainKpiCard
                            ? (item as MainKpiRow).Severity
                            : (item as SubRow).Severity
                        );

                        const label = isMainKpiCard
                          ? (item as MainKpiRow).MainKPI
                          : (item as SubRow).KpiName;

                        return (
                          <Box
                            key={i}
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              mb: 1.2,
                              p: 0.8,
                              borderRadius: "1vh",
                              backgroundColor: "#f8f9fa",
                            }}
                          >
                            <Typography
                              variant="body2"
                              sx={{
                                fontWeight: 600,
                                width: "45%",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {label}
                            </Typography>

                            <Box
                              sx={{
                                flexGrow: 1,
                                mx: 1,
                                backgroundColor: "#e9ecef",
                                borderRadius: "1vh",
                                height: "2.5vh",
                                overflow: "hidden",
                              }}
                            >
                              <Box
                                sx={{
                                  width: `${Math.min(numericPerf, 100)}%`,
                                  height: "100%",
                                  backgroundColor: color,
                                  borderRadius: "1vh",
                                  transition: "width 0.6s ease-in-out",
                                }}
                              />
                            </Box>

                            <Typography
                              variant="body2"
                              sx={{
                                fontWeight: 600,
                                color: "#555",
                                minWidth: "2.083vw",
                                textAlign: "right",
                              }}
                            >
                              {displayPerf}
                            </Typography>
                          </Box>
                        );
                      })
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        No sub KPI data
                      </Typography>
                    )}
                  </CardContent>

                  {isMainKpiCard && selectedKpi && (
                    <Box
                      sx={{
                        position: "sticky",
                        bottom: 0,
                        p: 1.2,
                        display: "flex",
                        justifyContent: "center",
                        zIndex: 10,
                        marginTop: "8vh",
                      }}
                    >
                      <Button
                        variant="contained"
                        onClick={() => {
                          setSelectedKpi(null);
                          setSelectedNode(null);
                          setMainCardView("DEFAULT");
                          setShowSummaryCard(false);
                        }}
                        sx={{
                          textTransform: "none",
                          borderRadius: "8px",
                          backgroundColor: "white",
                          color: "black",
                          fontWeight: 600,
                          fontSize: "1.7vh",
                        }}
                      >
                        ⬅ Back to All KPIs
                      </Button>
                    </Box>
                  )}
                </Card>
              </Grid>
            );
          })}
          {/* --- NEW CARD: Sub KPI Alarm Count --- */}
          {selectedKpi && (
            <Grid size={{ xs: 12, md: 4 }}>
              <Card
                sx={{
                  height: "43vh",
                  borderRadius: "1.04vw",
                  boxShadow: 3,
                  overflowY: "scroll",
                }}
              >
                <CardContent>
                  {/* HEADER */}
                  <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                  >
                    <Box display="flex" alignItems="center" gap={1}>
                      <TrendingUpIcon color="primary" />
                      <Typography
                        variant="h6"
                        fontWeight={600}
                        fontSize={"2.1vh"}
                      >
                        {selectedKpi
                          ? selectedKpi + " - Sub KPI Alarm Count"
                          : "Sub KPI Alarm Count"}
                      </Typography>
                    </Box>
                  </Box>

                  <Divider sx={{ my: 1 }} />

                  {/*  LOADING SPINNER */}
                  {loadingSubKpiCard && (
                    <Box
                      sx={{
                        height: "25vh",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <CircularProgress />
                    </Box>
                  )}

                  {/*  SHOW DATA ONLY WHEN NOT LOADING */}
                  {!loadingSubKpiCard && (
                    <>
                      {/* Show data based only on selectedKpi */}
                      {mainCardView === "DEFAULT" &&
                        selectedKpi &&
                        subDetailedTable
                          .filter(
                            (s) =>
                              s.MainKPI.toLowerCase() ===
                              selectedKpi.toLowerCase()
                          )
                          .map((row, i) => {
                            const severity =
                              row.Severity ??
                              getSeverityFromAlarmCnt(row.AlarmCnt);

                            return (
                              <RowBox
                                key={i}
                                label={row.KpiName ?? ""}
                                value={row.AlarmCnt} // count, not %
                                sev={severity}
                              />
                            );
                          })}

                      {/* Node-specific Sub KPI details */}
                      {mainCardView === "NODE_SUB" &&
                        selectedNode &&
                        selectedKpi &&
                        nodeSubDetailedTable
                          .filter(
                            (r) =>
                              r.NodeName.toLowerCase() ===
                                selectedNode.toLowerCase() &&
                              r.MainKpi.toLowerCase() ===
                                selectedKpi.toLowerCase()
                          )
                          .map((row, i) => (
                            <RowBox
                              key={i}
                              label={row.KpiName}
                              value={formatPercent(row.NodeSubKpiPerformance)}
                              sev={row.Severity}
                            />
                          ))}
                    </>
                  )}
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* --- NEW CARD: Summary --- */}
          {showSummaryCard && (
            <Grid size={{ xs: 12 }}>
              <Card sx={{ mt: 2, p: 2, borderRadius: 3, boxShadow: 3 }}>
                {/* ----- SHOW LOADING STATE ----- */}
                {summaryLoading ? (
                  <Box
                    sx={{
                      height: "30vh",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <CircularProgress size={40} />
                  </Box>
                ) : (
                  <>
                    {/* ---------- HEADER ROW ---------- */}
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        position: "relative",
                        mb: 2,
                      }}
                    >
                      <Typography
                        variant="h6"
                        sx={{ fontWeight: 600, fontSize: "2.1vh" }}
                      >
                        Detailed Information - {selectedKpi}
                      </Typography>

                      <Button
                        sx={{ position: "absolute", right: 0 }}
                        variant="contained"
                        color="primary"
                        onClick={() => downloadExcel(allSummaryData)}
                      >
                        Download All
                      </Button>
                    </Box>

                    {/* ---------- TABLE CONTAINER WITH SCROLL ---------- */}
                    <Box sx={{ maxHeight: "25vh", overflowY: "auto" }}>
                      <Table stickyHeader size="small">
                        <TableHead>
                          <TableRow
                            sx={{
                              "& th": {
                                backgroundColor: "#d3ecff",
                                fontWeight: "bold",
                              },
                            }}
                          >
                            <TableCell>MainKPI</TableCell>
                            <TableCell>SubKPI</TableCell>
                            <TableCell>NodeName</TableCell>
                            <TableCell>InterfaceName</TableCell>
                            <TableCell>AlarmValue</TableCell>
                            <TableCell>Time</TableCell>
                          </TableRow>
                        </TableHead>

                        <TableBody>
                          {filteredSummary
                            .slice(
                              page * rowsPerPage,
                              page * rowsPerPage + rowsPerPage
                            )
                            .map((row, i) => (
                              <TableRow key={i}>
                                <TableCell>{row.MainKPI}</TableCell>
                                <TableCell>{row.SubKPI}</TableCell>
                                <TableCell>{row.NodeName}</TableCell>
                                <TableCell>{row.InterfaceName}</TableCell>
                                <TableCell>{row.AlarmValue}</TableCell>
                                <TableCell>{row.Time}</TableCell>
                              </TableRow>
                            ))}
                        </TableBody>
                      </Table>
                    </Box>

                    {/* ---------- PAGINATION ---------- */}
                    <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                      <TablePagination
                        component="div"
                        count={
                          summaryData.filter(
                            (row) =>
                              String(row.MainKPI).toLowerCase().trim() ===
                              String(selectedKpi).toLowerCase().trim()
                          ).length
                        }
                        page={page}
                        onPageChange={(_e, newPage) => setPage(newPage)}
                        rowsPerPage={rowsPerPage}
                        onRowsPerPageChange={(e) => {
                          setRowsPerPage(parseInt(e.target.value, 10));
                          setPage(0);
                        }}
                        rowsPerPageOptions={[5, 10, 20, 50]}
                      />
                    </Box>
                  </>
                )}
              </Card>
            </Grid>
          )}
        </Grid>

        {/* RIGHT SIDE - NODE DETAILS */}
        <Box sx={{ width: "25%", height: "100%" }}>
          <Card
            sx={{
              height: "100%",
              borderRadius: 3,
              boxShadow: 3,
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* ---- TOP HALF: NODE DETAILS ---- */}
            <CardContent
              sx={{
                flex: "1 1 50%",
                overflowY: "auto",
                borderBottom: "1px solid #ddd",
              }}
            >
              {/* HEADER + SEARCH + SORTING */}
              <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
                mb={1}
              >
                {/* Left Title */}
                <Box display="flex" alignItems="center" gap={1}>
                  {KPI_CARDS[6].icon}
                  <Typography
                    variant="h6"
                    sx={{ fontWeight: 600, fontSize: "2.1vh" }}
                  >
                    Node Details
                  </Typography>
                </Box>

                {/* Right: Search + Sorting */}
                <Box display="flex" alignItems="center" gap={1}>
                  {!showSearch ? (
                    <IconButton
                      onClick={() => setShowSearch(true)}
                      sx={{ padding: "4px" }}
                    >
                      <SearchIcon sx={{ fontSize: "3vh" }} />
                    </IconButton>
                  ) : (
                    <TextField
                      size="small"
                      autoFocus
                      placeholder="Search Node Name..."
                      value={nodeSearch}
                      onChange={(e) => setNodeSearch(e.target.value)}
                      sx={{
                        width: "12vw",
                        backgroundColor: "#fff",
                        borderRadius: "1vh",
                        border: "0.2vh solid grey",
                      }}
                      InputProps={{
                        endAdornment: (
                          <IconButton
                            onClick={() => {
                              setNodeSearch("");
                              setShowSearch(false);
                            }}
                            sx={{ padding: "4px" }}
                          >
                            ✕
                          </IconButton>
                        ),
                      }}
                    />
                  )}

                  {/* SORT Buttons */}
                  <IconButton
                    onClick={() =>
                      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                    }
                  >
                    <SwapVertIcon
                      sx={{
                        fontSize: "3vh",
                        transform:
                          sortOrder === "asc"
                            ? "rotate(0deg)"
                            : "rotate(180deg)",
                        transition: "0.2s",
                      }}
                    />
                  </IconButton>
                </Box>
              </Box>

              <Divider sx={{ mb: 1 }} />

              {(() => {
                let topNodeData: (NodeRow | NodeSubRow)[] = selectedKpi
                  ? nodeSubTable.filter(
                      (r) =>
                        normalize(String(r.MainKpi ?? "")) ===
                        normalize(String(selectedKpi ?? ""))
                    )
                  : nodeTable;

                // SEARCH FILTER
                if (nodeSearch.trim() !== "") {
                  topNodeData = topNodeData.filter((n) =>
                    String(n.NodeName ?? "")
                      .toLowerCase()
                      .includes(nodeSearch.toLowerCase())
                  );
                }

                // SORTING (numeric, safe for "99.5", "99.5%", etc.)
                topNodeData = [...topNodeData].sort((a, b) => {
                  const perfA =
                    "NodeMainKpiPerformance" in a
                      ? a.NodeMainKpiPerformance
                      : a.NodePerformance;

                  const perfB =
                    "NodeMainKpiPerformance" in b
                      ? b.NodeMainKpiPerformance
                      : b.NodePerformance;

                  const valA = toNumeric(perfA);
                  const valB = toNumeric(perfB);

                  return sortOrder === "asc" ? valA - valB : valB - valA;
                });

                return topNodeData.length > 0 ? (
                  topNodeData.map((n, i) => {
                    const nodeNameStr = String(n.NodeName ?? "");
                    const isLongName = nodeNameStr.length > 18;
                    const perfValue =
                      "NodeMainKpiPerformance" in n
                        ? n.NodeMainKpiPerformance
                        : n.NodePerformance;

                    return (
                      <Box
                        key={i}
                        onClick={() => {
                          setSelectedNode(nodeNameStr);

                          if (showSummaryCard) {
                            const byKpi = summaryData.filter(
                              (row) =>
                                normalize(String(row.MainKPI ?? "")) ===
                                normalize(String(selectedKpi ?? ""))
                            );

                            const byNode = byKpi.filter(
                              (row) =>
                                normalize(String(row.NodeName ?? "")) ===
                                normalize(nodeNameStr)
                            );

                            setFilteredSummary(
                              byNode.length > 0 ? byNode : byKpi
                            );
                          }
                        }}
                        onMouseEnter={() => setHoveredNode(nodeNameStr)}
                        onMouseLeave={() => setHoveredNode(null)}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          mb: 1.2,
                          p: 1,
                          borderRadius: "0.8vh",
                          backgroundColor:
                            selectedNode === n.NodeName ? "#e0f2fe" : "#f9fafb",
                          border:
                            selectedNode === n.NodeName
                              ? "1.5px solid #60a5fa"
                              : "1px solid #e5e7eb",
                          boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
                          cursor: "pointer",
                          transition: "all 0.25s ease",
                          "&:hover": { transform: "scale(1.02)" },
                        }}
                      >
                        {/* LEFT: NODE NAME WITH MARQUEE ON HOVER / SELECT */}
                        <Box
                          sx={{
                            flex: 1,
                            overflow: "hidden",
                            mr: 1,
                          }}
                        >
                          <Box
                            sx={{
                              display: "inline-block",
                              whiteSpace: "nowrap",
                              "@keyframes marquee": {
                                "0%": { transform: "translateX(0%)" },
                                "100%": { transform: "translateX(-100%)" },
                              },
                              animation:
                                isLongName &&
                                (hoveredNode === nodeNameStr ||
                                  selectedNode === nodeNameStr)
                                  ? "marquee 8s linear infinite"
                                  : "none",
                            }}
                          >
                            <Typography
                              variant="body2"
                              sx={{
                                fontWeight: 600,
                                fontSize: "1.8vh",
                                color: "#333",
                              }}
                            >
                              {nodeNameStr}
                            </Typography>
                          </Box>
                        </Box>

                        {/* RIGHT: ARROW + PERFORMANCE CHIP */}
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.6vw",
                          }}
                        >
                          <span style={{ fontSize: "2vh", display: "flex" }}>
                            {getStatusIcon(n.NodePerformanceStatus)}
                          </span>

                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 700,
                              fontSize: "1.8vh",
                              color: "#fff",
                              background: getSeverityColor(n.Severity),
                              px: 1.4,
                              py: 0.4,
                              borderRadius: "1vh",
                              minWidth: "3.5vw",
                              textAlign: "center",
                              boxShadow: "0 2px 5px rgba(0,0,0,0.15)",
                            }}
                          >
                            {formatPercent(perfValue)}
                          </Typography>
                        </Box>
                      </Box>
                    );
                  })
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No node data available
                  </Typography>
                );
              })()}
            </CardContent>

            {/* ---- BOTTOM HALF: NODE SUB KPI ---- */}
            <CardContent
              sx={{
                flex: "1 1 50%",
                overflowY: "auto",
                backgroundColor: "#f9fafb",
                borderTop: "0.5vh solid darkgrey",
                borderRadius: "0.5vh",
                boxShadow: "0 6px 25px rgba(0, 0, 0, 0.2)",
              }}
            >
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <TrendingUpIcon color="primary" sx={{ fontSize: "2.2vh" }} />
                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 600, fontSize: "2.2vh" }}
                >
                  {selectedNode
                    ? `${selectedNode} - Sub KPI Details`
                    : "Select a node to view details"}
                </Typography>
              </Box>
              <Divider sx={{ mb: 1 }} />

              {selectedNode ? (
                <>
                  {selectedKpi
                    ? // NODE_SUB view: Table 6
                      nodeSubDetailedTable
                        .filter(
                          (r) =>
                            normalize(r.NodeName) === normalize(selectedNode) &&
                            normalize(r.MainKpi) === normalize(selectedKpi)
                        )
                        .map((row, idx) => (
                          <RowBox
                            key={idx}
                            label={row.KpiName}
                            value={formatPercent(row.NodeSubKpiPerformance)}
                            sev={row.Severity}
                          />
                        ))
                    : // NODE_MAIN view: Table 5
                      nodeSubTable
                        .filter(
                          (r) =>
                            normalize(r.NodeName) === normalize(selectedNode)
                        )
                        .map((row, idx) => (
                          <RowBox
                            key={idx}
                            label={row.MainKpi}
                            value={formatPercent(row.NodeMainKpiPerformance)}
                            sev={row.Severity}
                            onClick={() => {
                              setSelectedKpi(row.MainKpi);
                            }}
                          />
                        ))}
                </>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  Select a node to view its KPI performance
                </Typography>
              )}
            </CardContent>
          </Card>
        </Box>
      </Box>
    </>
  );
};

export default DetailedKPIViewCards;
