import { Box, Button,Typography } from "@mui/material";
import { useState } from "react";
import type { DynamicTableRow } from "../../store/types";
import axiosClient from "../axiosData/axiosClient";
import { SNMP_STATUS } from "../axiosData/apis";
import CommonDialog from "../common/CommonDialog";
import CommonTable from "../common/CommonTable";

const SNMPStatus = () => {
  const [open, setOpen] = useState(false);
  const [tableData, setTableData] = useState<DynamicTableRow[]>([]);

  const fetchTabledata = async () => {
    try {
      const response = await axiosClient.get(SNMP_STATUS);
      if (response.status === 200) {
        console.log("SNPM data: ",response.data);
        
        setOpen(true)
        setTableData(response.data);
      }
    } catch (error) {
      console.error("Error fetching config status data:", error);
    }
  }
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
          py: '0.5vh',
          fontSize: "1.56vh",
          fontWeight: 'bold',
          color: "#fff",
          backgroundColor: "#008080",
          borderRadius: '0.5vh',
          textTransform: "none",
          // "&:hover": {
          //   backgroundColor: "#800026",
          // },
        }}
        onClick={() => {
          fetchTabledata();
          // setOpen(true)
        }
        }
      >
        SNMP Status
      </Button>

      {/* Popup Dialog */}
      <CommonDialog open={open} onClose={() => setOpen(false)} title="SNMP Status" maxWidth="lg">
        {
          tableData.length > 0 ?
            <CommonTable
              columnOrder={tableData.length > 0 ? Object.keys(tableData[0]) : []}
              dataObjects={tableData}
              pageSize={5}
            /> :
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
                sx={{
                  border: "1px solid black",
                  borderRadius: '8px',
                  p: 1
                }}
              >
                No Data Available
              </Typography>
            </Box>
        }

      </CommonDialog>
    </>
  );
};
export default SNMPStatus;