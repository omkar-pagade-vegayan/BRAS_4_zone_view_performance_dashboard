import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Grid,
  Typography,
  Backdrop,
  CircularProgress,
} from "@mui/material";

import VendorSimple from "./VendorSimple";
import CircleSimple from "./CircleSimple";
import NodeNameSimple from "./NodeNameSImple";
import GraphTemplateViewGraphs from "./GraphTemplateViewGraphs";
import axiosClient from "../axiosData/axiosClient";
import {
  GET_INYERFACE_LISTING_API,
  VIEW_GRAPH_PLOTS_DATA_FETCH,
} from "../axiosData/apis";
import type { DynamicTableRow } from "../../store/types";
import CommonTableViewGraph from "../common/CommomTableViewGraph";
import CommonDialog from "../common/CommonDialog";

interface BrasPoint {
  in: string | number;
  out: string | number;
  timeseries: string;
}

interface MultiLineData {
  name: string;
  color?: string;
  data: { time: string | Date; value: number }[];
}

type ExtendedFlag = "uplink" | "downlink" | "subscriber";

const STORAGE_CIRCLE_KEY = "viewgraph_circle";

// ✅ HashRouter query reader: "#/viewgraph?circle=ALL&..."
const getHashQueryParams = () => {
  const h = window.location.hash || "";
  const i = h.indexOf("?");
  return new URLSearchParams(i >= 0 ? h.slice(i + 1) : "");
};

const norm = (v: string | null | undefined) => (v ?? "").trim();

const getYAxisLabel = (
  isSubscriber: boolean,
  circleName: string,
  nodeNameParam: string
): string => {
  if (isSubscriber) {
    if (circleName === "ALL") return "Subscriber Count(L)";
    if (nodeNameParam === "ALL") return "Subscriber Count(L)";
    return "Subscriber Count(K)";
  }
  if (circleName === "ALL") return "Traffic in Tbps";
  if (nodeNameParam === "ALL") return "Traffic in Tbps";
  return "Traffic in Gbps";
};

const ViewGraph = () => {
  // ✅ init from URL first (refresher-safe), then LS fallback
  const [selectedCircle, setSelectedCircle] = useState<string>(() => {
    const qp = getHashQueryParams();
    const circleFromUrl = norm(qp.get("circle"));
    const circleFromLs = norm(localStorage.getItem(STORAGE_CIRCLE_KEY));
    return circleFromUrl || circleFromLs || "ALL";
  });

  const [selectedVendor, setSelectedVendor] = useState<string>(() => {
    const qp = getHashQueryParams();
    const vFromUrl = norm(qp.get("vendor"));
    const vFromLs = norm(localStorage.getItem("extendedViewVendor"));
    return vFromUrl || vFromLs || "Juniper";
  });

  const [selectedNode, setSelectedNode] = useState<string>(() => {
    const qp = getHashQueryParams();
    const nFromUrl = norm(qp.get("node"));
    const nFromLs = norm(localStorage.getItem("extendedViewNode"));
    return nFromUrl || nFromLs || "ALL";
  });

  const [open, setOpen] = useState(false);
  const [tableData, setTableData] = useState<DynamicTableRow[]>([]);
  const [columnOrder, setColumnOrder] = useState<string[]>([]);

  const [showGraph, setShowGraph] = useState<boolean>(true);
  const [brasData, setBrasData] = useState<BrasPoint[][]>([[], [], []]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // ✅ After mount: re-read URL (in case guard/refresher redirected) and sync LS
  useEffect(() => {
    const qp = getHashQueryParams();
    const circleFromUrl = norm(qp.get("circle"));
    const circleFromLs = norm(localStorage.getItem(STORAGE_CIRCLE_KEY));
    const finalCircle = circleFromUrl || circleFromLs || "ALL";

    setSelectedCircle(finalCircle);
    localStorage.setItem(STORAGE_CIRCLE_KEY, finalCircle);

    const vendorFromUrl = norm(qp.get("vendor"));
    if (vendorFromUrl) setSelectedVendor(vendorFromUrl);

    const nodeFromUrl = norm(qp.get("node"));
    if (nodeFromUrl) setSelectedNode(nodeFromUrl);
  }, []);

  // ✅ keep circle persisted always
  useEffect(() => {
    localStorage.setItem(STORAGE_CIRCLE_KEY, selectedCircle);
  }, [selectedCircle]);

  const buildNodeParam = (): string => {
    let nodeName = selectedNode;

    if (selectedCircle === "ALL") return "NULL";

    if (typeof nodeName === "string" && nodeName.trim() !== "") {
      nodeName = nodeName.split(":")[0].trim();
    }

    if (!nodeName || nodeName.trim() === "") return "ALL";

    return nodeName;
  };

  const fetchBrasTrafficData = async () => {
    try {
      setLoading(true);
      setError(null);

      const circleName = selectedCircle || "ALL";
      const nodeNameParam = buildNodeParam();

      const response = await axiosClient.get(VIEW_GRAPH_PLOTS_DATA_FETCH, {
        params: { circleName, nodeName: nodeNameParam },
      });

      const data = response.data as BrasPoint[][];
      setBrasData([data?.[0] || [], data?.[1] || [], data?.[2] || []]);
    } catch {
      setError("Failed to load BRAS traffic data");
      setBrasData([[], [], []]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrasTrafficData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCircle, selectedNode]);

  const uplinkSeries: MultiLineData[] = useMemo(() => {
    const rows = brasData[0] || [];
    return [
      {
        name: "In",
        data: rows.map((r) => ({
          time: r.timeseries,
          value: Number(r.in) || 0,
        })),
      },
      {
        name: "Out",
        data: rows.map((r) => ({
          time: r.timeseries,
          value: Number(r.out) || 0,
        })),
      },
    ];
  }, [brasData]);

  const downlinkSeries: MultiLineData[] = useMemo(() => {
    const rows = brasData[1] || [];
    return [
      {
        name: "In",
        data: rows.map((r) => ({
          time: r.timeseries,
          value: Number(r.in) || 0,
        })),
      },
      {
        name: "Out",
        data: rows.map((r) => ({
          time: r.timeseries,
          value: Number(r.out) || 0,
        })),
      },
    ];
  }, [brasData]);

  const subscriberSeries: MultiLineData[] = useMemo(() => {
    const rows = brasData[2] || [];
    return [
      {
        name: "Broadband",
        data: rows.map((r) => ({
          time: r.timeseries,
          value: Number(r.in) || 0,
        })),
      },
      {
        name: "FWA",
        data: rows.map((r) => ({
          time: r.timeseries,
          value: Number(r.out) || 0,
        })),
      },
    ];
  }, [brasData]);

  const uplinkTableData: DynamicTableRow = useMemo(
    () =>
      (brasData[0] || []).map((r) => ({
        In: r.in,
        Out: r.out,
        Time: r.timeseries,
      })) as any,
    [brasData]
  );

  const downlinkTableData: DynamicTableRow = useMemo(
    () =>
      (brasData[1] || []).map((r) => ({
        In: r.in,
        Out: r.out,
        Time: r.timeseries,
      })) as any,
    [brasData]
  );

  const subscriberTableData: DynamicTableRow = useMemo(
    () =>
      (brasData[2] || []).map((r) => ({
        Broadband: r.in,
        FWA: r.out,
        Time: r.timeseries,
      })) as any,
    [brasData]
  );

  const nodeParamForYLabel = buildNodeParam();
  const uplinkYLabel = getYAxisLabel(false, selectedCircle, nodeParamForYLabel);
  const downlinkYLabel = getYAxisLabel(false, selectedCircle, nodeParamForYLabel);
  const subscriberYLabel = getYAxisLabel(true, selectedCircle, nodeParamForYLabel);

  // ✅ Extended view: URL params + LS fallback (refresher-safe)
  const openExtendedView = (flag: ExtendedFlag) => {
    const circle = (selectedCircle || "ALL").trim();
    const vendor = (selectedVendor || "Juniper").trim();
    const nodeRaw = (selectedNode || "ALL").trim();
    const node = circle === "ALL" ? "ALL" : nodeRaw;

    localStorage.setItem("extendedViewCircle", circle);
    localStorage.setItem("extendedViewVendor", vendor);
    localStorage.setItem("extendedViewNode", node);
    localStorage.setItem("extendedViewFlag", flag);

    const qp = new URLSearchParams();
    qp.set("circle", circle);
    qp.set("vendor", vendor);
    qp.set("node", node);
    qp.set("flag", flag);

    const base = import.meta.env.BASE_URL;
    const url = `${window.location.origin}${base}index.html#/viewgraphExtendedView?${qp.toString()}`;

    window.open(url, "_blank", "noopener,noreferrer");
  };

  const fetchInterfaceListing = async () => {
    try {
      const response = await axiosClient.get(GET_INYERFACE_LISTING_API);
      if (response.status === 200) {
        const rows = response.data;
        if (rows.length > 0) {
          const keys = Object.keys(rows[0]);
          setColumnOrder(keys);
          setOpen(true);
        }
        setTableData(rows);
      } else {
        console.error("Failed to fetch interface listing data");
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Box
      component="div"
      sx={{
        backgroundColor: "#fff",
        minHeight: "100vh",
        padding: "0.5vh 1vh",
        width: "100vw",
        maxWidth: "100vw",
        overflow: "hidden",
        position: "relative",
      }}
    >
      <Grid
        container
        sx={{
          height: "4.5vh",
          backgroundColor: "#db9c16",
          borderRadius: "0.5vh",
          alignItems: "center",
          px: "1vh",
        }}
      >
        <Grid>
          <Box
            onClick={() => setShowGraph((prev) => !prev)}
            sx={{
              width: "6vw",
              height: "3.2vh",
              borderRadius: "0.8vh",
              border: "2px solid #d89a00",
              backgroundColor: showGraph ? "#16b4e3" : "#8b9b9bff",
              position: "relative",
              cursor: "pointer",
              transition: "background-color 0.25s ease",
              boxShadow: "0 1px 3px rgba(0,0,0,0.25)",
              overflow: "hidden",
              mr: "1vh",
            }}
          >
            <Box
              sx={{
                position: "absolute",
                left: showGraph ? 0 : "4.7vw",
                width: "1vw",
                height: "2.8vh",
                borderRadius: "0.4vh",
                backgroundColor: "#ffffff",
                transition: "left 0.25s ease",
                top: "0.1vh",
              }}
            />
            <Typography
              sx={{
                position: "absolute",
                top: "50%",
                transform: "translateY(-50%)",
                left: showGraph ? "auto" : 12,
                right: showGraph ? 12 : "auto",
                fontSize: "1.5vh",
                fontWeight: 600,
                color: showGraph ? "#000000ff" : "#ffffff",
                pointerEvents: "none",
                transition: "left 0.25s ease, right 0.25s ease, color 0.25s ease",
              }}
            >
              {showGraph ? "Graph" : "Feed"}
            </Typography>
          </Box>
        </Grid>

        <Grid sx={{ display: "flex", mr: "1vh", alignItems: "center" }}>
          <VendorSimple selectedVendor={selectedVendor} setSelectedVendor={setSelectedVendor} />
        </Grid>

        <Grid sx={{ display: "flex", mr: "1vh", alignItems: "center" }}>
          <CircleSimple selectedCircle={selectedCircle} setSelectedCircle={setSelectedCircle} />
        </Grid>

        <Grid sx={{ display: "flex", mr: "1vh", alignItems: "center" }}>
          <NodeNameSimple
            selectedCircle={selectedCircle}
            selectedNode={selectedNode}
            setSelectedNode={setSelectedNode}
            width="14vw"
          />
        </Grid>

        <Grid
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
            fontWeight: 600,
            color: "#ffffff",
            pl: "4vh",
            flex: 1,
          }}
        >
          BRAS Dashboard
        </Grid>

        <Grid sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end" }}>
          <Button
            sx={{ height: "3vh", width: "9vw", fontSize: "1.5vh", borderRadius: "0.5vh", p: 0 }}
            variant="contained"
            color="primary"
            onClick={() => fetchInterfaceListing()}
          >
            Interface Listing
          </Button>
        </Grid>
      </Grid>

      {error && (
        <Typography color="error" sx={{ mt: "0.5vh", fontSize: "1.5vh" }}>
          {error}
        </Typography>
      )}

      <Grid container sx={{ mt: "0.1vh" }}>
        <Box
          sx={{
            width: "100%",
            height: "31vh",
            border: "0.1vw solid black",
            borderRadius: "1vh",
            mt: "0vh",
            p: "0.3vh",
            boxSizing: "border-box",
            backgroundColor: "#f5efefff",
          }}
        >
          {showGraph ? (
            <GraphTemplateViewGraphs
              title=""
              subTitle={`${selectedCircle} - BRAS Cumulative Traffic Trend - Uplink`}
              yLabel={uplinkYLabel}
              seriesData={uplinkSeries}
              extendedFlag="uplink"
              handleVIewGraphExtendedView={openExtendedView}
            />
          ) : (
            <CommonTableViewGraph
              columnOrder={["In", "Out", "Time"]}
              subTitle={`${selectedCircle} - BRAS Cumulative Traffic Data - Uplink`}
              dataObjects={uplinkTableData as Record<string, any>[]}
              pageSize={10}
              maxHeight="22.5vh"
            />
          )}
        </Box>

        <Box
          sx={{
            width: "100%",
            height: "31vh",
            border: "0.1vw solid black",
            borderRadius: "1vh",
            mt: "0.5vh",
            p: "0.3vh",
            boxSizing: "border-box",
            backgroundColor: "#f5efefff",
          }}
        >
          {showGraph ? (
            <GraphTemplateViewGraphs
              title=""
              subTitle={`${selectedCircle} - BRAS Cumulative Traffic Trend - Downlink`}
              yLabel={downlinkYLabel}
              seriesData={downlinkSeries}
              extendedFlag="downlink"
              handleVIewGraphExtendedView={openExtendedView}
            />
          ) : (
            <CommonTableViewGraph
              columnOrder={["In", "Out", "Time"]}
              subTitle={`${selectedCircle} - BRAS Cumulative Traffic Data - Downlink`}
              dataObjects={downlinkTableData as Record<string, any>[]}
              pageSize={10}
              maxHeight="22.5vh"
            />
          )}
        </Box>

        <Box
          sx={{
            width: "100%",
            height: "31vh",
            border: "0.1vw solid black",
            borderRadius: "1vh",
            mt: "0.5vh",
            p: "0.3vh",
            boxSizing: "border-box",
            backgroundColor: "#f5efefff",
          }}
        >
          {showGraph ? (
            <GraphTemplateViewGraphs
              title=""
              subTitle={`${selectedCircle} - Broadband & FWA`}
              yLabel={subscriberYLabel}
              seriesData={subscriberSeries}
              extendedFlag="subscriber"
              handleVIewGraphExtendedView={openExtendedView}
            />
          ) : (
            <CommonTableViewGraph
              columnOrder={["Broadband", "FWA", "Time"]}
              subTitle={`${selectedCircle} - Broadband & FWA Data`}
              dataObjects={subscriberTableData as Record<string, any>[]}
              pageSize={10}
              maxHeight="22.5vh"
            />
          )}
        </Box>
      </Grid>

      <Backdrop
        sx={{
          color: "#633e3eff",
          zIndex: (theme) => theme.zIndex.drawer + 1,
          backgroundColor: "rgba(0,0,0,0.35)",
        }}
        open={loading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>

      <CommonDialog
        open={open}
        maxWidth="lg"
        onClose={() => setOpen(false)}
        title="Interface Listing Data"
      >
        {tableData.length > 0 ? (
          <CommonTableViewGraph
            columnOrder={columnOrder}
            subTitle="Interface Listing Data"
            dataObjects={tableData}
            pageSize={10}
          />
        ) : (
          <Typography variant="body2">No data available</Typography>
        )}
      </CommonDialog>
    </Box>
  );
};

export default ViewGraph;
