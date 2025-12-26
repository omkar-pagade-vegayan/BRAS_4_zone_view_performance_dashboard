import { Box, Typography } from "@mui/material";

interface TableRow {
  [key: string]: string | number;
}

interface DetailsTableProps {
  title?: string;
  columns: string[];
  data: TableRow[];
}

const DetailsTable: React.FC<DetailsTableProps> = ({ title, columns, data }) => {
  return (
    <Box sx={{ mb: 2 }}>
      {title && (
        <Typography sx={{ fontWeight: 600, mb: 1, fontSize: "1.5vh" }}>
          {title}
        </Typography>
      )}
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginBottom: "1vh",
        }}
      >
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col}
                style={{
                  border: "1px solid #ccc",
                  padding: "0.6vh 0.8vw",
                  textAlign: "left",
                  backgroundColor: "#f0f0f0",
                  fontWeight: 600,
                }}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={idx}>
              {columns.map((col) => (
                <td
                  key={col}
                  style={{
                    border: "1px solid #ccccccff",
                    padding: "0.6vh 0.8vw",
                  }}
                >
                  {row[col]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Box>
  );
};

export default DetailsTable;
