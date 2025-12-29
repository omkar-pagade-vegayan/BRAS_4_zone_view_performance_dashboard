
import React, { useEffect, useMemo, useState } from "react";
import { Box, Typography, Autocomplete, TextField } from "@mui/material";
import { styled } from "@mui/material/styles";
import { useAppSelector } from "../../utils/customHooks/reactDataHooks";
import axiosClient from "../axiosData/axiosClient";
import { CIRCLE_OPTIONS_API } from "../axiosData/apis";

interface CircleProps {
  selectedCircle: string;
  setSelectedCircle: React.Dispatch<React.SetStateAction<string>>;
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

const normalize = (v: string) => (v || "").trim().toUpperCase();

const CircleSimple: React.FC<CircleProps> = ({ selectedCircle, setSelectedCircle }) => {
  const [circleOptions, setCircleOptions] = useState<string[]>([]);
  const user = useAppSelector((state) => state.user.user);

  useEffect(() => {

    axiosClient
      .get(CIRCLE_OPTIONS_API)
      .then((res) => setCircleOptions(Array.isArray(res.data) ? res.data : []))
      .catch(() => setCircleOptions([]));
  }, []);

  const optionsWithAll = useMemo(() => {
    const base = Array.isArray(circleOptions) ? circleOptions : [];
    const uniq = Array.from(new Set(base.map((x) => (x || "").trim()).filter(Boolean)));
    return uniq.some((x) => normalize(x) === "ALL") ? uniq : ["ALL", ...uniq];
  }, [circleOptions]);

  useEffect(() => {
    if (!optionsWithAll.length) return;

    const sel = (selectedCircle || "").trim();
    if (!sel) {
      setSelectedCircle("ALL");
      return;
    }

    const exists = optionsWithAll.some((o) => normalize(o) === normalize(sel));
    if (!exists) setSelectedCircle("ALL");
  }, [optionsWithAll, selectedCircle, setSelectedCircle]);

  const valueResolved = useMemo(() => {
    const sel = (selectedCircle || "").trim();
    const found = optionsWithAll.find((o) => normalize(o) === normalize(sel));
    return found || "ALL";
  }, [optionsWithAll, selectedCircle]);

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: "1vh" }}>
      <Typography sx={{ color: "white", fontSize: "2vh" }}>Circle</Typography>

      <SimpleAutocomplete
        value={valueResolved}
        onChange={(_, value) => setSelectedCircle(((value as string) || "ALL").trim())}
        options={optionsWithAll}
        disableClearable
        size="small"
        getOptionLabel={(opt) => String(opt)}
        isOptionEqualToValue={(opt, val) => normalize(String(opt)) === normalize(String(val))}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder="Select circle"
            variant="outlined"
            sx={{ "& .MuiOutlinedInput-root": {   
               height: "3.5vh",
                mt: "0.25vh", } }}
          />
        )}
      />
    </Box>
  );
};

export default CircleSimple;