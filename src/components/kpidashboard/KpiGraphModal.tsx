import React, { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Label,
} from "recharts";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  Box,
} from "@mui/material";

export interface GraphPoint {
  timeseries: string;
  in: number;
  out?: number;
}

interface KpiGraphModalProps {
  open: boolean;
  onClose: () => void;
  graphData: GraphPoint[];
  nodeName: string;
  interfaceName: string;
  subKpi: string;
  loading?: boolean;
}

const KpiGraphModal: React.FC<KpiGraphModalProps> = ({
  open,
  onClose,
  graphData,
  nodeName,
  interfaceName,
  subKpi,
  loading = false,
}) => {
  const [viewMode, setViewMode] = useState<"graph" | "data">("graph");
  const [zoom, setZoom] = useState(1);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const normalizedSubKpi = subKpi?.trim().toLowerCase();

  const trafficKeywords = ["traffic", "traffic surge", "traffic dip"];
  const cpuKeywords = ["cpu"]; // you can add more if needed later
  const subscriberKeywords = [
    "subscriber",
    "subscriber dip",
    "subscriber terminated",
    "subscriber terminating",
  ];

  const isSubscriberType = subscriberKeywords.some(
    (word) => normalizedSubKpi === word.toLowerCase()
  );
  const isTrafficType = trafficKeywords.some(
    (word) => normalizedSubKpi === word.toLowerCase()
  );
  const isCPUType = cpuKeywords.some((word) =>
    normalizedSubKpi.includes(word.toLowerCase())
  );

  let inLabel = "";
  let outLabel = "";
  let yLabel = "";

  if (isTrafficType) {
    inLabel = "In (Gbps)";
    outLabel = "Out (Gbps)";
    yLabel = "Traffic (Gbps)";
  } else if (isCPUType) {
    inLabel = "CPU %";
    outLabel = ""; // CPU will not have Out
    yLabel = "CPU %";
  } else if (isSubscriberType) {
    inLabel = "Count";
    outLabel = "";
    yLabel = "Subscriber Count";
  } else {
    inLabel = `${subKpi} Count`;
    outLabel = "";
    yLabel = `${subKpi} Count`;
  }

  // Pagination
  const handleChangePage = (_: unknown, newPage: number) => setPage(newPage);
  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Zoom
  const handleWheelZoom = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.deltaY < 0) setZoom((z) => Math.min(z + 0.2, 3));
    else setZoom((z) => Math.max(z - 0.2, 0.8));
  };

  // Clean timestamps
  const cleanedData = graphData.map((d) => ({
    ...d,
    timeseries: d.timeseries?.replace(".0", "") ?? "",
  }));

  const zoomedData = cleanedData.slice(
    0,
    Math.max(5, Math.floor(cleanedData.length / zoom))
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      fullWidth
      PaperProps={{
        sx: { width: "90%", maxWidth: "1400px" },
      }}
    >
      <DialogTitle>
        {subKpi} Graph — {nodeName} / {interfaceName}
      </DialogTitle>
      {/* console.log("subKpi");
      console.log(subKpi); */}
      <DialogContent onWheel={handleWheelZoom}>
        {loading ? (
          <Typography>Loading graph data...</Typography>
        ) : cleanedData.length === 0 ? (
          <Typography>No data available</Typography>
        ) : viewMode === "graph" ? (
          <Box sx={{ width: "100%", height: 500 }}>
            <ResponsiveContainer width="100%" height={500}>
              <AreaChart data={zoomedData} margin={{ bottom: 50 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="timeseries"
                  tick={{ fontWeight: "bold", fontSize: 12 }}
                  interval="preserveStartEnd" //  Keeps first & last tick visible
                  tickFormatter={(_, index) => {
                    //  Show every 5th tick (adjust as needed)
                    const step = Math.ceil(cleanedData.length / 10);
                    return index % step === 0
                      ? cleanedData[index].timeseries
                      : "";
                  }}
                >
                  <Label
                    value="Time"
                    offset={-10}
                    position="insideBottom"
                    style={{ fontWeight: "bold" }}
                  />
                </XAxis>
                <YAxis
                  label={{
                    value: yLabel,
                    angle: -90,
                    position: "insideLeft",
                    fontWeight: "bold",
                  }}
                />
                <Tooltip />
                <Legend wrapperStyle={{ marginTop: "10vh", bottom: "5vh" }} />

                {isTrafficType ? (
                  <>
                    <Area
                      type="monotone"
                      dataKey="in"
                      name={inLabel}
                      stroke="#007BFF"
                      fill="rgba(0, 123, 255, 0.25)"
                      fillOpacity={0.5}
                    />
                    <Area
                      type="monotone"
                      dataKey="out"
                      name={outLabel}
                      stroke="#00C853"
                      fill="rgba(0, 200, 83, 0.25)"
                      fillOpacity={0.5}
                    />
                  </>
                ) : isSubscriberType ? (
                  <Area
                    type="monotone"
                    dataKey="in"
                    name={inLabel}
                    stroke="#f57c00"
                    fill="rgba(255, 152, 0, 0.25)"
                    fillOpacity={0.5}
                  />
                ) : isCPUType ? (
                  <Area
                    type="monotone"
                    dataKey="in"
                    name={inLabel}
                    stroke="#f57c00"
                    fill="rgba(255, 152, 0, 0.25)"
                    fillOpacity={0.5}
                  />
                ) : (
                  <Area
                    type="monotone"
                    dataKey="in"
                    name={inLabel}
                    stroke="#f57c00"
                    fill="rgba(255, 152, 0, 0.25)"
                    fillOpacity={0.5}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </Box>
        ) : (
          <>
            <TableContainer component={Paper}>
              <Table size="small">
                <TableHead
                  sx={{
                    backgroundColor: "rgb(82,180,171)",
                    "& .MuiTableCell-root": { color: "white" },
                  }}
                >
                  <TableRow>
                    <TableCell>
                      <strong>Time</strong>
                    </TableCell>
                    <TableCell>
                      <strong>{inLabel}</strong>
                    </TableCell>
                    {isTrafficType && (
                      <TableCell>
                        <strong>{outLabel}</strong>
                      </TableCell>
                    )}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {cleanedData
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((row, index) => (
                      <TableRow key={index}>
                        <TableCell>{row.timeseries}</TableCell>
                        <TableCell>{row.in}</TableCell>
                        {isTrafficType && <TableCell>{row.out}</TableCell>}
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
              component="div"
              count={cleanedData.length}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[10, 20, 30, 40]}
            />
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ justifyContent: "space-between" }}>
        <Box>
          <Button
            variant={viewMode === "graph" ? "contained" : "outlined"}
            onClick={() => setViewMode("graph")}
            sx={{ mr: 1 }}
          >
            Graph
          </Button>
          <Button
            variant={viewMode === "data" ? "contained" : "outlined"}
            onClick={() => setViewMode("data")}
          >
            Data
          </Button>
        </Box>
        <Button onClick={onClose} color="error" variant="outlined">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default KpiGraphModal;
