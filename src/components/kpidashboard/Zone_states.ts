// Zone to state mapping
export const ZONE_STATES: Record<string, string[]> = {
  North: ["JK", "NCR", "UPE", "UPW", "HPHP", "BHJH","PB", "HAR"],
  East: ["NESA", "ORR", "WB"],
  West: ["GUJ", "MH", "MPCG", "RAJ"],
  South: ["AP", "KK", "KL", "TN", "LD", "AN"],
};

// North-East states grouped under NESA
export const NESA_STATES = [
  "AR", // Arunachal Pradesh
  "NL", // Nagaland
  "MN", // Manipur
  "MZ", // Mizoram
  "TR", // Tripura
  "ML", // Meghalaya
  "AS", // Assam
  "SK", // Sikkim
];

export const MPCG_STATES = ["MP", "CG"];
export const BHJH_STATES = ["BH", "JH"];
export const WB_STATES = ["WB"]; 
export const MH_STATES = ["MH"]; 
export const PB_STATES = ["PB"]; 
export const HAR_STATES = ["HAR"]; 

// Helper for dynamic expansion
export const GROUPED_STATE_MAP: Record<string, string[]> = {
  NESA: NESA_STATES,
  MPCG: MPCG_STATES,
  BHJH: BHJH_STATES,
  WB: WB_STATES,
  MH: MH_STATES,
  PB: PB_STATES,
  HAR: HAR_STATES,
};
