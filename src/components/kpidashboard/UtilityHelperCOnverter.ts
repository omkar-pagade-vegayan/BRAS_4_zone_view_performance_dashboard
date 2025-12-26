import type { KpiSummaryResponse } from "./KpiData";


export const convertKpiData = (data: any) => {
  // table0 -> kpiData (label + value)
  const kpiData = (data.table0 || []).map((row: any) => ({
    label: row.Flag,
    value: row.Details,
  }));

  // table1 -> mapData (PerformanceScore -> Performance)
  const mapData = (data.table1 || []).map((row: any) => ({
    Circle: row.Circle,
    Severity: row.Severity,
    Performance: row.PerformanceScore,
  }));

  // table2 -> kpiBreakdown (KPIScore -> KpiScore)
  const kpiBreakdown = (data.table2 || []).map((row: any) => ({
    Circle: row.Circle,
    PerformanceScore: row.PerformanceScore,
    KpiScore: row.KPIScore,
  }));

  return { kpiData, mapData, kpiBreakdown };
};



export const fetchKpiSummaryDataConverter = (data: any): KpiSummaryResponse => {
  const cleanTable = (table: any[] | undefined) =>
    (table ?? []).map((item) => ({
      ...item,
      Time: item.Time ? String(item.Time).replace(/\.0$/, "") : item.Time,
    }));

  // ✅ New Spring Boot format: table0 / table1
  if ("table0" in data || "table1" in data) {
    return {
      summaryTable: cleanTable(data.table0),
      allTable: cleanTable(data.table1),
    };
  }

  // ✅ Fallback: old JSP format, agar kabhi aaya toh
  return {
    summaryTable: cleanTable(data.summaryTable),
    allTable: cleanTable(data.allTable),
  };
};

