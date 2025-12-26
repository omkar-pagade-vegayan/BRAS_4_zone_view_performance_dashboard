// import "./App.css";
// import { BrowserRouter, Routes, Route } from "react-router-dom";
// import KpiDashboard from "./pages/kpiDashboard";
// import DetailedKPIView from "./pages/DetailedKPIView";
// import { createTheme, ThemeProvider, CssBaseline } from "@mui/material";
// import "leaflet/dist/leaflet.css";

// const theme = createTheme({
//   typography: {
//     fontFamily: "'Poppins', 'Roboto', 'Helvetica', 'Arial', sans-serif",
//     h1: { fontSize: "3vh", fontWeight: 600 },
//     h2: { fontSize: "2.6vh", fontWeight: 600 },
//     h3: { fontSize: "2.3vh", fontWeight: 600 },
//     h4: { fontSize: "2vh", fontWeight: 600 },
//     h5: { fontSize: "1.8vh", fontWeight: 500 },
//     h6: { fontSize: "1.6vh", fontWeight: 500 },
//     body1: { fontSize: "1.5vh", color: "#222", lineHeight: 1.4 },
//     body2: { fontSize: "1.4vh", color: "#333", lineHeight: 1.4 },
//     button: {
//       textTransform: "none",
//       fontSize: "1.5vh",
//       fontWeight: 600,
//       letterSpacing: "0.05vh",
//     },
//   },
//   palette: {
//     background: { default: "#f9f9f9" },
//     text: { primary: "#222" },
//   },
// });

// function App() {
//   return (
//     <ThemeProvider theme={theme}>
//       <CssBaseline />
//       <BrowserRouter basename="/VPortalBRASUAT/bras/kpiDashboard/index.html">
//         <Routes>
//           <Route path="/" element={<KpiDashboard />} />
//           <Route path="/detailed-kpi" element={<DetailedKPIView />} />
//         </Routes>
//       </BrowserRouter>
//     </ThemeProvider>
//   );
// }

// export default App;

import "./App.css";
import { HashRouter, Routes, Route } from "react-router-dom"; // <-- HashRouter
import KpiDashboard from "./pages/kpiDashboard";
import DetailedKPIView from "./pages/DetailedKPIView";
import { createTheme, ThemeProvider, CssBaseline } from "@mui/material";
import "leaflet/dist/leaflet.css";
import "./index.css"

const theme = createTheme({
  typography: {
    fontFamily: "'Poppins', 'Roboto', 'Helvetica', 'Arial', sans-serif",
    h1: { fontSize: "3vh", fontWeight: 600 },
    h2: { fontSize: "2.6vh", fontWeight: 600 },
    h3: { fontSize: "2.3vh", fontWeight: 600 },
    h4: { fontSize: "2vh", fontWeight: 600 },
    h5: { fontSize: "1.8vh", fontWeight: 500 },
    h6: { fontSize: "1.6vh", fontWeight: 500 },
    body1: { fontSize: "1.5vh", color: "#222", lineHeight: "1.4" },
    body2: { fontSize: "1.8vh", color: "#333", lineHeight: 1.4 },
    button: {
      textTransform: "none",
      fontSize: "1.5vh",
      fontWeight: 600,
      letterSpacing: "0.05vh",
    },
  },
  palette: { background: { default: "#f9f9f9" }, text: { primary: "#222" } },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <HashRouter>
        <Routes>
          <Route path="/" element={<KpiDashboard />} />
          <Route path="/detailed-kpi" element={<DetailedKPIView />} />
        </Routes>
      </HashRouter>
    </ThemeProvider>
  );
}

export default App;
