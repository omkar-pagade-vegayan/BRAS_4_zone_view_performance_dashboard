import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Typography,
} from "@mui/material";
import TrendBar from "../kpidashboard/TrendBar";

interface Trend {
  value: number;
  label: string;
  date?: string;
}

interface CardWithTrends {
  id: number;
  title: string;
  trendData: Trend[];
}

interface ZoneWiseProps {
  groupTitle?: string;
  cards?: CardWithTrends[];
  getColorByValue?: (val: number) => string;
  onTrendClick?: (trend: Trend) => void;
}

const ZoneWiseView: React.FC<ZoneWiseProps> = ({
  groupTitle,
  cards = [],
  getColorByValue,
  onTrendClick,
}) => {
  // 🔹 Extract labels from the first card’s trend data (they’re same for all)
  const sharedLabels = cards[0]?.trendData?.map((t) => t.date) || [];

  return (
    <Box>
      {/* Group Title */}
      {groupTitle && (
        <Typography
          variant="h6"
          sx={{
            textAlign: "center",
            fontWeight: 600,
            mb: 2,
            fontSize: "2vh",
          }}
        >
          {groupTitle}
        </Typography>
      )}
      {/* 🔹 Shared Label Row (Weeks/Dates) */}
      {sharedLabels.length > 0 && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            width: "100%",
            mt: 1,
            pr: "17vh",
            gap: 0,
            ml: "23vh",
          }}
        >
          {sharedLabels.map((label, i) => (
            <Box
              key={i}
              sx={{
                width: `${100 / sharedLabels.length}%`,
                textAlign: "center",
              }}
            >
              <Typography
                sx={{ fontSize: "1.4vh", fontWeight: 500, color: "#333" }}
              >
                {label}
              </Typography>
            </Box>
          ))}
        </Box>
      )}
      {/* KPI Cards */}
      {cards.map(({ id, title, trendData }) => (
        <Box
          key={id}
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1.5vh",
            mb: "1vh",
          }}
        >
          {/* KPI Title Card */}
          <Card
            sx={{
              flex: "0 0 40%",
              boxShadow: 1,
              borderRadius: "0.5vh",
              borderLeft: "1vh solid #52b4ab",
            }}
          >
            <CardActionArea>
              <CardContent sx={{ p: "0.8vh" }}>
                <Typography
                  variant="h6"
                  sx={{
                    fontSize: "2vh",
                    textAlign: "center",
                    color: "#333",
                    fontWeight: 600,
                  }}
                >
                  {title}
                </Typography>
              </CardContent>
            </CardActionArea>
          </Card>

          {/* Trend Bars */}
          <Box sx={{ flex: 1 }}>
            <TrendBar
              trendsData={trendData}
              getColorByValue={getColorByValue}
              mt="0"
              onTrendClick={onTrendClick}
            />
          </Box>
        </Box>
      ))}
    </Box>
  );
};

export default ZoneWiseView;
