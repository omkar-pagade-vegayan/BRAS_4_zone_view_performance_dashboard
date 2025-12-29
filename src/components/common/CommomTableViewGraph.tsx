

import React, { useMemo, useState } from "react";
import { Box, Button, MenuItem, Select, TextField, Typography } from "@mui/material";
import {
  MaterialReactTable,
  type MRT_ColumnDef,
  useMaterialReactTable,
} from "material-react-table";
import * as XLSX from "xlsx";

interface CommonTableProps {
  columnOrder: string[];
  dataObjects: Record<string, any>[];
  pageSize?: number;
  onRowClick?: (row: Record<string, any>) => void;
  maxHeight?: string | number;
  minHeight?: string | number;
  height?: string | number;
  subTitle?: string;
  enableExcelExport?: boolean;
  excelFileName?: string;
  pageSizeOptions?: number[];
  showEntriesText?: boolean; // ✅ "Showing X to Y of N entries"
}

const normalizeCell = (v: any) => (v === null || v === undefined ? "" : v);

const CommonTableViewGraph: React.FC<CommonTableProps> = ({
  columnOrder,
  dataObjects,
  pageSize = 10,
  onRowClick,
  maxHeight = "60vh",
  minHeight,
  height,
  subTitle,
  enableExcelExport = true,
  excelFileName = "table_export",
  pageSizeOptions = [10, 25, 50, 100],
  showEntriesText = true,
}) => {
  const columns: MRT_ColumnDef<any>[] = useMemo(
    () =>
      columnOrder.map((col) => ({
        accessorKey: col,
        id: col,
        header: col,
        size: 120,
      })),
    [columnOrder]
  );

  const orderedData = useMemo(() => {
    return (dataObjects || []).map((obj) =>
      columnOrder.reduce((acc, key) => {
        acc[key] = normalizeCell(obj?.[key]);
        return acc;
      }, {} as Record<string, any>)
    );
  }, [dataObjects, columnOrder]);

  const [globalFilter, setGlobalFilter] = useState("");
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize });

  const table = useMaterialReactTable({
    columns,
    data: orderedData,
    layoutMode: "grid", 

    // ✅ features
    enableSorting: true,
    enableColumnOrdering: true,
    enableColumnResizing: true,
    enableStickyHeader: true,
    enablePagination: true,
    enableGlobalFilter: true,
    enableTopToolbar: false,
    enableBottomToolbar: true,

    // ✅ state control
    state: { globalFilter, pagination },
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,

    // ✅ default MRT pagination (like earlier)
    muiPaginationProps: {
      variant: "outlined",
      shape: "rounded",
      size: "small",
    },

    muiBottomToolbarProps: {
      sx: {
        minHeight: "4vh",
        height: "4vh",
        py: 0,
        px: "0.6vw",
        overflow: "visible",
        "& .MuiToolbar-root": {
          minHeight: "4vh !important",
          height: "4vh",
          px: 0,
          py: 0,
          pt: 0,
          pb: 0,
          alignItems: "center",
        },
        "& .MuiTablePagination-toolbar": {
          minHeight: "4vh !important",
          height: "4vh",
          px: 0,
          py: 0,
          pt: 0,
          pb: 0,
          alignItems: "center",
        },
        "& .MuiTablePagination-actions": { alignSelf: "center" },
        "& .MuiTablePagination-spacer": { display: "none" },
        "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": {
          fontSize: "1.6vh",
          lineHeight: 1,
          my: 0,
        },
        "& .MuiTablePagination-select": {
          fontSize: "1.6vh",
          py: 0,
        },
        "& .MuiTablePagination-root": {
          fontSize: "1.6vh",
          p: 0,
        },
        "& .MuiIconButton-root": { padding: 0 },
        "& .MuiSvgIcon-root": { fontSize: "2.4vh" },
      },
    },

    muiTablePaperProps: {
      sx: {
        boxShadow: "none",
        border: "0.1vw solid #e0e0e0",
        m: 0,
        width: "100%",
      },
    },
    muiTableProps: {
      sx: { tableLayout: "auto", minWidth: "max-content" },
    },
    muiTableContainerProps: {
      sx: {
        width: "100%",
        height: height ? height : undefined,
        minHeight,
        maxHeight: height ? height : maxHeight,
        overflowX: "auto",
        overflowY: "auto",
        scrollbarWidth: "thin",
        scrollbarColor: "#888 #f1f1f1",
        "&::-webkit-scrollbar": { width: "1vh", height: "1vh" },
        "&::-webkit-scrollbar-track": { background: "#f1f1f1", borderRadius: "1vh" },
        "&::-webkit-scrollbar-thumb": {
          background: "#888",
          borderRadius: "1vh",
          "&:hover": { background: "#555" },
        },
        "&::-webkit-scrollbar-corner": { background: "#f1f1f1" },
      },
    },
    muiTableHeadCellProps: {
      sx: {
        py: "0.5vh",
        px: "0.5vw",
        fontSize: "1.7vh",
        fontWeight: "bold",
        color: "white",
        backgroundColor: "#db9c16",
        whiteSpace: "nowrap",
        "& .MuiSvgIcon-root": { color: "white !important" },
        "& .Mui-TableSortLabel-icon": { color: "white !important" },
      },
    },
    muiTableBodyCellProps: {
      sx: {
        py: 0,
        px: 1,
        fontSize: "0.85vw",
        whiteSpace: "nowrap",
        borderRight: "0.1vw solid #d0d0d0",
      },
    },
    muiTableBodyRowProps: ({ row }) => ({
      onClick: onRowClick ? () => onRowClick(row.original) : undefined,
      sx: {
        cursor: onRowClick ? "pointer" : "default",
        backgroundColor: row.index % 2 === 0 ? "#ffffff" : "#f5f5f5",
        "&:hover": { backgroundColor: onRowClick ? "#eeeeee" : "inherit" },
      },
    }),
  });

  if (!orderedData.length) return null;

  // ✅ Showing text (filtered count)
  const total = table.getFilteredRowModel().rows.length;
  const start = total === 0 ? 0 : pagination.pageIndex * pagination.pageSize + 1;
  const end = Math.min(total, (pagination.pageIndex + 1) * pagination.pageSize);

  const exportExcel = () => {
    const rows = table.getFilteredRowModel().rows.map((r) => r.original);

    const exportRows = rows.map((r) =>
      columnOrder.reduce((acc, k) => {
        acc[k] = normalizeCell(r?.[k]);
        return acc;
      }, {} as Record<string, any>)
    );

    const ws = XLSX.utils.json_to_sheet(exportRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data");
    XLSX.writeFile(wb, `${excelFileName}.xlsx`);
  };

  return (
    <Box sx={{ p: 0, m: 0, width: "100%" }}>
      {/* ✅ TOP BAR (Excel + Show entries + Search) */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          mb: "0.4vh",
          px: "0.4vw",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {enableExcelExport && (
            <Button
              variant="outlined"
              size="small"
              onClick={exportExcel}
              sx={{
                height: "3.0vh",
                minWidth: "6vh",
                fontSize: "1.5vh",
                p: 0,
              }}
            >
              Excel
            </Button>
          )}
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
          <Typography sx={{ fontSize: "1.5vh", fontWeight: 600 }}>{subTitle}</Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography sx={{ fontSize: "1.5vh", fontWeight: 600 }}>Search:</Typography>
          <TextField
            size="small"
            value={globalFilter}
            onChange={(e) => {
              setGlobalFilter(e.target.value);
              setPagination((p) => ({ ...p, pageIndex: 0 }));
            }}
            sx={{
              width: "22vh",
              "& .MuiInputBase-root": { height: "3.0vh", fontSize: "1.5vh" },
            }}
          />
        </Box>
      </Box>


      <MaterialReactTable table={table} />

    </Box>
  );
};

export default CommonTableViewGraph;
