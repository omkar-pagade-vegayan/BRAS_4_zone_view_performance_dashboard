// import React from "react";
// import {
//   Box,
//   Card,
//   CardContent,
//   Typography,
//   Divider,
//   Grid,
// } from "@mui/material";
// import { useState } from "react";

// import MemoryIcon from "@mui/icons-material/Memory";
// import NetworkCheckIcon from "@mui/icons-material/NetworkCheck";
// import SpeedIcon from "@mui/icons-material/Speed";
// import SettingsIcon from "@mui/icons-material/Settings";
// import TrendingUpIcon from "@mui/icons-material/TrendingUp";
// import AccessTimeIcon from "@mui/icons-material/AccessTime";
// import DnsIcon from "@mui/icons-material/Dns";

// import { useKpiAlarmData } from "../components/kpidashboard/KpiData";
// import type { SubRow, MainKpiRow } from "../components/kpidashboard/KpiData";

// const KPI_CARDS = [
//   { name: "Main KPI", icon: <MemoryIcon color="primary" /> },
//   { name: "Capacity KPI", icon: <SpeedIcon color="primary" /> },
//   { name: "Network Health KPI", icon: <NetworkCheckIcon color="primary" /> },
//   { name: "Service KPI", icon: <SettingsIcon color="primary" /> },
//   { name: "Service Improvement", icon: <TrendingUpIcon color="primary" /> },
//   { name: "Latency", icon: <AccessTimeIcon color="primary" /> },
//   { name: "Node Details", icon: <DnsIcon color="primary" /> },
// ];

// const getSeverityColor = (sev?: string) => {
//   switch (sev) {
//     case "P0":
//       return "#00B050";
//     case "P1":
//       return "#E74C3C";
//     case "P2":
//       return "#FFA500";
//     default:
//       return "#CCC";
//   }
// };

// const DetailedKPIViewCards: React.FC<{
//   selectedDate: string;
//   selectedZone: string;
// }> = ({ selectedDate, selectedZone }) => {
//   const { mainTable, subTable } = useKpiAlarmData(selectedDate, selectedZone);
//   const [selectedNode, setSelectedNode] = useState<string | null>(null);

//   const nodeData = [
//     { node: "Node-A1", score: 98 },
//     { node: "Node-B1", score: 92 },
//     { node: "Node-C1", score: 85 },
//     { node: "Node-D1", score: 78 },
//     { node: "Node-E1", score: 69 },
//     { node: "Node-F1", score: 58 },
//     { node: "Node-G1", score: 45 },
//   ];

//   // Dummy subKPI data per node
//   const nodeSubDetails: Record<string, { name: string; value: number }[]> = {
//     "Node-A1": [
//       { name: "CPU Usage", value: 87 },
//       { name: "Memory Usage", value: 72 },
//       { name: "Latency", value: 65 },
//     ],
//     "Node-B1": [
//       { name: "CPU Usage", value: 91 },
//       { name: "Memory Usage", value: 70 },
//     ],
//     "Node-C1": [
//       { name: "CPU Usage", value: 64 },
//       { name: "Memory Usage", value: 58 },
//       { name: "Packet Loss", value: 15 },
//     ],
//   };

//   return (
//     <Box sx={{ display: "flex", gap: 2, p: 2, height: "92vh" }}>
//       {/* Left side grid */}
//       <Grid container spacing={2} sx={{ width: "75%", height: "100%" }}>
//         {KPI_CARDS.slice(0, 6).map((card, index) => {
//           const isMainKpiCard = card.name === "Main KPI";
//           const dataToShow = isMainKpiCard
//             ? mainTable
//             : subTable.filter(
//                 (s) =>
//                   s.MainKPI?.toLowerCase().trim() ===
//                   card.name.toLowerCase().trim()
//               );

//           // Find performance score from mainTable for this KPI
//           const mainKpiMatch = mainTable.find(
//             (m) =>
//               m.MainKPI?.toLowerCase().trim() === card.name.toLowerCase().trim()
//           );
//           const mainKpiScore = mainKpiMatch
//             ? mainKpiMatch.Performance?.replace("%", "")
//             : "-";

//           return (
//             <Grid key={index} size={{ xs: 12, md: 4 }}>
//               <Card
//                 sx={{
//                   height: "43vh",
//                   display: "flex",
//                   flexDirection: "column",
//                   justifyContent: "flex-start",
//                   borderRadius: "1.04vw",
//                   boxShadow: isMainKpiCard
//                     ? "0 6px 25px rgba(0, 0, 0, 0.2)"
//                     : "0 4px 15px rgba(0, 0, 0, 0.1)",
//                   background: isMainKpiCard
//                     ? "linear-gradient(135deg, #c2dffe 0%, #d7f6ff 100%)"
//                     : "#fff",
//                   color: isMainKpiCard ? "#fff" : "#000",
//                   overflowY: isMainKpiCard ? "hidden" : "scroll",
//                   transition: "transform 0.2s ease, box-shadow 0.3s ease",
//                   ...(!isMainKpiCard && {
//                     "&:hover": {
//                       transform: "scale(1.03)",
//                       backgroundColor: "rgb(243 255 247)",
//                     },
//                   }),
//                 }}
//               >
//                 <CardContent>
//                   <Box
//                     display="flex"
//                     alignItems="center"
//                     gap={1}
//                     sx={{
//                       backgroundColor: isMainKpiCard ? "#99b9ff" : "white",
//                       borderRadius: isMainKpiCard ? "1vh" : "",
//                       padding: isMainKpiCard ? "1vh" : "",
//                     }}
//                   >
//                     {card.icon}
//                     <Typography
//                       variant="h6"
//                       sx={{
//                         fontWeight: 600,
//                         fontSize: "1.8vh",
//                         display: "flex",
//                         alignItems: "center",
//                         gap: "0.4vw",
//                       }}
//                     >
//                       {card.name}
//                       {!isMainKpiCard && (
//                         <Typography
//                           variant="body2"
//                           sx={{
//                             fontWeight: 600,
//                             color: "black",
//                             backgroundColor: "#c4e1ff",
//                             width: "5vw",
//                             padding: "0vh",
//                             height: "3vh",
//                             justifyContent: "center",
//                             display: "flex",
//                             alignSelf: "center",
//                             alignItems: "end",
//                             borderRadius: "1vh",
//                             marginLeft: "3vh",
//                             fontSize: "1.8vh",
//                             boxShadow: " 0 3px 7px rgb(0 0 0 / 10%)",
//                           }}
//                         >
//                           {mainKpiScore !== "-" ? `${mainKpiScore}%` : "-"}
//                         </Typography>
//                       )}
//                     </Typography>
//                   </Box>

//                   <Divider sx={{ my: 1 }} />

//                   {dataToShow.length > 0 ? (
//                     dataToShow.map((item, i) => {
//                       const { label, valueStr, value, color } = isMainKpiCard
//                         ? {
//                             label: (item as MainKpiRow).MainKPI,
//                             valueStr: (item as MainKpiRow).Performance?.replace(
//                               "%",
//                               ""
//                             ),
//                             value: Math.min(
//                               Number(
//                                 (item as MainKpiRow).Performance?.replace(
//                                   "%",
//                                   ""
//                                 )
//                               ) || 0,
//                               100
//                             ),
//                             color: getSeverityColor(
//                               (item as MainKpiRow).Severity
//                             ),
//                           }
//                         : {
//                             label: (item as SubRow).KpiName,
//                             valueStr: (
//                               item as SubRow
//                             ).SubKpiPerformance?.replace("%", ""),
//                             value: Math.min(
//                               Number(
//                                 (item as SubRow).SubKpiPerformance?.replace(
//                                   "%",
//                                   ""
//                                 )
//                               ) || 0,
//                               100
//                             ),
//                             color: getSeverityColor((item as SubRow).Severity),
//                           };

//                       return (
//                         <Box
//                           key={i}
//                           sx={{
//                             display: "flex",
//                             alignItems: "center",
//                             justifyContent: "space-between",
//                             mb: 1.2,
//                             p: 0.8,
//                             borderRadius: "1vh",
//                             backgroundColor: "#f8f9fa",
//                           }}
//                         >
//                           <Typography
//                             variant="body2"
//                             sx={{
//                               fontWeight: 600,
//                               whiteSpace: "nowrap",
//                               overflow: "hidden",
//                               textOverflow: "ellipsis",
//                               width: "45%",
//                             }}
//                           >
//                             {label}
//                           </Typography>

//                           <Box
//                             sx={{
//                               flexGrow: 1,
//                               mx: 1,
//                               backgroundColor: "#e9ecef",
//                               borderRadius: "1vh",
//                               height: "2.5vh",
//                               overflow: "hidden",
//                             }}
//                           >
//                             <Box
//                               sx={{
//                                 width: `${value}%`,
//                                 height: "100%",
//                                 backgroundColor: color,
//                                 borderRadius: "1vh",
//                                 transition: "width 0.6s ease-in-out",
//                               }}
//                             />
//                           </Box>

//                           <Typography
//                             variant="body2"
//                             sx={{
//                               fontWeight: 600,
//                               color: "#555",
//                               minWidth: "2.083vw",
//                               textAlign: "right",
//                             }}
//                           >
//                             {valueStr}%
//                           </Typography>
//                         </Box>
//                       );
//                     })
//                   ) : (
//                     <Typography variant="body2" color="text.secondary">
//                       No sub KPI data
//                     </Typography>
//                   )}
//                 </CardContent>
//               </Card>
//             </Grid>
//           );
//         })}
//       </Grid>

//       {/* Right side card */}
//       <Box sx={{ width: "25%", height: "100%" }}>
//         <Card
//           sx={{
//             height: "100%",
//             borderRadius: 3,
//             boxShadow: 3,
//             display: "flex",
//             flexDirection: "column",
//           }}
//         >
//           {/* --- TOP PART: Node List --- */}
//           <CardContent
//             sx={{
//               flex: "1 1 50%",
//               overflowY: "auto",
//               borderBottom: "1px solid #ddd",
//             }}
//           >
//             <Box display="flex" alignItems="center" gap={1} mb={1}>
//               {KPI_CARDS[6].icon}
//               <Typography
//                 variant="h6"
//                 sx={{ fontWeight: 600, fontSize: "1.8vh" }}
//               >
//                 Node Details
//               </Typography>
//             </Box>
//             <Divider sx={{ mb: 1 }} />

//             {nodeData.map((n, i) => (
//               <Box
//                 key={i}
//                 onClick={() => setSelectedNode(n.node)}
//                 sx={{
//                   display: "flex",
//                   alignItems: "center",
//                   justifyContent: "space-between",
//                   mb: 1.2,
//                   p: 1,
//                   borderRadius: "0.8vh",
//                   backgroundColor:
//                     selectedNode === n.node ? "#e0f2fe" : "#f9fafb",
//                   border:
//                     selectedNode === n.node
//                       ? "1.5px solid #60a5fa"
//                       : "1px solid #e5e7eb",
//                   boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
//                   cursor: "pointer",
//                   transition: "all 0.25s ease",
//                   "&:hover": { transform: "scale(1.02)" },
//                 }}
//               >
//                 {/* Node name */}
//                 <Typography
//                   variant="body2"
//                   sx={{
//                     fontWeight: 600,
//                     fontSize: "1.7vh",
//                     color: "#333",
//                     width: "60%",
//                     overflow: "hidden",
//                     textOverflow: "ellipsis",
//                     whiteSpace: "nowrap",
//                   }}
//                 >
//                   {n.node}
//                 </Typography>

//                 {/* Colored score box only */}
//                 <Typography
//                   variant="body2"
//                   sx={{
//                     fontWeight: 700,
//                     fontSize: "1.7vh",
//                     color: "#fff",
//                     background:
//                       i === 0
//                         ? "linear-gradient(90deg, #10b981, #34d399)"
//                         : i === 1
//                         ? "linear-gradient(90deg, #3b82f6, #60a5fa)"
//                         : i === 2
//                         ? "linear-gradient(90deg, #facc15, #fde047)"
//                         : "linear-gradient(90deg, #9ca3af, #d1d5db)",
//                     px: 1.4,
//                     py: 0.4,
//                     borderRadius: "1vh",
//                     minWidth: "3.5vw",
//                     textAlign: "center",
//                     boxShadow: "0 2px 5px rgba(0,0,0,0.15)",
//                   }}
//                 >
//                   {n.score}
//                 </Typography>
//               </Box>
//             ))}
//           </CardContent>

//           {/* --- BOTTOM PART: Sub KPI Details --- */}
//           <CardContent
//             sx={{
//               flex: "1 1 50%",
//               overflowY: "auto",
//               backgroundColor: "#f9fafb",
//             }}
//           >
//             <Box display="flex" alignItems="center" gap={1} mb={1}>
//               {/*  icon before title */}
//               <TrendingUpIcon color="primary" sx={{ fontSize: "2vh" }} />
//               <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
//                 {selectedNode
//                   ? `${selectedNode} - Sub KPI Details`
//                   : "Select a node to view details"}
//               </Typography>
//             </Box>
//             <Divider sx={{ mb: 1 }} />

//             {selectedNode && nodeSubDetails[selectedNode] ? (
//               nodeSubDetails[selectedNode].map((sub, idx) => (
//                 <Box
//                   key={idx}
//                   sx={{
//                     display: "flex",
//                     alignItems: "center",
//                     justifyContent: "space-between",
//                     mb: 1,
//                     p: 1,
//                     borderRadius: "0.6vh",
//                     backgroundColor: "#fff",
//                     boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
//                   }}
//                 >
//                   <Typography sx={{ fontWeight: 600, fontSize: "1.6vh" }}>
//                     {sub.name}
//                   </Typography>
//                   <Typography
//                     sx={{
//                       fontWeight: 700,
//                       fontSize: "1.6vh",
//                       color: sub.value > 80 ? "#16a34a" : "#dc2626",
//                     }}
//                   >
//                     {sub.value}%
//                   </Typography>
//                 </Box>
//               ))
//             ) : (
//               <Typography variant="body2" color="text.secondary">
//                 {selectedNode
//                   ? "No subdetails available."
//                   : "No node selected."}
//               </Typography>
//             )}
//           </CardContent>
//         </Card>
//       </Box>
//     </Box>
//   );
// };

// export default DetailedKPIViewCards;
