// TrendDialog.tsx
import React, { useState } from "react";
import {
  Dialog,
  Box,
  Typography,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Collapse,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";

// Props for the dialog
interface TrendDialogProps {
  open: boolean;
  onClose: () => void;
  selectedState: string;
  trend?: { value: number; label: string };
}

// Dummy data with nested subData
interface DataRow {
  region: string;
  kpi: number;
  subData?: DataRow[];
}

const dummyData: DataRow[] = [
  {
    region: "North",
    kpi: 90,
    subData: [
      { region: "Zone A", kpi: 70 },
      { region: "Zone B", kpi: 80 },
    ],
  },
  {
    region: "South",
    kpi: 85,
    subData: [
      { region: "Zone C", kpi: 75 },
      { region: "Zone D", kpi: 95 },
    ],
  },
];

const TrendDialog: React.FC<TrendDialogProps> = ({ open, onClose, selectedState, trend }) => {
  const [expandedRows, setExpandedRows] = useState<number[]>([]);

  const toggleRow = (idx: number) => {
    setExpandedRows((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <IconButton
        onClick={onClose}
        sx={{ position: "absolute", right: 8, top: 2, color: "#333" }}
      >
        <CloseIcon />
      </IconButton>

      <Box sx={{ p: 3 }}>
        <Typography variant="h6" mb={2}>
          State: {selectedState} | Trend: {trend?.label}
        </Typography>

        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell></TableCell>
              <TableCell>Region</TableCell>
              <TableCell>KPI</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {dummyData.map((row, idx) => (
              <React.Fragment key={idx}>
                <TableRow>
                  <TableCell>
                    {row.subData ? (
                      <IconButton size="small" onClick={() => toggleRow(idx)}>
                        {expandedRows.includes(idx) ? (
                          <KeyboardArrowUpIcon />
                        ) : (
                          <KeyboardArrowDownIcon />
                        )}
                      </IconButton>
                    ) : null}
                  </TableCell>
                  <TableCell>{row.region}</TableCell>
                  <TableCell>{row.kpi}</TableCell>
                </TableRow>

                {row.subData && (
                  <TableRow>
                    <TableCell colSpan={3} sx={{ padding: 0, border: "none" }}>
                      <Collapse in={expandedRows.includes(idx)} timeout="auto" unmountOnExit>
                        <Box sx={{ pl: 4, py: 1 }}>
                          <Table size="medium">
                            <TableBody>
                              {row.subData.map((sub, subIdx) => (
                                <TableRow key={subIdx}>
                                  <TableCell></TableCell>
                                  <TableCell>{sub.region}</TableCell>
                                  <TableCell>{sub.kpi}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </Box>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                )}
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </Box>
    </Dialog>
  );
};

export default TrendDialog;
