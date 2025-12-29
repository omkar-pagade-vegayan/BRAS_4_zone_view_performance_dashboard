import { Grid } from "@mui/material";
import North from "../../../components/kpidashboard/north";
import South from "../../../components/kpidashboard/south";
import East from "../../../components/kpidashboard/east";
import West from "../../../components/kpidashboard/west";
const kpiDashboard = () => {

  return (

    <Grid
      container
      spacing={"1vh"}
      sx={{ marginTop: "7vh", marginLeft: "1.5vh", width: "98vw" }}
    >
      <Grid size={{ md: 6 }}>
        <North />
      </Grid>
      <Grid size={{ md: 6 }}>
        <South />
      </Grid>
      <Grid size={{ md: 6 }}>
        <East />
      </Grid>
      <Grid size={{ md: 6 }}>
        <West />
      </Grid>
    </Grid>
    // </Box>
  );
};

export default kpiDashboard;
