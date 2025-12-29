import React, { useEffect, useState } from "react";
import { Box, Typography, Autocomplete, TextField, Chip } from "@mui/material";
import { styled } from "@mui/material/styles";
import axiosClient from "../axiosData/axiosClient";
import { FETCH_NODE_LIST_BY_CIRCLE } from "../axiosData/apis";

interface NodeNameMultiProps {
  selectedCircle: string;
  selectedNodes: string[];
  setSelectedNodes: React.Dispatch<React.SetStateAction<string[]>>;
}

const SimpleAutocomplete = styled(Autocomplete)(() => ({
  width: "35vw",
  height: "4vh",
  "& .MuiOutlinedInput-root": {
    padding: "0 0.5vw",
    minHeight: "4vh",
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

const NodeNameSimpleMulti: React.FC<NodeNameMultiProps> = ({
  selectedCircle,
  selectedNodes,
  setSelectedNodes,
}) => {
  const [nodeOptions, setNodeOptions] = useState<string[]>([]);
  const disabled = !selectedCircle || selectedCircle === "ALL";

  const fetchNodes = async () => {
    try {
      setNodeOptions([]);
      const response = await axiosClient.get(
        `${FETCH_NODE_LIST_BY_CIRCLE}${selectedCircle}`
      );
      if (response.status === 200) {
        const fetchedNodes: string[] = response.data?.ANodename || [];
        setNodeOptions(fetchedNodes);
      }
    } catch (error) {
      console.error("fetchNodes error:", error);
      setNodeOptions([]);
    }
  };

  useEffect(() => {
    if (!disabled) fetchNodes();
    if (disabled && selectedNodes.length > 0) setSelectedNodes([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCircle]);

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: "1vh" }}>
      <Typography sx={{ color: "white", fontSize: "2vh" }}>
        Node
      </Typography>

      <SimpleAutocomplete
        multiple
        disableCloseOnSelect
        value={selectedNodes}
        onChange={(e, value) => setSelectedNodes(value as string[])}
        options={nodeOptions}
        disabled={disabled}
        size="small"
        renderTags={(value, getTagProps) =>
          (value as string[]).slice(0, 2).map((option: string, index: number) => (
            <Chip
              size="small"
              label={option}
              {...getTagProps({ index })}
              key={option}
              sx={{ height: "2.4vh" }}
            />
          ))
        }
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder={disabled ? "Select circle first" : "Select nodes"}
            variant="outlined"
             sx={{
              "& .MuiOutlinedInput-root": {
                 height: "3.5vh",
                    // mt: "0.25vh",
             },
              "& .MuiOutlinedInput-options": {
                 height: "3vh",
             },
            }}
          />
        )}
      />
    </Box>
  );
};

export default NodeNameSimpleMulti;
