// TrendBar.tsx
import { Box } from "@mui/material";

interface TrendBarProps {
  trendsData?: { value: number; label: string; date?: string }[];
  getColorByValue?: (val: number) => string;
  mt?: string;
  onTrendClick?: (trend: { value: number; label: string }) => void;
}

const TrendBar: React.FC<TrendBarProps> = ({ trendsData = [], getColorByValue, mt = "1vh", onTrendClick }) => {
  const equalWidth = trendsData.length > 0 ? `${100 / trendsData.length}%` : "0%";

  const defaultGetColorByValue = (val: number) => {
    if (val >= 80) return "#007734ff";
    if (val >= 60) return "#3CB371";
    if (val >= 40) return "#00cf80ff";
    if (val >= 20) return "#eac500";
    return "#E74C3C";
  };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "flex-start",
        width: "18vw",
        marginTop: mt,
        gap: 0,
      }}
    >
      {trendsData.map(({ value, label }, index) => {
        const isLast = index === trendsData.length - 1;
        return (
          <Box
            key={index}
            sx={{ width: equalWidth, marginRight: 0 }}
            onClick={() => onTrendClick && onTrendClick({ value, label })}
          >
            <Box
              sx={{
                height: isLast ? "4.5vh" : "3.5vh",
                flex: 1,
                backgroundColor: getColorByValue ? getColorByValue(value) : defaultGetColorByValue(value),
                borderRadius: "0.5vh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                color: "#fff",
                fontWeight: "bold",
                fontSize: "1.5vh",
                boxShadow: isLast ? "0 0 8px rgba(0,0,0,0.3)" : "inset 0 0 2px rgba(0,0,0,0.1)",
                borderRight: isLast ? "none" : "0.1vw solid #fff",
                cursor: "pointer",
                transition: "transform 0.2s ease, box-shadow 0.2s ease",
                "&:hover": { transform: "scale(1.05)", boxShadow: "0 0 6px rgba(0,0,0,0.25)" },
              }}
            >
              {label}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
};

export default TrendBar;
