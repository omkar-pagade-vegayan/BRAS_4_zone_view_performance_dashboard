import React, { useEffect, useState } from "react";
import * as echarts from "echarts";
import { Box, Typography, Paper, CircularProgress } from "@mui/material";
import { styled } from "@mui/material/styles";
import indiaMap from "../../utils/india_official.json";
import {
  FAULT_DASHBOARD_MAP_ONCLICK_CIRCLE_WISE_DATA,
  MAP_DATA_API,
} from "../axiosData/apis";
import SeverityCountBox from "./SeverityCountBox";
import ToolTip from "./ToolTip";
import { type DynamicTableRow } from "../../store/types";
import CommonDialog from "../common/CommonDialog";
import CommonTable from "../common/CommonTable";
import axiosClient from "../axiosData/axiosClient";

const StyledPaper = styled(Paper)(() => ({
  position: "absolute",
  top: "2vh",
  right: "1.5vh",
  backgroundColor: "inherit",
  padding: "1vh 1.5vh",
  borderRadius: "1vh",
  maxWidth: "5vw",
  boxShadow: "0 1vh 2vh rgba(34, 39, 161, 0.15)",
  backdropFilter: "blur(5px)",
  border: "0.1vw solid #ddd",
  maxHeight: "16vh",
}));

const SeverityRow = styled(Box)(() => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: "0.6vh",
  "&:last-child": { marginBottom: 0 },
}));

const SeverityLabel = styled(Typography)(() => ({
  fontSize: "1.1vh",
  fontWeight: "bold",
  color: "#ffff",
}));

const LoadingContainer = styled(Box)(() => ({
  width: "100%",
  height: "500px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: "15px",
}));

const MapContainer = styled(Box)(() => ({
  width: "100%",
  height: "90vh",
  position: "relative",
  aspectRatio: "16 / 9",
  borderRadius: "6vh",
  overflow: "hidden",
}));

const TiltWrapper = styled(Box)(() => ({
  width: "100%",
  height: "100%",
  transform: "rotateX(30deg)",
  transformOrigin: "center",
}));

// ---------------- Circle/State mapping ----------------

const circleToStatesMap: Record<string, string[]> = {
  AP: ["Andhra Pradesh", "Telangana"],
  BHJH: ["Bihar", "Jharkhand"],
  GUJ: ["Gujarat", "Dadra and Nagar Haveli and Daman and Diu"],
//   HAR: ["Haryana"],
  HPHP: ["Himachal Pradesh","Punjab","Haryana"],
  JK: ["Jammu and Kashmir", "Ladakh"],
  KK: ["Karnataka"],
  KL: ["Kerala"],
  MH: ["Maharashtra", "Goa"],
  MPCG: ["Madhya Pradesh", "Chhattisgarh"],
  NCR: ["Delhi"],
  NESA: [
    "Assam",
    "Arunachal Pradesh",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Tripura",
  ],
  ORR: ["Orissa"],
//   PB: ["Punjab"],
  RAJ: ["Rajasthan"],
  TN: ["Tamil Nadu", "Puducherry"],
  UPE: ["Uttar Pradesh"],
  UPW: ["Uttaranchal"],
  WB: ["West Bengal", "Sikkim"],
  MUM: ["Maharashtra"],
  ILD: ["Delhi"],
  MAS: ["Tamil Nadu"],
  AN: ["Andaman and Nicobar"],
};

const stateToCircleMap: Record<string, string> = {};
Object.entries(circleToStatesMap).forEach(([circle, states]) => {
  states.forEach((state) => {
    if (state === "Uttar Pradesh") return;

    if (state === "Maharashtra" && (circle === "MH" || circle === "MUM")) {
      stateToCircleMap[state] = "MH";
      return;
    }
    if (state === "Tamil Nadu" && (circle === "TN" || circle === "MAS")) {
      stateToCircleMap[state] = "TN";
      return;
    }
    if (state === "Delhi" && (circle === "NCR" || circle === "ILD")) {
      stateToCircleMap[state] = "NCR";
      return;
    }

    stateToCircleMap[state] = circle;
  });
});

// ---------------- Severity helpers ----------------

const getStateColor = (flag: string, totalCnt: number): string => {
  if (totalCnt === 0) return "#67E678";

  if (flag.includes("P1_Low")) return "#f74346";
  if (flag.includes("P1_Medium")) return "#db0021";
  if (flag.includes("P1_High")) return "#b0051f";

  switch (flag) {
    case "P0":
      return "#67E678";
    case "P2":
      return "#ff9800";
    default:
      return "#67E678";  //9e9e9e
  }
};

const getSeverityName = (flag: string): string => {
  switch (flag) {
    case "P0":
      return "No Faults";
    default:
      return flag;
  }
};

const vh = (value: number) => window.innerHeight * (value / 100);

const IndiaMapChart: React.FC = () => {
  const [mapData, setMapData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [circleDataMap, setCircleDataMap] = useState<Record<string, any>>({});
  const [tableData, setTableData] = useState<DynamicTableRow[]>([]);
  const [open, setOpen] = useState(false);
  const [dialogTitle, setDialogTitle] = useState("");

  useEffect(() => {
    let isMounted = true;

    const circlesToProcess = [
      "WB",
      "NESA",
      "UPW",
      "UPE",
      "BHJH",
      "RAJ",
      "ORR",
      "MPCG",
      "NCR",
      "GUJ",
      "HPHP",
      "TN", 
      "AP",
      "KK",
      "MH",
      "JK",
      "KL",
    //   "PB",
    //   "MUM",
    //   "HAR",
    //   "ILD",
    //   "MAS",
    ];

    setLoading(true);

    const processCircleData = (circleCode: string, circleData: any) => {
      const summary = circleData.summary || {};
      const flag: string = summary.flag || "P0";
      const totalCount: number = summary.total_count ?? 0;

      const routerStatsArray: any[] = circleData.routerStats ?? [];
      const routerIssuesCount = routerStatsArray.reduce(
        (sum, metric) => sum + (metric?.count || 0),
        0
      );

      const brasMetrics: any[] = circleData.brasMetrics ?? [];
      const subscriberMetrics: any[] = circleData.subscriberMetrics ?? [];

      const brasTotal = brasMetrics.reduce((sum, m) => sum + (m?.count || 0), 0);

      const allStats = {
        routerStats: routerStatsArray,
        brasMetrics,
        subscriberMetrics,
        routerIssues: routerIssuesCount,
        brasTotal,
        totalCount,
      };

      return {
        circle: circleCode,
        flag,
        stats: allStats,
        totalCount,
        color: getStateColor(flag, totalCount),
      };
    };

    Promise.all(
      circlesToProcess.map(async (circle) => {
        try {
          const response = await axiosClient.get(`${MAP_DATA_API}/${circle}`);
          if (!isMounted) return null;
          return processCircleData(circle, response.data);
        } catch (error) {
          console.error(`Error fetching data for circle ${circle}`, error);
          return null;
        }
      })
    ).then((results) => {
      if (!isMounted) return;

      const newCircleDataMap: Record<string, any> = {};
      results.forEach((res) => {
        if (res) newCircleDataMap[res.circle] = res;
      });

      setCircleDataMap(newCircleDataMap);
      setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  // ---------------- Build map data from circleDataMap ----------------
  useEffect(() => {
    if (Object.keys(circleDataMap).length === 0) return;

    const allStates = [
      "Andhra Pradesh",
      "Telangana",
      "Arunachal Pradesh",
      "Assam",
      "Bihar",
      "Jharkhand",
      "Chhattisgarh",
      "Goa",
      "Gujarat",
      "Haryana",
      "Himachal Pradesh",
      "Jammu and Kashmir",
      "Karnataka",
      "Kerala",
      "Madhya Pradesh",
      "Maharashtra",
      "Manipur",
      "Meghalaya",
      "Mizoram",
      "Nagaland",
      "Orissa",
      "Punjab",
      "Rajasthan",
      "Sikkim",
      "Tamil Nadu",
      "Tripura",
      "Uttar Pradesh",
      "Uttaranchal",
      "West Bengal",
      "Delhi",
      "Ladakh",
      "Puducherry",
      "Andaman and Nicobar",
      "Chandigarh",
      "Dadra and Nagar Haveli and Daman and Diu",
      "Lakshadweep",
    ];

    const newMapData = allStates.map((stateName) => {
      let circleData: any = null;
      let assignedCircle = "";

      if (stateName === "Uttar Pradesh") {
        circleData = circleDataMap["UPE"] || circleDataMap["UPW"];
        assignedCircle = circleDataMap["UPE"] ? "UPE" : "UPW";
      } else if (stateName === "Maharashtra") {
        circleData = circleDataMap["MH"];
        assignedCircle = "MH";
      } else if (stateName === "Tamil Nadu") {
        circleData = circleDataMap["TN"];
        assignedCircle = "TN";
      } else if (stateName === "Delhi") {
        circleData = circleDataMap["NCR"];
        assignedCircle = "NCR";
      } else {
        const circle = stateToCircleMap[stateName];
        if (circle) {
          circleData = circleDataMap[circle];
          assignedCircle = circle;
        }
      }

      const defaultData = {
        flag: "P0",
        totalCount: 0,
        color: "#e0e0e0",
        stats: {},
      };

      const finalData = circleData || defaultData;

      let shouldShowLabel = false;

      const statesInCircle = circleToStatesMap[assignedCircle] || [];
      if (statesInCircle.length === 1) {
        shouldShowLabel = true;
      } else {
        const primaryStateForCircle: Record<string, string> = {
          BHJH: "Bihar",
          AP: "Andhra Pradesh",
          JK: "Jammu and Kashmir",
          MPCG: "Madhya Pradesh",
          NESA: "Assam",
          WB: "West Bengal",
          TN: "Tamil Nadu",
          MH: "Maharashtra",
          GUJ: "Gujarat",
          HPHP: "Himachal Pradesh",
        };
        shouldShowLabel = primaryStateForCircle[assignedCircle] === stateName;
      }

      // ✅ IMPORTANT: per-state label color set here
      const isP1 = String(finalData.flag || "").startsWith("P1");

      return {
        name: stateName,
        value: finalData.totalCount,
        circle: assignedCircle,
        flag: finalData.flag,
        stats: finalData.stats,
        itemStyle: { areaColor: finalData.color },
        circleLabel: shouldShowLabel ? assignedCircle : "",
        showLabel: shouldShowLabel,

        // ✅ this will work (per data item label)
        label: {
            fontSize: vh(1.2),
            fintWeight: "normal",
          color: isP1 ? "#ffffff" : "#000000",
        },
      };
    });

    setMapData(newMapData);
  }, [circleDataMap]);

  // ---------------- ECharts init & click handler ----------------
  useEffect(() => {
    if (loading || mapData.length === 0) return;

    const chartDom = document.getElementById("indiaMap") as HTMLElement;
    if (!chartDom) return;

    const chart = echarts.init(chartDom, undefined, {
      renderer: "canvas",
      devicePixelRatio: window.devicePixelRatio,
    });

    const tooltip = new ToolTip(chartDom);

    echarts.registerMap("india", indiaMap as any);

    const option = {
      title: {
        text: "",
        left: "center",
        top: "1vh",
        textStyle: {
          fontSize: "",
          fontWeight: "bold",
          color: "#ffffffff",
        },
      },
      tooltip: tooltip.getTooltipConfig(),
      series: [
        {
          name: "",
          type: "map",
          map: "india",
          roam: false,
          scaleLimit: { min: 0.5, max: 2 },
          zoom: 1.20,
          center: [82.5629, 22.6937],

          emphasis: {
            label: {
              color: "#ffffff",
              fontSize: vh(2.2),
              fontWeight: "bold",
            },
            itemStyle: {
              areaColor: null,
              borderColor: "#333",
              borderWidth: "1vh",
              shadowColor: "rgba(0, 0, 0, 0.6)",
              shadowBlur: "0.1vh",
              shadowOffsetX: "2vh",
              shadowOffsetY: "2vh",
            },
          },

          select: {
            itemStyle: { areaColor: "#DA1F05" },
          },

          data: mapData,

          itemStyle: {
            borderColor: "#a9a4a4ff",
            borderWidth: "0.5vh",
            shadowColor: "rgba(0, 0, 0, 0.2)",
          },

          // ✅ no color here; each state has its own label.color
          label: {
            show: true,
            fontSize: vh(1.4),
            fontWeight: "bold",
            formatter: function (params: any) {
              return params?.data?.showLabel ? params.data.circleLabel : "";
            },
          },
        },
      ],
    };

    chart.setOption(option);

    chart.on("click", function (params: any) {
      if (params?.data?.circle) {
        const circle = params.data.circle;

        axiosClient
          .get(`${FAULT_DASHBOARD_MAP_ONCLICK_CIRCLE_WISE_DATA}${circle}`)
          .then((response) => {
            if (response.status === 200) {
              setTableData(response.data);
              setOpen(true);
              setDialogTitle(`Circle wise downlink for: ${circle}`);
            }
          })
          .catch((error) => {
            console.error("Error fetching circle data:", error);
          });
      }
    });

    const handleResize = () => {
      chart.resize();
      chart.setOption({
        series: [
          {
            label: { fontSize: vh(1.4) },
            emphasis: { label: { fontSize: vh(2.2) } },
          },
        ],
      });
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      chart.dispose();
    };
  }, [mapData, loading]);

  if (loading) {
    return (
      <LoadingContainer>
        <CircularProgress size={40} />
        <Typography variant="body1" color="textSecondary">
          Loading map data...
        </Typography>
      </LoadingContainer>
    );
  }

  const getChipColor = (
    flag: string,
    count: string
  ): "#67E678" | "#f74346" | "#db0021" | "#b0051f" | "#ff9800" => {
    if (count === "NA" || parseInt(count) === 0) return "#67E678";

    if (flag.includes("P1_Low")) return "#f74346";
    if (flag.includes("P1_Medium")) return "#db0021";
    if (flag.includes("P1_High")) return "#b0051f";

    switch (flag) {
      case "P0":
        return "#67E678";
      case "P2":
        return "#ff9800";
      default:
        return "#67E678";
    }
  };

  return (
    <MapContainer>
      <TiltWrapper>
        <div id="indiaMap" style={{ width: "100%", height: "100%" }} />
      </TiltWrapper>

      <SeverityCountBox
        getSeverityName={getSeverityName}
        getChipColor={getChipColor}
        StyledPaper={StyledPaper}
        SeverityRow={SeverityRow}
        SeverityLabel={SeverityLabel}
      />

      <CommonDialog
        open={open}
        onClose={() => setOpen(false)}
        title={dialogTitle}
        maxWidth="lg"
      >
        {tableData.length > 1 ? (
          <CommonTable
            columnOrder={tableData.length > 0 ? Object.keys(tableData[0]) : []}
            dataObjects={tableData.slice(1)}
            pageSize={15}
          />
        ) : (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
              width: "100%",
            }}
          >
            <Typography
              variant="h6"
              fontWeight="bold"
              sx={{
                border: "1px solid black",
                borderRadius: "8px",
                p: 1,
              }}
            >
              No Data Available
            </Typography>
          </Box>
        )}
      </CommonDialog>
    </MapContainer>
  );
};

export default IndiaMapChart;
