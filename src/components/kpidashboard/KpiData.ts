// import { useEffect, useState } from "react";
// import { ZONE_STATES } from "./Zone_states";
// export interface KpiCategory {
//   title: string;
//   values: number[];
// }

// export interface ZoneData {
//   zone: string;
//   days: number;
//   categories: KpiCategory[];
//   state?: string; // optional, if backend provides state info
// }

// export interface ZonePerformance {
//   zone: string;
//   performance: number;
// }

// // For Detailed KPI View
// export interface RegionKpi {
//   region: string;
//   kpi: number;
//   subData?: RegionKpi[];
// }

// export interface KpiSummary {
//   metric: string;
//   value: string;
// }

// export interface DateFilter {
//   label: string;
//   value: string;
// }

// export interface KpiAlarmRecord {
//   MainKPI: string;
//   Region: string;
//   Circle: string;
//   KpiName: string;
//   AlarmCnt: number;
//   Time_1: string;
// }
// export interface MapSeverityData {
//   circle: string;
//   performance: number;
//   severity: string;
// }
// export interface KpiSummaryRow {
//   [key: string]: string | number | null | undefined;
// }

// export interface KpiSummaryResponse {
//   summaryTable: KpiSummaryRow[];
//   allTable: KpiSummaryRow[];
// }

// export interface MapKpiBreakdown {
//   circle: string;
//   performanceScore?: number | string; //
//   kpis: string; // e.g. "Network Health KPI^99.67|Service KPI^99.45|Capacity KPI^85.12"
// }

// export interface GraphPoint {
//   timeseries: string;
//   in: number;
//   out: number;
// }
// export interface MainKpiRow {
//   MainKPI: string;
//   Performance: string;
//   Severity: string;
// }

// export interface SubDetailRow {
//   MainKPI: string;
//   Region: string;
//   Circle: string;
//   KpiName?: string;
//   AlarmCnt: number;
//   Time: string;
//   Severity?: string;
// }

// export interface SubRow {
//   MainKPI: string;
//   KpiName: string;
//   SubKpiPerformance: string;
//   Severity?: string;
//   nested: SubDetailRow[];
// }

// export interface KpiGroup {
//   mainKpi: string;
//   performance: string;
//   severity: string;
//   subData: SubRow[]; //  this should be only SubRow[]
// }

// export interface NodeRow {
//   NodeName: string;
//   NodePerformance: string;
//   Severity: string;
//   NodePerformanceStatus: string;
// }

// export interface NodeSubRow {
//   MainKpi: string;
//   NodeName: string;
//   NodeMainKpiPerformance: string;
//   Severity: string;
//   NodePerformanceStatus?: string;
// }

// export interface NodeSubDetailRow {
//   MainKpi: string;
//   KpiName: string;
//   NodeName: string;
//   NodeSubKpiPerformance: string;
//   Severity: string;
// }

// export const useKpiData = () => {
//   const [zoneData, setZoneData] = useState<ZoneData[]>([]);
//   const [zonePerformance, setZonePerformance] = useState<ZonePerformance[]>([]);
//   const [mapSeverityData, setMapSeverityData] = useState<MapSeverityData[]>([]);
//   const [mapKpiBreakdown, setMapKpiBreakdown] = useState<MapKpiBreakdown[]>([]);

//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     fetch("/VPortalBRASTest/api/getKpiData/kpiDashboard")
//       .then((res) => res.json())
//       .then((data) => {
//         //  backend returns { kpiData: [...], mapData: [...] }
//         const kpiItems = data.kpiData || [];
//         const mapItems = data.mapData || [];

//         const kpiList: ZoneData[] = [];
//         const perfList: ZonePerformance[] = [];
//         const mapList: MapSeverityData[] = [];

//         // ===================== KPI DATA =====================
//         kpiItems.forEach((item: any) => {
//           if (!item.label || !item.value) return;

//           if (item.label.startsWith("Performance_")) {
//             // Performance summary (zone level)
//             const zone = item.label.replace("Performance_", "").trim();
//             const performance = parseFloat(item.value);
//             perfList.push({ zone, performance });
//           } else {
//             // Regular KPI data
//             const [name, daysLabel] = item.label.split("_");
//             const days = parseInt(daysLabel?.replace("DAYS", "")) || 0;

//             let zone: string | undefined;
//             let state: string | undefined;

//             if (ZONE_STATES[name]) {
//               zone = name;
//             } else {
//               for (const [z, states] of Object.entries(ZONE_STATES)) {
//                 if (states.includes(name)) {
//                   zone = z;
//                   state = name;
//                   break;
//                 }
//               }
//             }

//             const categories = item.value.split("|").map((entry: string) => {
//               const [title, values] = entry.split("^");
//               return {
//                 title: title.trim(),
//                 values: values.split(",").map((v) => parseFloat(v.trim())),
//               };
//             });

//             kpiList.push({ zone: zone || "", state, days, categories });
//           }
//         });

//         // ===================== MAP DATA =====================
//         mapItems.forEach((item: any) => {
//           mapList.push({
//             circle: item.Circle,
//             performance: parseFloat(item.Performance),
//             severity: item.Severity,
//           });
//         });

//         setZoneData(kpiList);
//         setZonePerformance(perfList);
//         setMapSeverityData(mapList);
//         setLoading(false);

//         const breakdownItems = data.kpiBreakdown || [];
//         const breakdownList: MapKpiBreakdown[] = breakdownItems.map(
//           (item: any) => ({
//             circle: item.Circle,
//             performanceScore: item.PerformanceScore,
//             kpis: item.KpiScore,
//           })
//         );

//         setMapKpiBreakdown(breakdownList);
//       })
//       .catch((err) => {
//         console.error("Error fetching KPI data:", err);
//         setLoading(false);
//       });
//   }, []);

//   return {
//     zoneData,
//     zonePerformance,
//     mapSeverityData,
//     mapKpiBreakdown,
//     loading,
//   };
// };

// //Date Filter
// export const useDateFilters = () => {
//   const [dateFilters, setDateFilters] = useState<DateFilter[]>([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     fetch("/VPortalBRASTest/api/getKpiData/dates_filter")
//       .then((res) => res.json())
//       .then((data) => {
//         const formatted = data.map((item: any) => {
//           // Handle array or direct string cases
//           let date = Array.isArray(item) ? item[0] : item;

//           // Remove ".0" or any trailing fractional seconds part
//           date = date.replace(/\.0+$/, "");

//           return { label: date, value: date };
//         });

//         setDateFilters(formatted);
//         setLoading(false);
//       })
//       .catch((err) => {
//         console.error("Error fetching date filters:", err);
//         setLoading(false);
//       });
//   }, []);

//   return { dateFilters, loading };
// };

// //DEtailed View (1st table API)
// export const useKpiAlarmData = (
//   selectedDate: string | null,
//   selectedZone: string | null,
//   dbType: string
// ) => {
//   const [mainTable, setMainTable] = useState<MainKpiRow[]>([]);
//   const [subTable, setSubTable] = useState<SubRow[]>([]);
//   const [subDetailedTable, setSubDetailedTable] = useState<SubDetailRow[]>([]);

//   //  State for new node tables
//   const [nodeTable, setNodeTable] = useState<NodeRow[]>([]);
//   const [nodeSubTable, setNodeSubTable] = useState<NodeSubRow[]>([]);
//   const [nodeSubDetailedTable, setNodeSubDetailedTable] = useState<
//     NodeSubDetailRow[]
//   >([]);

//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     setLoading(true);

//     if (!selectedDate || !selectedZone) {
//       setMainTable([]);
//       setSubTable([]);
//       setSubDetailedTable([]);
//       setNodeTable([]);
//       setNodeSubTable([]);
//       setNodeSubDetailedTable([]);

//       setLoading(false);
//       return;
//     }

//     fetch(
//       `/VPortalBRASTest/api/getKpiData/getKpiDetailedViewData?dateFilter=${encodeURIComponent(
//         selectedDate
//       )}&zone=${encodeURIComponent(selectedZone)}&dbType=${encodeURIComponent(
//         dbType
//       )}`
//     )
//       .then((res) => res.json())
//       .then((data) => {
//         console.log("Detailed KPI Data:", data);

//         // ---------- Existing tables (1, 2, 3) ----------
//         const summaryTable = Array.isArray(data.mainKpiData)
//           ? data.mainKpiData.map((item: any) => ({
//               MainKPI: (item.MainKpi || item.MainKPI || "").trim(),
//               Performance: item.Performance?.toString().trim(),
//               Severity: item.Severity?.toString().trim(),
//             }))
//           : [];

//         const allTable = Array.isArray(data.subKpiData)
//           ? data.subKpiData.map((item: any) => ({
//               MainKPI: (item.MainKPI || item.MainKpi || "").trim(),
//               KpiName: item.KPIName?.toString().trim(),
//               SubKpiPerformance: item.SubKpiPerformance?.toString().trim(),
//               Severity: item.Severity?.toString().trim(),
//               nested: [],
//             }))
//           : [];

//         const detailTable = Array.isArray(data.subKpiDetailData)
//           ? data.subKpiDetailData.map((item: any) => ({
//               MainKPI: (item.MainKPI || item.MainKpi || "").trim(),
//               Region: item.Region?.toString().trim(),
//               Circle: item.Circle?.toString().trim(),
//               KpiName: (item.KpiName || item.KPIName || "").toString().trim(),
//               AlarmCnt: Number(item.AlarmCnt || 0),
//               Time: item.Time?.replace(/\.0$/, ""),
//             }))
//           : [];

//         // ----------  Tables (4, 5, 6) ----------

//         // Table 4: Node Details
//         const nodeData = Array.isArray(data.nodeData)
//           ? data.nodeData.map((item: any) => ({
//               NodeName: item.NodeName?.toString().trim() ?? "",
//               NodePerformance: item.NodePerformance?.toString().trim() ?? "",
//               Severity: item.Severity?.toString().trim() ?? "",
//               NodePerformanceStatus: item.NodePerformanceStatus
//                 ? item.NodePerformanceStatus.toString().trim()
//                 : "",
//             }))
//           : [];

//         // Table 5: Node Sub KPI Summary
//         const nodeSubData = Array.isArray(data.nodeSubData)
//           ? data.nodeSubData.map((item: any) => ({
//               NodeName: item.NodeName?.toString().trim(),
//               MainKpi: item.MainKpi?.toString().trim(),
//               NodeMainKpiPerformance:
//                 item.NodeMainKpiPerformance?.toString().trim(),
//               Severity: item.Severity?.toString().trim(),
//               NodePerformanceStatus:
//                 item.NodePerformanceStatus?.toString().trim() ?? "",
//             }))
//           : [];

//         console.log("nodeSubData:-", nodeSubData);

//         // Table 6: Node Sub KPI Drilldown
//         const nodeSubDetailData = Array.isArray(data.nodeSubDetailData)
//           ? data.nodeSubDetailData.map((item: any) => ({
//               NodeName: item.NodeName?.toString().trim(),
//               MainKpi: item.MainKpi?.toString().trim(),
//               KpiName: item.KpiName?.toString().trim(),
//               SubKpiName: item.SubKpiName?.toString().trim(),
//               NodeSubKpiPerformance:
//                 item.NodeSubKpiPerformance?.toString().trim(),
//               Severity: item.Severity?.toString().trim(),
//             }))
//           : [];

//         // ---------- Set All Tables ----------
//         setMainTable(summaryTable);
//         setSubTable(allTable);
//         setSubDetailedTable(detailTable);
//         setNodeTable(nodeData);
//         setNodeSubTable(nodeSubData);
//         setNodeSubDetailedTable(nodeSubDetailData);
//       })
//       .catch((err) => {
//         console.error("Error fetching KPI Alarm Data:", err);
//         setMainTable([]);
//         setSubTable([]);
//         setSubDetailedTable([]);
//         setNodeTable([]);
//         setNodeSubTable([]);
//         setNodeSubDetailedTable([]);
//       })
//       .finally(() => setLoading(false));
//   }, [selectedDate, selectedZone]);

//   //  Return all data
//   return {
//     mainTable,
//     subTable,
//     subDetailedTable,
//     nodeTable,
//     nodeSubTable,
//     nodeSubDetailedTable,
//     loading,
//   };
// };
// // export const useKpiAlarmData = (
// //   selectedDate: string | null,
// //   selectedZone: string | null
// // ) => {
// //   const [mainTable, setMainTable] = useState<MainKpiRow[]>([]);
// //   const [subTable, setSubTable] = useState<SubRow[]>([]);
// //   const [subDetailedTable, setSubDetailedTable] = useState<SubDetailRow[]>([]);
// //   const [loading, setLoading] = useState(true);

// //   useEffect(() => {
// //     if (!selectedDate || !selectedZone) {
// //       setMainTable([]);
// //       setSubTable([]);
// //       setSubDetailedTable([]);
// //       return;
// //     }

// //     setLoading(true);
// //     fetch(
// //       `/VPortalBRASTest/api/getKpiData/getKpiDetailedViewData?dateFilter=${encodeURIComponent(
// //         selectedDate
// //       )}&zone=${encodeURIComponent(selectedZone)}`
// //     )
// //       .then((res) => res.json())
// //       .then((data) => {
// //         console.log("Detailed KPI Data:", data);

// //         const summaryTable = Array.isArray(data.mainKpiData)
// //           ? data.mainKpiData.map((item: any) => ({
// //               MainKPI: (item.MainKpi || item.MainKPI || "").toString().trim(),
// //               Performance: item.Performance?.toString().trim(),
// //               Severity: item.Severity?.toString().trim(),
// //             }))
// //           : [];

// //         const allTable = Array.isArray(data.subKpiData)
// //           ? data.subKpiData.map((item: any) => ({
// //               MainKPI: (item.MainKPI || item.MainKpi || "").toString().trim(),
// //               KpiName: item.KPIName?.toString().trim(),
// //               SubKpiPerformance: item.SubKpiPerformance?.toString().trim(),
// //               Severity: item.Severity?.toString().trim(),
// //               nested: [],
// //             }))
// //           : [];

// //         const detailTable = Array.isArray(data.subKpiDetailData)
// //           ? data.subKpiDetailData.map((item: any) => ({
// //               MainKPI: (item.MainKPI || item.MainKpi || "").toString().trim(),
// //               Region: item.Region?.toString().trim(),
// //               Circle: item.Circle?.toString().trim(),
// //               KpiName: (item.KpiName || item.KPIName || "").toString().trim(),
// //               AlarmCnt: Number(item.AlarmCnt || 0),
// //               Time: item.Time?.replace(/\.0$/, ""),
// //             }))
// //           : [];

// //         setMainTable(summaryTable);
// //         setSubTable(allTable);
// //         setSubDetailedTable(detailTable);
// //       })
// //       .catch((err) => {
// //         console.error("Error fetching KPI Alarm Data:", err);
// //         setMainTable([]);
// //         setSubTable([]);
// //         setSubDetailedTable([]);
// //       })
// //       .finally(() => setLoading(false));
// //   }, [selectedDate, selectedZone]);

// //   return { mainTable, subTable, subDetailedTable, loading };
// // };
// // export const useKpiAlarmData = (
// //   selectedDate: string | null,
// //   selectedZone: string | null
// // ) => {
// //   const [mainTable, setMainTable] = useState<MainKpiRow[]>([]);
// //   const [subTable, setSubTable] = useState<SubRow[]>([]);
// //   const [subDetailedTable, setSubDetailedTable] = useState<SubDetailRow[]>([]);
// //   const [loading, setLoading] = useState(true);

// //   useEffect(() => {
// //     if (!selectedDate || !selectedZone) {
// //       setMainTable([]);
// //       setSubTable([]);
// //       setSubDetailedTable([]);
// //       return;
// //     }

// //     setLoading(true);
// //     fetch(
// //       `/VPortalBRASTest/api/getKpiData/getKpiDetailedViewData?dateFilter=${encodeURIComponent(
// //         selectedDate
// //       )}&zone=${encodeURIComponent(selectedZone)}`
// //     )
// //       .then((res) => res.json())
// //       .then((data) => {
// //         console.log(data);
// //         // Expecting backend to return { mainKpiData, subKpiData, subKpiDetailData }
// //         const summaryTable = Array.isArray(data.mainKpiData)
// //           ? data.mainKpiData.map((item: any) => ({
// //               MainKPI: (item.MainKpi || item.MainKPI || "").toString().trim(),
// //               Performance: item.Performance?.toString().trim(),
// //               Severity: item.Severity?.toString().trim(),
// //             }))
// //           : [];
// //         const allTable = Array.isArray(data.subKpiData)
// //           ? data.subKpiData.map((item: any) => ({
// //               MainKPI: (item.MainKPI || item.MainKpi || "").toString().trim(),
// //               KpiName: item.KPIName?.toString().trim(),
// //               SubKpiPerformance: item.SubKpiPerformance || 0,
// //               Severity: item.Severity?.toString().trim(),
// //             }))
// //           : [];

// //         const detailTable = Array.isArray(data.subKpiDetailData)
// //           ? data.subKpiDetailData.map((item: any) => ({
// //               MainKPI: (item.MainKPI || item.MainKpi || "").toString().trim(),
// //               Region: item.Region?.toString().trim(),
// //               Circle: item.Circle?.toString().trim(),
// //               KpiName: (item.KpiName || item.KPIName || "").toString().trim(),
// //               AlarmCnt: Number(item.AlarmCnt || 0),
// //               Time: item.Time?.replace(/\.0$/, ""),
// //             }))
// //           : [];

// //         // const detailTable = Array.isArray(data.subKpiDetailData)
// //         //   ? data.subKpiDetailData.map((item: any) => ({
// //         //       MainKPI: (item.MainKPI || item.MainKpi || "").toString().trim(),
// //         //       Region: item.Region?.toString().trim(),
// //         //       Circle: item.Circle?.toString().trim(),
// //         //       KpiName: item.KpiName?.toString().trim(),
// //         //       AlarmCnt: Number(item.AlarmCnt || 0),
// //         //       Time: item.Time?.replace(/\.0$/, ""),
// //         //     }))
// //         //   : [];

// //         console.log(summaryTable);
// //         console.log(allTable);
// //         console.log(detailTable);

// //         setMainTable(summaryTable);
// //         setSubTable(allTable);
// //         setSubDetailedTable(detailTable);
// //       })
// //       .catch((err) => {
// //         console.error("Error fetching KPI Alarm Data:", err);
// //         setMainTable([]);
// //         setSubTable([]);
// //         setSubDetailedTable([]);
// //       })
// //       .finally(() => setLoading(false));
// //   }, [selectedDate, selectedZone]);

// //   return { mainTable, subTable, subDetailedTable, loading };
// // };
// //give updated

// //here only add loading in easy way
// export async function fetchKpiSummaryData(
//   selectedDate: string,
//   selectedZone: string,
//   dbType: string
// ): Promise<KpiSummaryResponse> {
//   try {
//     const response = await fetch(
//       `/VPortalBRASTest/api/getKpiData/getKPISummaryDetails?dateFilter=${encodeURIComponent(
//         selectedDate
//       )}&zone=${encodeURIComponent(selectedZone)}&dbType=${encodeURIComponent(
//         dbType
//       )}`
//     );

//     if (!response.ok) throw new Error("Failed to fetch KPI Summary Data");

//     const data = await response.json();

//     // Clean Time field
//     const cleanTable = (table: any[]) =>
//       table.map((item) => ({
//         ...item,
//         Time: item.Time ? item.Time.replace(/\.0$/, "") : item.Time,
//       }));

//     return {
//       summaryTable: cleanTable(data.summaryTable || []),
//       allTable: cleanTable(data.allTable || []),
//     };
//   } catch (error) {
//     console.error("Error fetching KPI summary:", error);
//     return { summaryTable: [], allTable: [] };
//   }
// }

// // export async function fetchKpiSummaryData(
// //   selectedDate: string,
// //   selectedZone: string,
// //   dbType: string
// // ): Promise<KpiSummaryResponse> {
// //   try {
// //     const response = await fetch(
// //       `/VPortalBRASTest/api/getKpiData/getKPISummaryDetails?dateFilter=${encodeURIComponent(
// //         selectedDate
// //       )}&zone=${encodeURIComponent(selectedZone)}&dbType=${encodeURIComponent(
// //         dbType
// //       )}`
// //     );

// //     if (!response.ok) throw new Error("Failed to fetch KPI Summary Data");

// //     const data = await response.json();

// //     //  Helper function to clean table content
// //     const cleanTable = (table: any[]) =>
// //       table.map((item) => ({
// //         ...item,
// //         Time: item.Time ? item.Time.replace(/\.0$/, "") : item.Time,
// //       }));

// //     return {
// //       summaryTable: cleanTable(data.summaryTable || []),
// //       allTable: cleanTable(data.allTable || []),
// //     };
// //   } catch (error) {
// //     console.error("Error fetching KPI summary:", error);
// //     return { summaryTable: [], allTable: [] };
// //   }
// // }
// //Plot
// export interface GraphPoint {
//   timeseries: string;
//   in: number;
//   out: number;
// }

// export async function fetchKpiGraphData(
//   subKpi: string,
//   nodeType: string,
//   nodeName: string,
//   interfaceName: string,
//   alarmEntity: string,
//   startDate: string,
//   endDate: string,
//   interval: string,
//   trafficScale: string,
//   dbType: string
// ): Promise<GraphPoint[]> {
//   try {
//     const url = `/VPortalBRASTest/api/getKpiData/generateDashGraph?subKpi=${encodeURIComponent(
//       subKpi
//     )}&nodeType=${encodeURIComponent(nodeType)}&nodeName=${encodeURIComponent(
//       nodeName
//     )}&interfaceName=${encodeURIComponent(
//       interfaceName
//     )}&alarmEntity=${encodeURIComponent(
//       alarmEntity
//     )}&startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(
//       endDate
//     )}&interval=${encodeURIComponent(
//       interval
//     )}&trafficScale=${encodeURIComponent(
//       trafficScale
//     )}&dbType=${encodeURIComponent(dbType)}`;

//     console.log(" Fetching graph data:", url);

//     const res = await fetch(url);
//     if (!res.ok) throw new Error("Failed to fetch graph data");

//     const data = await res.json();

//     //  Normalize the response structure
//     return (data || []).map((item: any) => {
//       const hasInOut = "in" in item || "out" in item;
//       const hasData = "data" in item;

//       return {
//         timeseries: item.timeseries?.replace(".0", "") || "",
//         in: hasInOut
//           ? Number(item.in) || 0
//           : hasData
//           ? Number(item.data) || 0
//           : 0,
//         out: hasInOut ? Number(item.out) || 0 : 0, // Only relevant for traffic KPIs
//       };
//     });
//   } catch (err) {
//     console.error(" Error fetching KPI graph data:", err);
//     return [];
//   }
// }

// export const useKpiDetailedData = (
//   selectedDate: string,
//   selectedZone: string
// ) => {
//   const [breakdownData, setBreakdownData] = useState<KpiGroup[]>([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     if (!selectedDate || !selectedZone) return;
//     setLoading(true);

//     fetch(
//       `/VPortalBRASTest/api/getKpiData/getKpiDetailedViewData?dateFilter=${encodeURIComponent(
//         selectedDate
//       )}&zone=${encodeURIComponent(selectedZone)}`
//     )
//       .then((res) => res.json())
//       .then((data) => {
//         if (!Array.isArray(data) || data.length < 2) {
//           console.warn("Unexpected data shape:", data);
//           setBreakdownData([]);
//           setLoading(false);
//           return;
//         }

//         const [mainTable, subTable] = data;

//         //  Map into hierarchical structure
//         const structured = mainTable.map((main: any) => {
//           const mainKpi = main.MainKpi?.trim(); // From DB main table
//           const performance = main.Performance?.trim();
//           const severity = main.Severity?.trim();

//           // Match all related sub-rows for this KPI
//           const subRows = subTable.filter(
//             (sub: any) => sub.MainKPI?.trim() === mainKpi
//           );

//           const formattedSub = subRows.map((sub: any) => ({
//             MainKPI: sub.MainKPI?.trim(),
//             Region: sub.Region?.trim(),
//             Circle: sub.Circle?.trim(),
//             KpiName: sub.KpiName?.trim(),
//             AlarmCnt: Number(sub.AlarmCnt || 0),
//             Time: sub.Time,
//           }));

//           return {
//             mainKpi,
//             performance,
//             severity,
//             subData: formattedSub,
//           };
//         });

//         setBreakdownData(structured);
//         setLoading(false);
//       })
//       .catch((err) => {
//         console.error("Error fetching KPI detailed data:", err);
//         setBreakdownData([]);
//         setLoading(false);
//       });
//   }, [selectedDate, selectedZone]);

//   return { breakdownData, loading };
// };

// export const KpiData = useKpiData;














import { useEffect, useState } from "react";
import { ZONE_STATES } from "./Zone_states";
import axiosClient from "../axiosData/axiosClient";
import { convertKpiData, fetchKpiSummaryDataConverter } from "./UtilityHelperCOnverter.ts";
export interface KpiCategory {
  title: string;
  values: number[];
}

export interface ZoneData {
  zone: string;
  days: number;
  categories: KpiCategory[];
  state?: string; // optional, if backend provides state info
}

export interface ZonePerformance {
  zone: string;
  performance: number;
}

// For Detailed KPI View
export interface RegionKpi {
  region: string;
  kpi: number;
  subData?: RegionKpi[];
}

export interface KpiSummary {
  metric: string;
  value: string;
}

export interface DateFilter {
  label: string;
  value: string;
}

export interface KpiAlarmRecord {
  MainKPI: string;
  Region: string;
  Circle: string;
  KpiName: string;
  AlarmCnt: number;
  Time_1: string;
}
export interface MapSeverityData {
  circle: string;
  performance: number;
  severity: string;
}
export interface KpiSummaryRow {
  [key: string]: string | number | null | undefined;
}

export interface KpiSummaryResponse {
  summaryTable: KpiSummaryRow[];
  allTable: KpiSummaryRow[];
}

export interface MapKpiBreakdown {
  circle: string;
  performanceScore?: number | string; //
  kpis: string; // e.g. "Network Health KPI^99.67|Service KPI^99.45|Capacity KPI^85.12"
}

export interface GraphPoint {
  timeseries: string;
  in: number;
  out: number;
}
export interface MainKpiRow {
  MainKPI: string;
  Performance: string;
  Severity: string;
}

export interface SubDetailRow {
  MainKPI: string;
  Region: string;
  Circle: string;
  KpiName?: string;
  AlarmCnt: number;
  Time: string;
  Severity?: string;
}

export interface SubRow {
  MainKPI: string;
  KpiName: string;
  SubKpiPerformance: string;
  Severity?: string;
  nested: SubDetailRow[];
}

export interface KpiGroup {
  mainKpi: string;
  performance: string;
  severity: string;
  subData: SubRow[]; //  this should be only SubRow[]
}

export interface NodeRow {
  NodeName: string;
  NodePerformance: string;
  Severity: string;
  NodePerformanceStatus: string;
}

export interface NodeSubRow {
  MainKpi: string;
  NodeName: string;
  NodeMainKpiPerformance: string;
  Severity: string;
  NodePerformanceStatus?: string;
}

export interface NodeSubDetailRow {
  MainKpi: string;
  KpiName: string;
  NodeName: string;
  NodeSubKpiPerformance: string;
  Severity: string;
}

export const useKpiData = () => {
  const [zoneData, setZoneData] = useState<ZoneData[]>([]);
  const [zonePerformance, setZonePerformance] = useState<ZonePerformance[]>([]);
  const [mapSeverityData, setMapSeverityData] = useState<MapSeverityData[]>([]);
  const [mapKpiBreakdown, setMapKpiBreakdown] = useState<MapKpiBreakdown[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axiosClient.get("/getKpiData/kpiDashboard");

        const data = convertKpiData(res.data);

        const kpiItems = data.kpiData || [];
        const mapItems = data.mapData || [];
        const breakdownItems = data.kpiBreakdown || [];

        const kpiList: ZoneData[] = [];
        const perfList: ZonePerformance[] = [];
        const mapList: MapSeverityData[] = [];

        // ===================== KPI DATA =====================
        kpiItems.forEach((item: any) => {
          if (!item.label || !item.value) return;

          if (item.label.startsWith("Performance_")) {
            // Performance summary (zone level)
            const zone = item.label.replace("Performance_", "").trim();
            const performance = parseFloat(item.value);
            perfList.push({ zone, performance });
          } else {
            // Regular KPI data
            const [name, daysLabel] = item.label.split("_");
            const days = parseInt(daysLabel?.replace("DAYS", "")) || 0;

            let zone: string | undefined;
            let state: string | undefined;

            if (ZONE_STATES[name]) {
              zone = name;
            } else {
              for (const [z, states] of Object.entries(ZONE_STATES)) {
                if (states.includes(name)) {
                  zone = z;
                  state = name;
                  break;
                }
              }
            }

            const categories = item.value.split("|").map((entry: string) => {
              const [title, values] = entry.split("^");
              return {
                title: title.trim(),
                values: values.split(",").map((v) => parseFloat(v.trim())),
              };
            });

            kpiList.push({ zone: zone || "", state, days, categories });
          }
        });

        // ===================== MAP DATA =====================
        mapItems.forEach((item: any) => {
          mapList.push({
            circle: item.Circle,
            performance: parseFloat(item.Performance),
            severity: item.Severity,
          });
        });

        // ===================== KPI BREAKDOWN =====================
        const breakdownList: MapKpiBreakdown[] = breakdownItems.map(
          (item: any) => ({
            circle: item.Circle,
            performanceScore: item.PerformanceScore,
            kpis: item.KpiScore,
          })
        );

        setZoneData(kpiList);
        setZonePerformance(perfList);
        setMapSeverityData(mapList);
        setMapKpiBreakdown(breakdownList);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching KPI data:", err);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return {
    zoneData,
    zonePerformance,
    mapSeverityData,
    mapKpiBreakdown,
    loading,
  };
};


//Date Filter
export const useDateFilters = () => {
  const [dateFilters, setDateFilters] = useState<DateFilter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData1 = async () => {
      try {
        const response = await axiosClient.get("/getKpiData/dates_filter");
        console.log("springboot data :", response.data);
        const formatted = response.data.map((item: any) => {
          // Handle array or direct string cases
          let date = Array.isArray(item) ? item[0] : item;

          // Remove ".0" or any trailing fractional seconds part
          date = date.replace(/\.0+$/, "");

          return { label: date, value: date };
        });

        setDateFilters(formatted);
        setLoading(false);
      } catch (error) {
        console.error(error);

      }
    }
    fetchData1();
  }, [])
  return { dateFilters, loading };
};

export const useKpiAlarmData = (
  selectedDate: string | null,
  selectedZone: string | null,
  dbType: string
) => {
  const [mainTable, setMainTable] = useState<MainKpiRow[]>([]);
  const [subTable, setSubTable] = useState<SubRow[]>([]);
  const [subDetailedTable, setSubDetailedTable] = useState<SubDetailRow[]>([]);

  //  State for new node tables
  const [nodeTable, setNodeTable] = useState<NodeRow[]>([]);
  const [nodeSubTable, setNodeSubTable] = useState<NodeSubRow[]>([]);
  const [nodeSubDetailedTable, setNodeSubDetailedTable] = useState<
    NodeSubDetailRow[]
  >([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    if (!selectedDate || !selectedZone) {
      setMainTable([]);
      setSubTable([]);
      setSubDetailedTable([]);
      setNodeTable([]);
      setNodeSubTable([]);
      setNodeSubDetailedTable([]);

      setLoading(false);
      return;
    }

    const fetchDataFn = async () => {
      try {
        const response = await axiosClient.get('/getKpiData/getKpiDetailedViewData', {
          params: {
            dateFilter: selectedDate,
            zone: selectedZone,
            dbType: dbType,
          }
        })

        const data = response.data;
         const summaryTable = Array.isArray(data.table0)
          ? data.table0.map((item: any) => ({
            MainKPI: (item.MainKpi || item.MainKPI || "").trim(),
            Performance: item.Performance?.toString().trim(),
            Severity: item.Severity?.toString().trim(),
          }))
          : [];


          const allTable = Array.isArray(data.table1)
          ? data.table1.map((item: any) => ({
            MainKPI: (item.MainKPI || item.MainKpi || "").trim(),
            KpiName: item.KPIName?.toString().trim(),
            SubKpiPerformance: item.SubKpiPerformance?.toString().trim(),
            Severity: item.Severity?.toString().trim(),
            nested: [],
          }))
          : [];


           const detailTable = Array.isArray(data.table2)
          ? data.table2.map((item: any) => ({
            MainKPI: (item.MainKPI || item.MainKpi || "").trim(),
            Region: item.Region?.toString().trim(),
            Circle: item.Circle?.toString().trim(),
            KpiName: (item.KpiName || item.KPIName || "").toString().trim(),
            AlarmCnt: Number(item.AlarmCnt || 0),
            Time: item.Time?.replace(/\.0$/, ""),
          }))
          : [];


           const nodeData = Array.isArray(data.table3)
          ? data.table3.map((item: any) => ({
            NodeName: item.NodeName?.toString().trim() ?? "",
            NodePerformance: item.NodePerformance?.toString().trim() ?? "",
            Severity: item.Severity?.toString().trim() ?? "",
            NodePerformanceStatus: item.NodePerformanceStatus
              ? item.NodePerformanceStatus.toString().trim()
              : "",
          }))
          : [];



           const nodeSubData = Array.isArray(data.table4)  
          ? data.table4.map((item: any) => ({
            NodeName: item.NodeName?.toString().trim(),
            MainKpi: item.MainKpi?.toString().trim(),
            NodeMainKpiPerformance:
              item.NodeMainKpiPerformance?.toString().trim(),
            Severity: item.Severity?.toString().trim(),
            NodePerformanceStatus:
              item.NodePerformanceStatus?.toString().trim() ?? "",
          }))
          : [];



          const nodeSubDetailData = Array.isArray(data.table5)
          ? data.table5.map((item: any) => ({
            NodeName: item.NodeName?.toString().trim(),
            MainKpi: item.MainKpi?.toString().trim(),
            KpiName: item.KpiName?.toString().trim(),
            SubKpiName: item.SubKpiName?.toString().trim(),
            NodeSubKpiPerformance:
              item.NodeSubKpiPerformance?.toString().trim(),
            Severity: item.Severity?.toString().trim(),
          }))
          : [];

          // ---------- Set All Tables ----------
        setMainTable(summaryTable);
        setSubTable(allTable);
        setSubDetailedTable(detailTable);
        setNodeTable(nodeData);
        setNodeSubTable(nodeSubData);
        setNodeSubDetailedTable(nodeSubDetailData);

      } catch (error) {
        console.error(error);
        setMainTable([]);
        setSubTable([]);
        setSubDetailedTable([]);
        setNodeTable([]);
        setNodeSubTable([]);
        setNodeSubDetailedTable([]);
      }finally{
        setLoading(false);
      }
    }
    
    fetchDataFn();
  }, [selectedDate, selectedZone]);

  //  Return all data
  return {
    mainTable,
    subTable,
    subDetailedTable,
    nodeTable,
    nodeSubTable,
    nodeSubDetailedTable,
    loading,
  };
};


export async function fetchKpiSummaryData(
  selectedDate: string,
  selectedZone: string,
  dbType: string
): Promise<KpiSummaryResponse> {
  try {
    const response = await axiosClient.get(
      "/getKpiData/getKPISummaryDetails",
      {
        params: {
          dateFilter: selectedDate,
          zone: selectedZone,
          dbType: dbType,
        },
      }
    );

    const converted = fetchKpiSummaryDataConverter(response.data);
    console.log("spring detailedviewdata", converted);
    return converted;
  } catch (error) {
    console.error("Error fetching KPI summary:", error);
    return { summaryTable: [], allTable: [] };
  }
}



export const KpiData = useKpiData;
