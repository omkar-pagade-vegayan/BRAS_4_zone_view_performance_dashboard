import { Box, Typography } from "@mui/material";
import { useState } from "react";
import type { DynamicTableRow } from "../../store/types";
import { useAppSelector } from "../../utils/customHooks/reactDataHooks";
import axiosClient from "../axiosData/axiosClient";
import { SUBSCRIBER_COUNT_TABLE_ON_CLICK_DATA_FETCH } from "../axiosData/apis";
import CommonDialog from "../common/CommonDialog";
import CommonTable from "../common/CommonTable";

interface SubCountTableProps {
  selectedCircle: string;
  severity:string
}

const SubscriberCountTable: React.FC<SubCountTableProps> = ({ selectedCircle,severity }) => {
  const [open, setOpen] = useState(false);
  const [tableData, setTableData] = useState<DynamicTableRow[]>([]);
  const [columnOrder, setColumnOrder] = useState<string[]>([]);
  const [modelTitle,setModelTitle] = useState <string>("Subscriber")

  const { data: dashboardData } = useAppSelector((state) => state.faultDashboard);

  // Agar subscriber section nahi mila to kuch mat dikhao
  if (!dashboardData?.subscriberMetrics || dashboardData.subscriberMetrics.length === 0) {
    return null;
  }

  // BACKEND se aya array: [{ code, label, count }]
  const subscriberData = dashboardData.subscriberMetrics;

  const handleOpenCountTable = async (subscriberType:string) => {
    try {
      const response = await axiosClient.get<DynamicTableRow[]>(
        SUBSCRIBER_COUNT_TABLE_ON_CLICK_DATA_FETCH,{
          params:{
            circle: selectedCircle,
            subscriberType:subscriberType,
            severity:severity
          }
        }
      );

      if (response.status === 200 && Array.isArray(response.data)) {
        setModelTitle(subscriberType)
        const rows = response.data;

        setTableData(rows);

        // Yahi se EXACT headers + sequence lenge (DB → JDBC → JSON → Object.keys)
        if (rows.length > 0) {
          const firstRow = rows[0];
          const keys = Object.keys(firstRow); // order preserve hota hai
          setColumnOrder(keys);
        }

        setOpen(true);
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Cards ke liye display data (sirf 3 line card view)
  const displayData = subscriberData.map((metric) => ({
    name: metric.label, // "Broadband Subscriber", "FWA Subscriber", "Total Subscriber"
    count: metric.count ?? 0,
  }));

  const formatCount = (c: number) =>
    selectedCircle === "ALL"
      ? `${(c / 100000).toFixed(2)} L`
      : `${(c / 1000).toFixed(2)} K`;

  return (
    <>
      <Box
        sx={{
          height: "100%",
          // background: "linear-gradient(180deg, #ffffff 0%, #f5f5f5 100%)",
          borderRadius: "2vh",
          overflow: "hidden",
          boxShadow: "0 0.7vh 2vh rgba(0,0,0,0.22)",
          border: "0.12vh solid rgba(0,0,0,0.06)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <Box
          sx={{
            py: "0.8vh",
            px: "1.4vh",
            backgroundColor: "#66e07d",
            // background:
            //   "linear-gradient(135deg, #0f0f0f 0%, #1e1e1e 60%, #292929 100%)",
            borderBottom: "0.15vh solid rgba(255,255,255,0.14)",
            textAlign: "center",
            boxShadow: "0 0.4vh 0.8vh rgba(0,0,0,0.35)",
          }}
        >
          <Typography
            sx={{
              fontSize: "2.5vh",
              fontWeight: 800,
              color: "#000000ff",
              letterSpacing: "0.09vh",
            }}
          >
            Subscriber
          </Typography>
        </Box>

        {/* Rows */}
        <Box sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
          {displayData.reverse().map((item, idx) => (
            <Box
              key={item.name}
              sx={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                px: "1.6vh",
                position: "relative",
                backgroundColor: "#66e07d",
                // background:
                //   idx % 2 === 0
                //     ? "linear-gradient(90deg, #ffffff 0%, #f8f8f8 100%)"
                //     : "linear-gradient(90deg, #ffffff 0%, #fbfbfb 100%)",
                borderBottom:
                  idx !== displayData.length - 1
                    ? "0.1vh solid #e4e4e4"
                    : "none",
                transition: "0.25s ease",
                "&:hover": {
                  background:
                    "linear-gradient(90deg, #66e07d 0%, #f2f2f2 100%)",
                },
                "&::before": {
                  content: '""',
                  position: "absolute",
                  left: 0,
                  top: "18%",
                  height: "65%",
                  width: "0.55vh",
                  borderRadius: "0 0.9vh 0.9vh 0",
                //   background:
                //     item.name.toLowerCase().includes("total")
                //       ? "linear-gradient(180deg, #00a859, #007537)"
                //       : item.name.toLowerCase().includes("fwa")
                //       ? "linear-gradient(180deg, #ffb74d, #f57c00)"
                //       : "linear-gradient(180deg, #e91e63, #ad1646)",
                  boxShadow: "0 0 1vh rgba(0,0,0,0.25)",
                },
              }}
            >
              <Typography
                sx={{
                  fontWeight: 800,
                  fontSize: "1.8vh",
                  color: "#1a1a1a",
                  letterSpacing: "0.06vh",
                }}
              >
                {item.name}
              </Typography>

              <Box
                onClick={()=>handleOpenCountTable(item.name)}
                sx={{
                  cursor: "pointer",
                  minWidth: "7.5vh",
                  textAlign: "center",
                  fontWeight: 900,
                  fontSize: "1.8vh",
                  px: "2vh",
                  py: "0.5vh",
                  borderRadius: "0.9vh",
                  color: "#000000ff",
                  backgroundColor: "#f3fff5ff",
                  // background:
                  //   "linear-gradient(135deg, #d81b60 0%, #b3184f 60%, #8e123b 100%)",
                  boxShadow:
                    "inset 0 0.25vh 0.4vh rgba(255,255,255,0.3), 0 0.45vh 1vh rgba(0,0,0,0.3)",
                  transition: "0.22s ease",
                  "&:hover": {
                    transform: "scale(1.06)",
                     backgroundColor: "#009938ff",
                     color: "white",
                    // background:
                    //   "linear-gradient(135deg, #009938ff 0%, #c2185b 60%, #9c1347 100%)",
                  },
                }}
              >
                {formatCount(item.count)}
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Details Dialog with CommonTable (NO change in CommonTable.tsx required) */}
      <CommonDialog open={open} onClose={() => setOpen(false)} title={modelTitle}>
        {tableData.length > 0 && columnOrder.length > 0 ? (
          <CommonTable
            columnOrder={columnOrder}
            dataObjects={tableData.slice(1)}
            pageSize={20}
          />
        ) : (
          <Typography variant="body2">No data available</Typography>
        )}
      </CommonDialog>
    </>
  );
};

export default SubscriberCountTable;
