import React, { useState } from "react";
import { Box, Typography, Chip } from "@mui/material";
import CommonDialog from "../common/CommonDialog";
import CommonTable from "../common/CommonTable";
import type { DynamicTableRow } from "../../store/types";
import { useAppSelector } from "../../utils/customHooks/reactDataHooks";
import axiosClient from "../axiosData/axiosClient";
import { FAULT_DASHBOARD_STRIP_ON_CLICK_DATA_FETCH } from "../axiosData/apis";

/* ---------- Types ---------- */

type MetricChipProps = {
  label: string;
  count: number | string;
  onClick?: () => void;
};

type GroupBoxItem = {
  label: string;
  code: string;
  count: number | string;
};

type GroupBoxProps = {
  title: string;
  items: GroupBoxItem[];
  onMetricClick: (code: string, label: string) => void;
};

interface NodesLinksUIProps {
  selectedCircle: string;
  severity: string;
}

/* ---------- Metric Chip ---------- */

const MetricChip: React.FC<MetricChipProps> = ({ label, count, onClick }) => (
  <Chip
    label={
      <Box
        onClick={onClick}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "0.8vh",
          px: "0.2vh",
          cursor: "pointer",
        }}
      >
        <Typography sx={{ fontSize: "1.6vh", fontWeight: 700,color:"#ffffff" }}>
          {label}
        </Typography>

        <Box
          sx={{
            minWidth: "4.5vh",
            textAlign: "center",
            fontSize: "1.5vh",
            fontWeight: 800,
            backgroundColor: "#fff",
            color: "#111",
            borderRadius: "0.6vh",
            px: "0.8vh",
            py: "0.2vh",
          }}
        >
          {count}
        </Box>
      </Box>
    }
    sx={{
      height: "3.6vh",
      borderRadius: "1vh",
      backgroundColor: "#004d40",
      color: "#fff",
      px: "0.6vh",
      "& .MuiChip-label": { p: 0 },
    }}
  />
);

/* ---------- Group Box ---------- */

const GroupBox: React.FC<GroupBoxProps> = ({
  title,
  items,
  onMetricClick,
}) => (
  <Box
    sx={{
      display: "flex",
      alignItems: "center",
      backgroundColor: "#008080",
      px: "1vh",
      py: "0.5vh",
      mr: "1vh",
      height: "5vh",
      border: "0.1vw solid #cac6c6ff",
      borderRadius: "1vh",
      gap: "1vh",
    }}
  >
    <Typography sx={{ fontWeight: "bold", fontSize: "1.8vh",color:"#ffffff" }}>
      {title}:
    </Typography>

    <Box sx={{ display: "flex", alignItems: "center", gap: "1vh" }}>
      {items.map((item) => (
        <MetricChip
          key={item.label}
          label={item.label}
          count={item.count}
          onClick={() => onMetricClick(item.code, item.label)}
        />
      ))}
    </Box>
  </Box>
);

/* ---------- Main Component ---------- */

const NodesLinksUI: React.FC<NodesLinksUIProps> = ({
  selectedCircle,
  severity,
}) => {
  const brasSection = useAppSelector(
    (state) => state.faultDashboard.data?.brasMetrics
  );

  const [open, setOpen] = useState(false);
  const [tableData, setTableData] = useState<DynamicTableRow[]>([]);
  const [columnOrder, setColumnOrder] = useState<string[]>([]);
  const [dialogTitle, setDialogTitle] = useState<string>("");

  if (!brasSection) return null;

  const getMetricCount = (label: string): number =>
    brasSection.find((r: any) => r.label === label)?.count ?? 0;

  /* ---------- Counts ---------- */
  const brasCount = getMetricCount("BRAS Node");
  const qfxCount = getMetricCount("QFX Node");
  const downCount = getMetricCount("Downlink");
  const upCount = getMetricCount("Uplink");
  const fwaCount = getMetricCount("FWA");
  const otherCount = getMetricCount("Others");

  /* ---------- Click Handler ---------- */

  const handleFetchOnClickTableData = async (
    code: string,
    label: string
  ) => {
    setDialogTitle(`${label} Details`);

    try {
      const response = await axiosClient.get(
        FAULT_DASHBOARD_STRIP_ON_CLICK_DATA_FETCH,
        {
          params: {
            circle: selectedCircle,
            cardName: code,
            severity,
          },
        }
      );

      if (response.status === 200 && Array.isArray(response.data)) {
        const rows: DynamicTableRow[] = response.data;
        setTableData(rows);

        if (rows.length > 0) {
          setColumnOrder(Object.keys(rows[0]));
        }

        setOpen(true);
      }
    } catch (err) {
      console.error("Strip click fetch failed:", err);
    }
  };

  return (
    <>
      <Box sx={{ display: "flex", alignItems: "center", mt: "1vh" }}>
        <GroupBox
          title="Nodes"
          onMetricClick={handleFetchOnClickTableData}
          items={[
            { label: "BRAS", code: "BRAS Node", count: brasCount },
            { label: "QFX", code: "QFX Node", count: qfxCount },
          ]}
        />

        <GroupBox
          title="Links"
          onMetricClick={handleFetchOnClickTableData}
          items={[
            { label: "Downlink", code: "Downlink", count: downCount },
            { label: "Uplink", code: "Uplink", count: upCount },
            { label: "FWA", code: "FWA", count: fwaCount },
            { label: "Others", code: "Others", count: otherCount },
          ]}
        />
      </Box>

      {/* ---------- Dialog ---------- */}
      <CommonDialog
        open={open}
        onClose={() => setOpen(false)}
        title={dialogTitle}
      >
        {tableData.length > 0 && columnOrder.length > 0 ? (
          <CommonTable
            columnOrder={columnOrder}
            dataObjects={tableData.slice(1)}
            pageSize={20}
          />
        ) : (
          <Typography>No data available</Typography>
        )}
      </CommonDialog>
    </>
  );
};

export default NodesLinksUI;
