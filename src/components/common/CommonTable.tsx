
import React from 'react';
import { Box } from '@mui/material';
import { MaterialReactTable, type MRT_ColumnDef } from 'material-react-table';

interface CommonTableProps {
  columnOrder: string[]; // global column array
  dataObjects: Record<string, any>[]; // API se aya object array
  pageSize?: number;
  onRowClick?: (row: Record<string, any>) => void;
}

const CommonTable: React.FC<CommonTableProps> = ({
  columnOrder,
  dataObjects,
  pageSize = 10,
  onRowClick,
}) => {
  if (!dataObjects || dataObjects.length === 0) return null;

  // Columns: content-based, small base size
  const columns: MRT_ColumnDef<any>[] = columnOrder.map((col) => ({
    accessorFn: (row) => row[col], // safely access any key
    id: col,
    header: col,
    size: 10,
    minSize: 10,
    maxSize: 600,
  }));

  // Optional: ordered copy, if needed
  const orderedData = dataObjects.map((obj) =>
    columnOrder.reduce((acc, key) => {
      acc[key] = obj[key] ?? '';
      return acc;
    }, {} as Record<string, any>),
  );

  return (
    <Box sx={{ p: 0, m: 0 }}>
      <MaterialReactTable
        columns={columns}
        data={orderedData}

        // ✅ Table width = content width (jitne columns utni width)
        muiTableProps={{
          sx: {
            tableLayout: 'auto',
            minWidth: 'max-content',
          },
        }}

        // ✅ Paper full-width ⇒ pagination/container fixed, table andar scroll
        muiTablePaperProps={{
          sx: {
            boxShadow: 'none',
            border: '0.1vw solid #e0e0e0',
            m: 0,
            width: '100%',
          },
        }}

        // ✅ Scrollbar (horizontal + vertical) same as dusre table
        muiTableContainerProps={{
          sx: {
            maxWidth: '100%',
            maxHeight: '60vh', // modal ke hisab se adjust kar sakta hai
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

export default CommonTable;