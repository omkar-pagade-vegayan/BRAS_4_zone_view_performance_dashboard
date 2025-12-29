
import React, { useEffect, useMemo, useState } from "react";
import { Box, Typography, Autocomplete, TextField } from "@mui/material";
import axiosClient from "../axiosData/axiosClient";
import { EXTENDED_VIEW_DATES_FILTER_API } from "../axiosData/apis";

interface TimeFilterSimpleProps {
  selectedCircle: string;
  selectedNodes: string[];
  flag: string;

  selectedTime: string;
  setSelectedTime: React.Dispatch<React.SetStateAction<string>>;

  width?: string | number;
  minWidth?: string | number;
  maxWidth?: string | number;
}

const norm = (v: any) => String(v ?? "").trim();

/* ---- same flag mapping as JSP ---- */
const toJspFlag = (f: string): "Subscriber" | "UPLINK" | "DOWNLINK" => {
  const up = norm(f).toUpperCase();
  if (up === "UPLINK") return "UPLINK";
  if (up === "DOWNLINK") return "DOWNLINK";
  if (up === "SUBSCRIBER") return "Subscriber";

  const low = norm(f).toLowerCase();
  if (low === "uplink") return "UPLINK";
  if (low === "downlink") return "DOWNLINK";
  return "Subscriber";
};

/* ---- node formatting same as JSP ---- */
const formatNodeForTimeApi = (circle: string, nodes: string[]): string => {
  if (norm(circle).toUpperCase() === "ALL") return "ALL";

  const clean = (nodes || [])
    .map((n) => norm(String(n).split(":")[0]))
    .filter(Boolean);

  if (!clean.length) return "ALL";
  if (clean.some((n) => n.toUpperCase() === "ALL")) return "ALL";

  return clean.map((n) => `"${n}"`).join(",");
};

const cssSize = (v?: string | number) =>
  typeof v === "number" ? `${v}px` : v;

const TimeFilterSimple: React.FC<TimeFilterSimpleProps> = ({
  selectedCircle,
  selectedNodes,
  flag,
  selectedTime,
  setSelectedTime,
  width = "12vw",
  minWidth = "180px",
  maxWidth = "260px",
}) => {
  const [options, setOptions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const nodeParam = useMemo(
    () => formatNodeForTimeApi(selectedCircle, selectedNodes),
    [selectedCircle, selectedNodes]
  );

  const jspFlag = useMemo(() => toJspFlag(flag), [flag]);

  const fetchTimeOptions = async () => {
    try {
      setLoading(true);
      setOptions([]);

      const res = await axiosClient.get(EXTENDED_VIEW_DATES_FILTER_API, {
        params: {
          nodeName: nodeParam,
          params: jspFlag,
        },
      });

      const list = (Array.isArray(res.data) ? res.data : [])
        .map((x: any) => norm(x).replace(/\.0$/, ""))
        .filter(Boolean);

      setOptions(list);

      // JSP jaisa: first value auto-select
      if (list.length) {
        setSelectedTime((prev) => (prev && list.includes(prev) ? prev : list[0]));
      } else {
        setSelectedTime("");
      }
    } catch (e) {
      console.error("TimeFilterSimple error:", e);
      setOptions([]);
      setSelectedTime("");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimeOptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodeParam, jspFlag]);

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: "0.8vh" }}>
      <Typography sx={{ color: "white", fontSize: "2vh", whiteSpace: "nowrap" }}>
        Time
      </Typography>

      <Autocomplete
        options={options}
        value={selectedTime || undefined}
        onChange={(_, val) => setSelectedTime(val || "")}
        loading={loading}
        disableClearable
        size="small"
        sx={{
          width: cssSize(width),
          minWidth: cssSize(minWidth),
          maxWidth: cssSize(maxWidth),
          backgroundColor: "#fff",
          borderRadius: "6px",
        }}
        ListboxProps={{
          style: {
            maxHeight: "240px",    
            overflowY: "auto",      
          },
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder={loading ? "Loading..." : "Select time"}
            variant="outlined"
            sx={{
              "& .MuiOutlinedInput-root": {
                height: "3.6vh",
                fontSize: "1.5vh",
                fontWeight: 600,
              },
            }}
          />
        )}
      />
    </Box>
  );
};

export default TimeFilterSimple;
