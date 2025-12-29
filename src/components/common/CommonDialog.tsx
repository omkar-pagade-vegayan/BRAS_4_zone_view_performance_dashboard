import { Dialog, DialogTitle, DialogContent, IconButton, DialogActions, } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import React, {type ReactNode } from "react";

interface CommonDialogProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: ReactNode;
  maxWidth?: "xs" | "sm" | "md" | "lg" | "xl";
  fullWidth?: boolean;
  actions?: React.ReactNode; // optional footer actions
  showCloseIcon?: boolean;   // toggle X button in title
}

const CommonDialog: React.FC<CommonDialogProps> = ({
  open,
  onClose,
  title,
  children,
  maxWidth = "md",
  fullWidth = true,
}) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth={maxWidth} fullWidth={fullWidth}>
      {title && (
        <DialogTitle sx={{ m: 0, p: 1.5, fontSize: "1rem" }}>
          {title}
          <IconButton
            aria-label="close"
            onClick={onClose}
            sx={{
              position: "absolute",
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
      )}
      <DialogContent sx={{ p: 1 }}>{children}</DialogContent>
    </Dialog>
  );
};

export default CommonDialog;




// const CommonDialog: React.FC<CommonDialogProps> = ({
//   open,
//   onClose,
//   title,
//   maxWidth = "sm",
//   children,
//   actions,
//   showCloseIcon = true,
// }) => {
//   return (
//     <Dialog open={open} onClose={onClose} maxWidth={maxWidth} fullWidth>
//       {title && (
//         <DialogTitle
//           sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
//         >
//           {title}
//           {showCloseIcon && (
//             <IconButton
//               aria-label="close"
//               onClick={onClose}
//               size="small"
//               sx={{ ml: 1 }}
//             >
//               <CloseIcon />
//             </IconButton>
//           )}
//         </DialogTitle>
//       )}

//       <DialogContent dividers>{children}</DialogContent>

//       {actions && <DialogActions>{actions}</DialogActions>}
//     </Dialog>
//   );
// };

// export default CommonDialog;
