import Grid from "@mui/material/Grid";
import { Typography } from "@mui/material";
import { Box } from "@mui/material";
import LegendBox from "../common/LegendBox";

interface CountCardProps {
  zoneLabel: string;
  count: number | string;
}

const CountCard: React.FC<CountCardProps> = ({ zoneLabel, count }) => {
  const mainGridSx = {
    border: "0.1vw solid #007734",
    height: "6vh",
    width: "47vw !important",
    borderRadius: "1vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#52b4ab",
    color: "white",
    fontSize: "2.8vh",
    fontWeight: 600,
    gap: "3vh",
    position: "relative",
  } as const;

  return (
    <Grid sx={mainGridSx}>
      {/* center alignment zone + count */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "2.5vh",
          flex: 1,
        }}
      >
        <Typography
          sx={{
            fontWeight: 700,
            fontSize: "2.5vh",
            userSelect: "none",
            color: "white",
            cursor: "pointer",
            "&:hover": { textDecoration: "underline" },
          }}

          onClick={() => {
            // Extract "North" from "North Zone"
            const cleanZone = zoneLabel.replace(" Zone", "").trim();

            const base = `${window.location.origin}/VPortalBRASTest/bras/kpiDashboard/index.html#/detailed-kpi`;

            const url = `${base}?state=${encodeURIComponent(
              cleanZone
            )}&label=${encodeURIComponent(
              cleanZone
            )}&value=&zoneCount=${encodeURIComponent(count ?? "")}`;

            window.open(url, "_blank");
          }}
        >
          {zoneLabel}
        </Typography>

        <Typography
          sx={{
            fontWeight: 600,
            fontSize: "2vh",
            border: "0.1vh solid lightgray",
            px: "1vh",
            py: "0.7vh",
            width: "5vw",
            display: "flex",
            justifyContent: "center",
            borderRadius: "1.1vh",
            backgroundColor: "#9dedef",
            boxShadow: "0 5px 12px rgb(0 0 0 / 15%)",
          }}
        >
          {count}%
        </Typography>
      </Box>

      {/* Right aligned Legend */}
      <Box sx={{ position: "absolute", right: "0.8vw" }}>
        <LegendBox />
      </Box>
    </Grid>
  );
};

export default CountCard;
