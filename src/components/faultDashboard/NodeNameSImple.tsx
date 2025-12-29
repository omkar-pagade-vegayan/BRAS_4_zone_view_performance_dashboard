import React, { useEffect, useMemo, useState } from "react";
import { Box, Typography, Autocomplete, TextField } from "@mui/material";
import { styled } from "@mui/material/styles";
import axiosClient from "../axiosData/axiosClient";
import { FETCH_NODE_LIST_BY_CIRCLE } from "../axiosData/apis";
interface NodeNameProps {
  selectedNode: string;
  selectedCircle: string;
  setSelectedNode: React.Dispatch<React.SetStateAction<string>>;

  width?: string | number;
  minWidth?: string | number;
  maxWidth?: string | number;
}

type NodeOption = string;

const StyledAutocomplete = styled(Autocomplete)<{
  $width?: string | number;
  $minWidth?: string | number;
  $maxWidth?: string | number;
}>(({ $width, $minWidth, $maxWidth }) => ({
  width: $width ?? "18vw",
  minWidth: $minWidth ?? "180px",
  maxWidth: $maxWidth ?? "360px",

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
    padding: "0.6vh 0.8vw",
  },
}));

const norm = (v: any) => String(v ?? "").trim();

const NodeNameSimple: React.FC<NodeNameProps> = ({
  selectedCircle,
  selectedNode,
  setSelectedNode,
  width,
  minWidth,
  maxWidth,
}) => {
  const [nodeOptions, setNodeOptions] = useState<NodeOption[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchNodes = async () => {
    try {
      setLoading(true);
      setNodeOptions([]);

      const circle = norm(selectedCircle);
      if (!circle || circle === "ALL") return;

      const response = await axiosClient.get(
        `${FETCH_NODE_LIST_BY_CIRCLE}${circle}`
      );

      if (response.status === 200) {
        const fetchedNodes: string[] = response.data?.ANodename || [];
        setNodeOptions(fetchedNodes.map(norm).filter(Boolean));
      }
    } catch (err) {
      console.error(err);
      setNodeOptions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCircle && selectedCircle !== "ALL") fetchNodes();
    else {
      setNodeOptions([]);
      setSelectedNode("ALL");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCircle]);

  const value = useMemo(() => {
    const v = norm(selectedNode);
    return v || null;
  }, [selectedNode]);

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: "1vh",
        minWidth: 0,
      }}
    >
      <Typography sx={{ color: "white", fontSize: "2vh", whiteSpace: "nowrap" }}>
        Node
      </Typography>

      <StyledAutocomplete
        $width={width}
        $minWidth={minWidth}
        $maxWidth={maxWidth}
        value={value}
        onChange={(_, val) => setSelectedNode(norm(val) || "")}
        options={nodeOptions}
        disableClearable
        loading={loading}
        size="small"
        fullWidth
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder="Select node"
            variant="outlined"
            sx={{
              "& .MuiOutlinedInput-root": {
                 height: "3.5vh",
                    mt: "0.25vh",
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

export default NodeNameSimple;
