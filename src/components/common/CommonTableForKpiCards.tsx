

import React from 'react';
import { Box, Button, Checkbox } from '@mui/material';
import { MaterialReactTable, type MRT_ColumnDef } from 'material-react-table';

interface CommonTableProps {
  columnOrder: string[];
  dataObjects: Record<string, any>[];
  pageSize?: number;

  onRowClick?: (row: Record<string, any>) => void;

  onClearClick?: (row: Record<string, any>) => void;
  clearMode?: 'single' | 'multi';

  selectedRowIds?: string[];
  getRowId?: (row: Record<string, any>, rowIndex: number) => string;
  onToggleRowSelect?: (row: Record<string, any>, rowIndex: number) => void;
}

const CommonTableForKpiCards: React.FC<CommonTableProps> = ({
  columnOrder,
  dataObjects,
  pageSize = 10,
  onRowClick,
  onClearClick,
  clearMode = 'single',
  selectedRowIds,
  getRowId,
  onToggleRowSelect,
}) => {
  if (!dataObjects || dataObjects.length === 0) return null;

  // har column ko chhota base size
  const baseColumns: MRT_ColumnDef<any>[] = columnOrder.map((col) => ({
    accessorFn: (row) => row[col],
    id: col,
    header: col,
    size: 10,
    minSize: 10,
    maxSize: 600,
  }));

  const columns: MRT_ColumnDef<any>[] = [
    ...baseColumns,
    {
      id: '__clear__',
      header: clearMode === 'multi' ? '' : '',
      size: 40,
      minSize: 40,
      maxSize: 80,
      enableSorting: false,
      enableColumnFilter: false,
      enableColumnDragging: false,
      Cell: ({ row }: any) => {
        const rowId =
          (getRowId && getRowId(row.original, row.index)) ??
          String(row.index);

        if (clearMode === 'multi') {
          const isSelected = selectedRowIds?.includes(rowId) ?? false;
          return (
            <Checkbox
              sx={{ height: '3.5vh' }}
              size="small"
              checked={isSelected}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => {
                e.stopPropagation();
                onToggleRowSelect?.(row.original, row.index);
              }}
            />
          );
        }

        return (
          <Button
            variant="contained"
            size="small"
            sx={{
              backgroundColor: '#990033',
              textTransform: 'none',
              height: '2.5vh',
              m: '0.5vh',
              fontSize: '0.75vw',
              '&:hover': { backgroundColor: '#b3003d' },
            }}
            onClick={(e) => {
              e.stopPropagation();
              onClearClick?.(row.original);
            }}
          >
            Clear
          </Button>
        );
      },
    } as MRT_ColumnDef<any>,
  ];

  return (
    <Box sx={{ p: 0, m: 0 }}>
      <MaterialReactTable
        columns={columns}
        data={dataObjects}
        // ✅ Table ko content ke hisaab se badhne do, container scroll handle karega
        muiTableProps={{
          sx: {
            tableLayout: 'auto',
            minWidth: 'max-content', // jitne columns, utni width
          },
        }}
        // ✅ Paper full-width, isse bottom toolbar (pagination) viewport ki width pe rahega
        muiTablePaperProps={{
          sx: {
            boxShadow: 'none',
            border: '0.1vw solid #e0e0e0',
            m: 0,
            width: '100%',
          },
        }}
        // ✅ Yahi horizontal + vertical scroll, pagination yahan se independent
        muiTableContainerProps={{
          sx: {
            maxWidth: '100%',
            maxHeight: '60vh',    // modal ke hisaab se adjust kar sakta hai
            overflowX: 'auto',
            overflowY: 'auto',
            scrollbarWidth: 'thin',
            scrollbarColor: '#888 #f1f1f1',
            '&::-webkit-scrollbar': { width: '1vh', height: '1vh' },
            '&::-webkit-scrollbar-track': {
              background: '#f1f1f1',
              borderRadius: '1vh',
            },
            '&::-webkit-scrollbar-thumb': {
              background: '#888',
              borderRadius: '1vh',
              '&:hover': { background: '#555' },
            },
            '&::-webkit-scrollbar-corner': { background: '#f1f1f1' },
          },
        }}
        muiTableHeadCellProps={{
          sx: {
            py: '0.5vh',
            px: '0.5vw',
            width: 'auto',
            fontSize: '1.7vh',
            fontWeight: 'bold',
            color: 'white',
            backgroundColor: '#990033',
            whiteSpace: 'nowrap',
            '& .MuiSvgIcon-root': {
              color: 'white !important',
            },
            '& .Mui-TableSortLabel-icon': {
              color: 'white !important',
            },
          },
        }}
        muiTableBodyCellProps={{
          sx: {
            py: 0,
            px: 1,
            fontSize: '0.85vw',
            whiteSpace: 'nowrap',
            borderRight: '0.1vw solid grey',
          },
        }}
        muiTableBodyRowProps={({ row }) => ({
          onClick: onRowClick ? () => onRowClick(row.original) : undefined,
          sx: {
            cursor: onRowClick ? 'pointer' : 'default',
            backgroundColor: row.index % 2 === 0 ? '#ffffff' : '#f0f0f0',
            '&:hover': {
              backgroundColor: onRowClick ? '#f5f5f5' : 'inherit',
            },
          },
        })}
        muiBottomToolbarProps={{
          sx: {
            minHeight: '6.5vh',
            py: 0,
            '& .MuiTablePagination-root': {
              fontSize: '2vh',
            },
          },
        }}
        enableColumnOrdering
        enableColumnDragging={false}
        enablePagination
        enableStickyHeader
        enableStickyFooter
        enableGrouping
        initialState={{
          pagination: { pageIndex: 0, pageSize },
        }}
        muiPaginationProps={{
          variant: 'outlined',
          shape: 'rounded',
          size: 'small',
        }}
        enableBottomToolbar
        enableTopToolbar={false}
      />
    </Box>
  );
};

export default CommonTableForKpiCards;
