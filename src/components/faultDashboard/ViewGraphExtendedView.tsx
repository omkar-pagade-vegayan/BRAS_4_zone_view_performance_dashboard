
import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, Grid, Typography } from "@mui/material";

import VendorSimple from "./VendorSimple";
import CircleSimple from "./CircleSimple";
import NodeNameSimpleMulti from "./NodeNameSimpleMulti.tsx";
import type { DynamicTableRow } from "../../store/types.ts";
import axiosClient from "../axiosData/axiosClient.ts";
import { EXTENDED_VIEW_DATA_API } from "../axiosData/apis.ts";
import CommonTableViewGraph from "../common/CommomTableViewGraph.tsx";
import TimeFilterSimple from "./TimeFilterSimple.tsx";


/* ---------------- helpers ---------------- */
const norm = (v: string | null | undefined) => (v ?? "").trim();
const trim = (v: any) => String(v ?? "").trim();

const formatNodeForBackend = (nodeVal: string[] | string | null | undefined) => {
  if (Array.isArray(nodeVal) && nodeVal.length > 0) {
    const arr = nodeVal.map((n) => trim(n).split(":")[0].trim());
    if (arr.includes("ALL")) return "ALL";
    return arr.map((n) => `"${n}"`).join(",");
  }
  if (typeof nodeVal === "string" && nodeVal.length > 0) {
    const n = trim(nodeVal).split(":")[0].trim();
    if (n.toUpperCase() === "ALL") return "ALL";
    return `"${n}"`;
  }
  return "ALL";
};

const normFlagToJsp = (flag: string) => {
  const f = trim(flag).toUpperCase();
  if (f === "SUBSCRIBER") return "Subscriber";
  if (f === "UPLINK") return "UPLINK";
  if (f === "DOWNLINK") return "DOWNLINK";
  return flag;
};

// Dip/Surge arrow as string (MRT shows it)
const formatDiffWithArrow = (value: any) => {
  if (value === null || value === undefined) return "";
  const v = String(value);

  const match = v.match(/[-\s]?\(([\d.\-]+% )?(Dip|Surge)\)/i);
  if (!match) return v;

  const status = match[2];
  const isDip = status.toLowerCase() === "dip";
  return `${isDip ? "⬇" : "⬆"} ${v}`;
};

const readPersistedNodes = (raw: string) => {
  const v = norm(raw);
  if (!v || v.toUpperCase() === "ALL") return [];
  return v.split(",").map((x) => x.trim()).filter(Boolean);
};

/** ✅ headerRow is array => return VALUES not KEYS */
const extractHeaders = (tableArr: any[] | undefined): string[] => {
  const headerRow = tableArr?.[1];

  // main case: headerRow is Array
  if (Array.isArray(headerRow)) {
    return headerRow.map((h: any) => String(h ?? "").trim());
  }

  // fallback: if headerRow is object (rare), take values
  if (headerRow && typeof headerRow === "object") {
    return Object.values(headerRow).map((h: any) => String(h ?? "").trim());
  }

  return [];
};

const buildRows = (tableArr: any[] | undefined, headers: string[]): DynamicTableRow[] => {
  if (!Array.isArray(tableArr) || tableArr.length < 2 || headers.length === 0) return [];

  const rawRows = tableArr.slice(1);

  return rawRows.map((row: any[]) => {
    const obj: DynamicTableRow = {};
    headers.forEach((h, idx) => {
      let val = row?.[idx];

      // remove ".0" like JSP
      if (typeof val === "string" && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\.0$/.test(val)) {
        val = val.replace(".0", "");
      }
      if (typeof val === "string") val = val.replace(/\.0$/, "");

      // arrow for diff cols
      if (h === "Difference Last Day" || h === "Difference Last Week" || h === "DayDiff" || h === "WeekDiff") {
        obj[h] = formatDiffWithArrow(val);
      } else {
        obj[h] = val ?? "";
      }
    });
    return obj;
  });
};

/* ---------------- component ---------------- */
const ViewGraphExtendedView: React.FC = () => {
  const [selectedVendor, setSelectedVendor] = useState("Juniper");
  const [selectedCircle, setSelectedCircle] = useState(() => norm(localStorage.getItem("extendedViewCircle")) || "ALL");
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedFlag, setSelectedFlag] = useState("");
  const [selectedNodes, setSelectedNodes] = useState<string[]>([]);

  const [heading1, setHeading1] = useState("");
  const [heading2, setHeading2] = useState("");

  const [columnOrder1, setColumnOrder1] = useState<string[]>([]);
  const [columnOrder2, setColumnOrder2] = useState<string[]>([]);
  const [tableData1, setTableData1] = useState<DynamicTableRow[]>([]);
  const [tableData2, setTableData2] = useState<DynamicTableRow[]>([]);

  useEffect(() => {
    const c = norm(localStorage.getItem("extendedViewCircle")) || "ALL";
    const v = norm(localStorage.getItem("extendedViewVendor")) || "ALL";
    const n = norm(localStorage.getItem("extendedViewNode")) || "ALL";
    const f = norm(localStorage.getItem("extendedViewFlag")) || "uplink";

    setSelectedCircle(c);
    setSelectedVendor(v);
    setSelectedNodes(readPersistedNodes(n));
    setSelectedFlag(f);
  }, []);

  const applyHeadings = (jspFlag: string) => {
    if (jspFlag === "Subscriber") {
      document.title = "Subscriber Trend - Broadband & FWA";
      setHeading1("Broadband Subscriber Count");
      setHeading2("FWA Subscriber Count");
      return;
    }
    if (jspFlag === "UPLINK") {
      document.title = "Traffic Trend - Uplink";
      setHeading1("Traffic Trend - Uplink In");
      setHeading2("Traffic Trend - Uplink Out");
      return;
    }
    if (jspFlag === "DOWNLINK") {
      document.title = "Traffic Trend - Downlink";
      setHeading1("Traffic Trend - Downlink In");
      setHeading2("Traffic Trend - Downlink Out");
      return;
    }
    document.title = "Extended View";
    setHeading1("Table 1");
    setHeading2("Table 2");
  };

  const handleViewCLick = async () => {
    try {
      const jspFlag = normFlagToJsp(selectedFlag);
      const nodeName = formatNodeForBackend(selectedNodes);
      applyHeadings(jspFlag);

      const res = await axiosClient.get(EXTENDED_VIEW_DATA_API, {
        params: {
          vendorName: selectedVendor,
          circleName: selectedCircle,
          nodeName,
          timeFilter: selectedTime,
          flag: jspFlag,
        },
      });

      const data = res.data;
      const tableArr1 = data?.[0];
      const tableArr2 = data?.[1];
      console.log("tableArr1:", tableArr1);
      console.log("tableArr2:", tableArr2);

      const headers1 = extractHeaders(tableArr1);
      const headers2 = extractHeaders(tableArr2);

      setColumnOrder1(headers1);
      setColumnOrder2(headers2);
  
      
      

      // ✅ rows mapped with header values as keys
      setTableData1(buildRows(tableArr1, headers1));
      setTableData2(buildRows(tableArr2, headers2));

      console.log("headers1:", headers1);
      console.log("headers2:", headers2);
    } catch (e) {
      console.error("View failed:", e);
      setColumnOrder1([]);
      setColumnOrder2([]);
      setTableData1([]);
      setTableData2([]);
    }
  };

  const debugNodeText = useMemo(() => (selectedNodes.length ? selectedNodes.join(",") : "ALL"), [selectedNodes]);

  return (
    <Box sx={{ backgroundColor: "#fff", minHeight: "100vh", p: "0.5vh 1vh", width: "100vw", overflow: "hidden" }}>
      <Grid
        container
        sx={{
          height: "4.5vh",
          backgroundColor: "#db9c16",
          borderRadius: "0.5vh",
          alignItems: "center",
          justifyContent: "space-between",
          px: "1vh",
        }}
      >
        <Grid sx={{ display: "flex", mr: "1vh", alignItems: "center" }}>
          <VendorSimple selectedVendor={selectedVendor} setSelectedVendor={setSelectedVendor} />
        </Grid>

        <Grid sx={{ display: "flex", mr: "1vh", alignItems: "center" }}>
          <CircleSimple selectedCircle={selectedCircle} setSelectedCircle={setSelectedCircle} />
        </Grid>

        <Grid sx={{ display: "flex", mr: "2vh", alignItems: "center" }}>
          <NodeNameSimpleMulti selectedCircle={selectedCircle} selectedNodes={selectedNodes} setSelectedNodes={setSelectedNodes} />
        </Grid>

        <Grid sx={{ display: "flex", mr: "1vh", alignItems: "center" }}>
          <TimeFilterSimple selectedCircle={selectedCircle} selectedNodes={selectedNodes} flag={selectedFlag} selectedTime={selectedTime} setSelectedTime={setSelectedTime} />
        </Grid>

        <Grid sx={{ display: "flex", alignItems: "center", ml: "1vh", justifyContent: "flex-end" }}>
          <Button
            sx={{ height: "3vh", width: "9vw", fontSize: "1.5vh", borderRadius: "0.5vh", p: 0 }}
            variant="contained"
            color="primary"
            onClick={handleViewCLick}
          >
            View
          </Button>
        </Grid>
      </Grid>

      <Box sx={{ mt: "1vh", p: "1vh", height: "46vh", border: "0.1vw solid #040404ff", borderRadius: "0.8vh" }}>
        <CommonTableViewGraph
          columnOrder={columnOrder1}
          subTitle={`${selectedCircle} - ${heading1}`}
          dataObjects={tableData1}
          pageSize={15}
          maxHeight="39vh"
          excelFileName={`${heading1 || "Table1"}_Report`}
        />
      </Box>

      <Box sx={{ mt: "1vh", p: "1vh", height: "46vh", border: "0.1vw solid #040404ff", borderRadius: "0.8vh" }}>
        <CommonTableViewGraph
          columnOrder={columnOrder2}
          subTitle={`${selectedCircle} - ${heading2}`}
          dataObjects={tableData2}
          pageSize={15}
          maxHeight="39vh"
          excelFileName={`${heading2 || "Table2"}_Report`}
        />
      </Box>
    </Box>
  );
};

export default ViewGraphExtendedView;
