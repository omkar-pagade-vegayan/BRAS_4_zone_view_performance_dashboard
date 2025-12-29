import { DownloadDone } from "@mui/icons-material";
import { Button } from "@mui/material";
import { download } from "export-to-csv";
import axiosClient from "../axiosData/axiosClient";
import { FAULT_DASHBOARD_LOGIC_DOWNLOAD } from "../axiosData/apis";

const DashboardLogic = () => {

  const DownloadDashboardLogic =async () => {
     const reportName = "/simplus/PortalFunctionalityLogic/BRAS_Perf_Faults_Dashboard_Logic.xlsx";
  const fileName = "BRAS_Perf_Faults_Dashboard_Logic.xlsx";

  try {
    const response = await axiosClient.get( FAULT_DASHBOARD_LOGIC_DOWNLOAD,
      {
        params: { id: reportName },
        responseType: "blob",
      }
    );

    if (!response.data) {
      console.error("Empty file");
      return;
    }

    const blob = new Blob([response.data], {
      type: response.headers["content-type"] || "application/octet-stream",
    });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (err) {
    console.error("Error downloading file", err);
  }
  }
  
  return (
    <Button
      variant="contained"
      onClick={() => DownloadDashboardLogic()} 
      sx={{
        minHeight: '3vh',
        minWidth: '6vh',
        width: "auto",
        alignSelf: "flex-start",
        px: '0.75vw',
        py: '0.2vw',
        fontSize: "1.8vh",
        fontWeight: 'bold',
        color: "#fff",
        backgroundColor: "#008080",
        borderRadius: '0.5vh',
        textTransform: "none",
      }}
    >
      Dashboard Logic
    </Button>
  );
};

export default DashboardLogic;