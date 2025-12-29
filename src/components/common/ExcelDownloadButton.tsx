import { IconButton, Tooltip } from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import { downloadExcel } from "../../utils/downloadExcel";

interface ExcelDownloadButtonProps {
  data: any[];
  fileName?: string;
  tooltip?: string;
  disabled?: boolean;
}

const ExcelDownloadButton: React.FC<ExcelDownloadButtonProps> = ({
  data,
  fileName = "Export",
  tooltip = "Download Excel",
  disabled = false,
}) => {
  const handleClick = () => {
    if (data && data.length > 0) {
      downloadExcel(data, fileName);
    }
  };

  return (
    <Tooltip title={tooltip}>
      <span>
        <IconButton
          color="success"
          onClick={handleClick}
          size="small"
          disabled={disabled || data.length === 0}
        >
          <DownloadIcon />
        </IconButton>
      </span>
    </Tooltip>
  );
};

export default ExcelDownloadButton;
