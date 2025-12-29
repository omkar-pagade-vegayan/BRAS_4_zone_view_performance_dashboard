import { Box, Typography, Chip, Paper } from "@mui/material";
import { useEffect, useState } from "react";
import CommonDialog from "../common/CommonDialog";
import CommonTable from "../common/CommonTable";
import { type DynamicTableRow } from "../../store/types";
import { type FlagSummaryItem } from "../../store/FaultDashboardSlice";
import { useAppSelector } from "../../utils/customHooks/reactDataHooks";
import axiosClient from "../axiosData/axiosClient";
import { FAULT_DASHBOARD_SEVERITY_WISE_DATA_FETCH } from "../axiosData/apis";

interface FlagStats {
    flag: string;
    cnt: string;
}

const SeverityCountBox = ({
    getSeverityName,
    getChipColor,
    StyledPaper,
    SeverityRow,
    SeverityLabel,
}: {
    getSeverityName: (flag: string) => string;
    getChipColor: (flag: string, cnt: string) => "#67E678" | "#f74346" | "#db0021" | "#b0051f" | "#ff9800";
    StyledPaper: any;
    SeverityRow: any;
    SeverityLabel: any;
}) => {

    const [flagStats, setFlagStats] = useState<FlagSummaryItem[]>([]);
    const [tableData, setTableData] = useState<DynamicTableRow[]>([]);
    const [open, setOpen] = useState(false);
    const [dialogTitle, setDialogTitle] = useState("");
    const flagSummary = useAppSelector(
        (state) => state.faultDashboard.data?.flagSummary ?? []
    ) as FlagSummaryItem[];

    useEffect(() => {
        setFlagStats(flagSummary || []);
    }, [flagSummary]);

    console.log("flag_summary :", flagSummary);

    const extractCleanFlag = (flag: string) => {
        return flag.split("(")[0];   // take string before '('
    };

    const handleSeverityDataFetchCLick = async (flag: any) => {
        if (!flag) return;

        const cleanFlag = extractCleanFlag(flag);  // ⬅️ Clean flag here

        if (cleanFlag === 'P0') return;

        try {
            const response = await axiosClient.get(
                `${FAULT_DASHBOARD_SEVERITY_WISE_DATA_FETCH}${cleanFlag}`
            );

            if (response.status === 200) {
                setTableData(response.data);
                setOpen(true);
                setDialogTitle(`Severity wise downlink for: ${cleanFlag}`);
            }

        } catch (error) {
            console.error(error);
        }
    };


    return (
        <StyledPaper
            elevation={3}
            sx={{
                padding: "0.3vh",
                minHeight: '19vh',
                maxWidth: "15vw",
            }}
        >
            <Box sx={{
                display: 'flex',
                justifyContent: 'space-around',
                borderBottom: "0.1vw solid #eee",
                paddingBottom: "0.5vh",
                marginBottom: "01vh"
            }}>
                <Typography
                    variant="subtitle2"
                    sx={{
                        fontWeight: "bold",
                        color: "#ffff",
                        fontSize: "1.5vh",
                        textAlign: "center",
                    }}
                >
                    Severity
                </Typography>
                <Typography
                    variant="subtitle2"
                    sx={{
                        fontWeight: "bold",
                        color: "#ffff",
                        fontSize: "1.5vh",
                        textAlign: "center",
                    }}
                >
                    Count
                </Typography>
            </Box>
            <Box
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0px",
                }}
            >
                {flagStats.map((stat) => (
                    <SeverityRow key={stat.flag}>
                        <SeverityLabel sx={{ fontSize: "1.6vh",
                            px:'0.5vh', fontWeight: "normal",
                             color: '#ffffff' }}>
                            {getSeverityName(stat.flag)}
                        </SeverityLabel>
                        <Chip
                            onClick={() => handleSeverityDataFetchCLick(stat.flag)}
                            label={stat.count}
                            size="small"
                            sx={{
                                cursor: stat.flag === 'P0' ? 'default' : 'pointer',
                                fontSize: "1.5vh",
                                width: '3.6vw',
                                height: "2vh",
                                border: '0.1vw solid black',
                                color: stat.flag === 'P0' ? '#000000' : '#ffff',
                                ":hover": {
                                    opacity: stat.flag === 'No Faults' ? 1 : 0.8,
                                    backgroundColor: getChipColor(stat.flag, stat.count),
                                },
                                padding: '1vh',
                                backgroundColor: getChipColor(stat.flag, stat.count),
                                minWidth: "4.5vh",
                                "& .MuiChip-label": {
                                    paddingX: "0.5vh",
                                },
                            }}
                        />
                    </SeverityRow>
                ))}
            </Box>
            <CommonDialog open={open} onClose={() => setOpen(false)} title={dialogTitle} maxWidth="lg">
                {tableData.length > 1
                    ?
                    <CommonTable
                        columnOrder={tableData.length > 0 ? Object.keys(tableData[0]) : []}
                        dataObjects={tableData.slice(1)}
                        pageSize={20}
                    />
                    :
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",  // horizontal center
                            alignItems: "center",      // vertical center
                            height: "100%",            // fill parent height
                            width: "100%",             // fill parent width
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
        </StyledPaper>
    );
}

export default SeverityCountBox;