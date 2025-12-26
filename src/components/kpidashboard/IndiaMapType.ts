export interface MapDataItem {
  id: string;
  label: string;
  alias?: string;
  value: number;
  traffic?: number;
  severity?: string; // e.g., "P0", "P1", "P2"
  color?: string; // derived color based on severity
  performanceScore?: number | string;
}
