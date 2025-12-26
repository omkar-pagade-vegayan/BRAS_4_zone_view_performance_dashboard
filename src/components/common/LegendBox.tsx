import { Box } from "@mui/material";

const LegendBox = () => {
  return (
    <Box
      sx={{
        display: "flex",
        gap: "1vw",
        alignItems: "center",
        mt: "0.2vh",
        // mb: "0.8vh",
        justifyContent: "end",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: "0.4vw" }}>
        <Box sx={{ width: "1.4vh", height: "1.4vh", bgcolor: "#00B050", border: "1px solid #555" }} />
        <span style={{ fontSize: "1.7vh", fontWeight: 700 }}>&gt;95%</span>
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: "0.4vw" }}>
        <Box sx={{ width: "1.4vh", height: "1.4vh", bgcolor: "#FFA500", border: "1px solid #555" }} />
        <span style={{ fontSize: "1.7vh", fontWeight: 700 }}>90 - 95%</span>
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: "0.4vw" }}>
        <Box sx={{ width: "1.4vh", height: "1.4vh", bgcolor: "#E74C3C", border: "1px solid #555" }} />
        <span style={{ fontSize: "1.7vh", fontWeight: 700 }}>&lt; 90%</span>
      </Box>
    </Box>
  );
};

export default LegendBox;