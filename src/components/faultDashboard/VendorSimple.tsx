import React, { useMemo } from "react";
import { Box, Typography, Autocomplete, TextField } from "@mui/material";
import { styled } from "@mui/material/styles";

interface VendorProps {
  selectedVendor: string;
  setSelectedVendor: React.Dispatch<React.SetStateAction<string>>;
}

const SimpleAutocomplete = styled(Autocomplete)(() => ({
  width: "6vw",
  height: "4vh",
  "& .MuiOutlinedInput-root": {
    padding: "0 0.5vw",
    height: "4vh",
    fontSize: "1.6vh",
    backgroundColor: "#fff",
    "& input": {
      padding: 0,
      fontSize: "1.5vh",
    },
  },
  "& .MuiAutocomplete-paper": {
    fontSize: "1.5vh",
  },
  "& .MuiAutocomplete-option": {
    fontSize: "1.5vh",
    padding: "0.5vh 1vh",
  },
}));

const VendorSimple: React.FC<VendorProps> = ({
  selectedVendor,
  setSelectedVendor,
}) => {

  // 🔹 Hard-coded vendor options
  const vendorOptions = useMemo(
    () => ["Juniper"],
    []
  );

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: "1vh" }}>
      <Typography sx={{ color: "white", fontSize: "2vh" }}>
        Vendor
      </Typography>

      <SimpleAutocomplete
        value={selectedVendor || null}
        onChange={(e, value) => setSelectedVendor((value as string) || "")}
        options={vendorOptions}
        disableClearable
        size="small"
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder="Select vendor"
            variant="outlined"
            sx={{
              "& .MuiOutlinedInput-root": {
                height: "3.5vh",
                mt: "0.25vh",
              },
            }}
          />
        )}
      />
    </Box>
  );
};

export default VendorSimple;
