
import React, { useMemo } from "react";
import ReactECharts from "echarts-for-react";
import { Card, CardContent, Box, Typography } from "@mui/material";

export interface MultiLineData {
  name: string;
  color?: string;
  data: { time: string | Date; value: number }[];
}

export type ExtendedFlag = "uplink" | "downlink" | "subscriber";

export interface GraphTemplateBrasMultiLineProps {
  title?: string;
  subTitle?: string;
  yLabel?: string;
  seriesData: MultiLineData[];
  heightVh?: number;
  heightPx?: number;
  showArea?: boolean;

  /** ✅ which extended view should open from this chart */
  extendedFlag?: ExtendedFlag;

  /** ✅ handler will open url in parent */
  handleVIewGraphExtendedView?: (flag: ExtendedFlag) => void;
}

const GraphTemplateViewGraphs: React.FC<GraphTemplateBrasMultiLineProps> = ({
  title = "",
  subTitle = "",
  yLabel = "",
  seriesData,
  heightVh = 26.6,
  heightPx = 190,
  showArea = true,
  extendedFlag = "uplink",
  handleVIewGraphExtendedView,
}) => {
  const option = useMemo(() => {
    const hasWindow = typeof window !== "undefined";
    const vhUnit = hasWindow ? window.innerHeight / 100 : 8;
    const vwUnit = hasWindow ? window.innerWidth / 100 : 8;

    const titleFontSize = 1.3 * vhUnit;
    const subTitleFontSize = 1.6 * vhUnit;
    const axisLabelFontSize = 1.0 * vhUnit;
    const legendFontSize = 1.5 * vhUnit;

    return {
      title: {
        text: title,
        subtext: subTitle,
        left: "center",
        textStyle: { fontSize: titleFontSize, color: "#000" },
        subtextStyle: { fontSize: subTitleFontSize, color: "#000" },
      },
      tooltip: { trigger: "axis", confine: true },
      legend: {
        data: seriesData.map((s) => s.name),
        top: "5%",
        right: "10%",
        textStyle: { fontSize: legendFontSize },
      },
      toolbox: {
        feature: {
          saveAsImage: {},
          magicType: { type: ["line", "bar"] },
        },
        right: "2%",
        top: "0%",
      },
      grid: {
        top: 1.5 * vhUnit,
        left: 4 * vwUnit,
        right: 1 * vwUnit,
        bottom: 2 * vhUnit,
      },
      dataZoom: [{ type: "inside" }],
      xAxis: {
        type: "time",
        axisLabel: { fontSize: axisLabelFontSize },
        splitLine: { show: true, lineStyle: { type: "dashed" } },
      },
      yAxis: {
        type: "value",
        name: yLabel,
        nameLocation: "middle",
        nameGap: 5 * vhUnit,
        axisLabel: { fontSize: axisLabelFontSize },
        splitLine: { show: true, lineStyle: { type: "dashed" } },
      },
      series: seriesData.map((s) => ({
        name: s.name,
        type: "line",
        smooth: true,
        symbolSize: Math.max(0.2 * vhUnit, 2),
        data: s.data.map((d) => [d.time, d.value]),
        itemStyle: { color: s.color },
        areaStyle: showArea ? { opacity: 0.2 } : undefined,
      })),
    };
  }, [title, subTitle, yLabel, seriesData, showArea]);

  const chartHeightStyle =
    typeof heightVh === "number" ? `${heightVh}vh` : `${heightPx}px`;

  return (
    <Card sx={{ p: 0, boxShadow: 3 }}>
      <CardContent sx={{ p: 0 }}>
        <Box sx={{ position: "relative", height: chartHeightStyle }}>
          {/* ✅ Extended View icon */}
          <Box
            onClick={() => handleVIewGraphExtendedView?.(extendedFlag)}
            title={`Extended View (${extendedFlag})`}
            sx={{
              position: "absolute",
              top: "0.8vh",
              right: "0.8vh",
              width: "3.2vh",
              height: "3.2vh",
              borderRadius: "0.5vh",
              backgroundColor: "rgba(255,255,255,0.9)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              zIndex: 10,
              boxShadow: "0 0.2vh 0.5vh rgba(0,0,0,0.3)",
              "&:hover": {
                backgroundColor: "#eeeeee",
                transform: "scale(1.05)",
              },
            }}
          >
            <Typography
              sx={{
                fontSize: "1.7vh",
                fontWeight: 900,
                lineHeight: 1,
                userSelect: "none",
              }}
            >
              ⤢
            </Typography>
          </Box>

          <ReactECharts option={option} style={{ height: "100%", width: "100%" }} />
        </Box>
      </CardContent>
    </Card>
  );
};

export default GraphTemplateViewGraphs;
