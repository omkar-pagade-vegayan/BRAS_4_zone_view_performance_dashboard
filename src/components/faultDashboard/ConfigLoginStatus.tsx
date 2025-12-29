import { useState } from "react";
import { Box, Button, Typography } from "@mui/material";

import type { DynamicTableRow } from "../../store/types";
import axiosClient from "../axiosData/axiosClient";
import { CONFIG_STATUS_REPORT } from "../axiosData/apis";
import CommonDialog from "../common/CommonDialog";
import CommonTable from "../common/CommonTable";
import ExcelDownloadButton from "../common/ExcelDownloadButton";

const ConfigLoginStatus = () => {
  const [open, setOpen] = useState(false);
  const [tableData, setTableData] = useState<DynamicTableRow[]>([]);

  const fetchTabledata = async () => {
    try {
      const response = await axiosClient.get(CONFIG_STATUS_REPORT);
      if (response.status === 200) {
        setOpen(true);
        setTableData(response.data);
      }
    } catch (error) {
      console.error("Error fetching config status data:", error);
    }
  };

  return (
    <>
      {/* Button */}
      <Button
        variant="contained"
        sx={{
          minHeight: '4vh',
          minWidth: "8vh",
          width: "auto",
          alignSelf: "flex-start",
          px: '1vh',
          py: '0.3vh',
          fontSize: "1.56vh",
          fontWeight: 'bold',
          color: "#fff",
          backgroundColor: "#008080",
          borderRadius: 1,
          textTransform: "none",
          // "&:hover": {
          //   backgroundColor: "#800026",
          // },
        }}
        onClick={fetchTabledata}
      >
        Config Login Status
      </Button>

      {/* Popup Dialog */}
      <CommonDialog open={open} onClose={() => setOpen(false)}
        title={
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="h6">Config Login Status</Typography>
            {tableData.length > 1 && (
              <ExcelDownloadButton
                data={tableData.slice(1)} // Exclude header row
                fileName="ConfigLoginStatus"
              />
            )}
          </Box>
        }
        maxWidth="lg"
      >
        {tableData.length > 1 ? (
          <CommonTable
            columnOrder={Object.keys(tableData[0])}
            dataObjects={tableData.slice(1)}
            pageSize={5}
          />
        ) : (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
              width: "100%",
            }}
          >
            <Typography
              variant="h6"
              fontWeight="bold"
              sx={{ border: "1px solid black", borderRadius: "8px", p: 1 }}
            >
              No Data Available
            </Typography>
          </Box>
        )}
      </CommonDialog>     
    </>
  );
};
export default ConfigLoginStatus;

