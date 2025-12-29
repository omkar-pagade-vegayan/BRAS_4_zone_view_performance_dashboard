import React, { useMemo, useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Checkbox,
  FormControlLabel,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TextField,
  Grid,
} from '@mui/material';
import { styled } from '@mui/material/styles';

import dayjs, { Dayjs } from 'dayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';

import CommonDialog from '../common/CommonDialog';
import ReactECharts from 'echarts-for-react';
import type { DynamicTableRow } from '../../store/types';
import axiosClient from '../axiosData/axiosClient';
import { CLEAR_ALARM_API, KPI_CARDS_ON_CLICK_DATA, KPI_CARDS_ON_CLICK_GRAPH_DATA } from '../axiosData/apis';
import CommonTableForKpiCards from '../common/CommonTableForKpiCards';
import { useAppSelector } from '../../utils/customHooks/reactDataHooks';
import { useSnackbar } from '../common/SnackbarProvider';

/* ----------------------------------------------
   CARD WRAPPER STYLES
---------------------------------------------- */
const GradientCard = styled(Card)<{ size?: 'xs' | 'small' | 'medium' | 'large' }>(
  ({ size = 'medium' }) => {
    const sizeConfig = {
      xs: { minHeight: '15vh', maxWidth: '9vw', padding: '0.5vh' },
      small: { minHeight: '14.5vh', maxWidth: '10.5vw', padding: '0.1vh' },
      medium: { minHeight: '13vh', maxWidth: '9.5vw', padding: '1vh' },
      large: { minHeight: '20vh', maxWidth: '22vw', padding: '1vh' },
    };

    return {
      background: 'linear-gradient(135deg, #4CAF50 0%, #45a049 50%, #66BB6A 100%)',
      borderRadius: '2vh',
      border: 'none',
      cursor: 'pointer',
      minHeight: sizeConfig[size].minHeight,
      maxWidth: sizeConfig[size].maxWidth,
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
      transition: 'transform 0.5s ease-in-out',
      ':hover': {
        transform: 'perspective(1000px) translateZ(1vh) scale(1.03)',
      },
      '&::before': {
        content: '""',
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(45deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05))',
        pointerEvents: 'none',
      },
    };
  },
);

/* ----------------------------------------------
   TITLE
---------------------------------------------- */
const GradientTitle = styled(Typography, {
  shouldForwardProp: (prop) => prop !== 'colorVariant' && prop !== 'size',
})<{
  size?: 'xs' | 'small' | 'medium' | 'large';
  colorVariant?: 'green' | 'orange' | 'red';
}>(({ size = 'medium', colorVariant }) => {
  const fontSize =
    size === 'xs' ? '1.9vh' : size === 'small' ? '1.8vh' : size === 'large' ? '3.2vh' : '1.7vh';

  const lines = 2; // ✅ allow 2 lines

  return {
    color: colorVariant === 'red' ? 'white' : 'black',
    fontWeight: 700,
    textAlign: 'center',
    fontSize,

    // ✅ allow wrapping (2 lines)
    lineHeight: 1.15,
    whiteSpace: 'normal',
    wordBreak: 'break-word',
    // wordBreak: 'normal',
    // overflowWrap: 'anywhere',


    // ✅ clamp to 2 lines + ellipsis
    display: '-webkit-box',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: lines,
    overflow: 'hidden',
    textOverflow: 'ellipsis',

    // ✅ enough space for 2 lines (adjust per size)
    minHeight:
      size === 'large'
        ? '8vh'
        : size === 'xs'
          ? '4.5vh'
          : size === 'small'
            ? '4.2vh'
            : '4.0vh',

    marginBottom: size === 'xs' ? '0.25vh' : '0.4vh',
    alignItems: 'center',
    justifyContent: 'center',
  };
});


/* ----------------------------------------------
   NUMBER DISPLAY
---------------------------------------------- */
const CountDisplay = styled(Typography)<{
  size?: 'xs' | 'small' | 'medium' | 'large';
}>(({ size = 'medium' }) => {
  const fontSize =
    size === 'xs' ? '3vh' : size === 'small' ? '2.6vh' : size === 'large' ? '4vh' : '2.3vh';

  const circleSize =
    size === 'xs' ? '6vh' : size === 'small' ? '6vh' : size === 'large' ? '4vw' : '7vh';

  return {
    color: 'black',
    fontWeight: 'bold',
    textAlign: 'center',
    backgroundColor: '#ffffff',
    borderRadius: '0.8vh',
    width: circleSize,
    height: size === 'large' ? '4vh' : '3vh',
    padding: size === 'large' ? '1.1vh' : '1.4vh',
    lineHeight: '0.2vh',
    position: 'relative',
    fontSize,
  };
});

/* ----------------------------------------------
   CARD CONTENT
---------------------------------------------- */
const StyledCardContent = styled(CardContent)<{
  size?: 'xs' | 'small' | 'medium' | 'large';
}>(({ size = 'medium' }) => {
  const padding =
    size === 'xs' ? '0.5vh' : size === 'small' ? '1rem' : size === 'large' ? '1.25rem' : '1vh';

  return {
    padding,
    display: 'flex',
    height: '1rem',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    '&:last-child': { paddingBottom: padding },
  };
});

/* ----------------------------------------------
   COLOR VARIANTS
---------------------------------------------- */
const colorVariants = {
  green: { light: '#53e969ff', dark: '#6ad879ff' },
  orange: { light: '#FFC11F', dark: '#fed43bff' },
  red: { light: '#e12e17ff', dark: '#cb3a27ff' },
};

/* ----------------------------------------------
   Helpers: time formatting like JSP "yyyy-MM-dd HH:mm:ss"
---------------------------------------------- */
const pad2 = (n: number) => String(n).padStart(2, '0');
const formatDateTime = (d: Date) =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(
    d.getMinutes(),
  )}:${pad2(d.getSeconds())}`;

const getNow = () => new Date();
const get24HoursAgo = () => {
  const n = getNow();
  const d = new Date(n);
  d.setHours(d.getHours() - 24);
  return d;
};

const norm = (v: unknown): string => (v === undefined || v === null ? 'NA' : String(v).trim() || 'NA');

/* ----------------------------------------------
   SORT + FILL MISSING TIME (flat line)
---------------------------------------------- */
const parseTs = (s: any): number | null => {
  if (!s) return null;
  const str = String(s).trim();
  const iso = str.includes('T') ? str : str.replace(' ', 'T');
  const t = new Date(iso).getTime();
  return Number.isFinite(t) ? t : null;
};

const chooseStepMs = (fromMs: number, toMs: number) => {
  const diff = Math.max(0, toMs - fromMs);
  const mins = diff / 60000;
  if (mins <= 180) return 5 * 60_000;
  if (mins <= 720) return 15 * 60_000;
  if (mins <= 1440) return 30 * 60_000;
  if (mins <= 4320) return 60 * 60_000;
  if (mins <= 20160) return 6 * 60 * 60_000;
  return 24 * 60 * 60_000;
};

const fmtAxis = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(
    d.getMinutes(),
  )}`;
};

const normalizeSeriesToGrid = (
  points: { time: any; value: number }[],
  fromMs: number,
  toMs: number,
  stepMs: number,
) => {
  const sorted = points
    .map((p) => ({ t: parseTs(p.time), v: Number(p.value) }))
    .filter((p) => p.t !== null && Number.isFinite(p.v))
    .map((p) => ({ t: p.t as number, v: p.v }))
    .sort((a, b) => a.t - b.t);

  const out: { t: number; v: number }[] = [];
  let i = 0;
  let last = 0;

  for (let t = fromMs; t <= toMs; t += stepMs) {
    while (i < sorted.length && sorted[i].t <= t) {
      last = sorted[i].v;
      out.push({ t: sorted[i].t, v: sorted[i].v });
      i++;
    }
    const lastOutT = out.length ? out[out.length - 1].t : null;
    if (lastOutT !== t) out.push({ t, v: last });
  }

  out.sort((a, b) => a.t - b.t);

  return {
    x: out.map((p) => p.t),
    y: out.map((p) => p.v),
  };
};

/* ----------------------------------------------
   Graph types + config-driven graph registry
---------------------------------------------- */
type MultiLinePoint = { time: string | number | Date; value: number };
type MultiLineData = { name: string; data: MultiLinePoint[] };

type DbType = 'current' | 'historic';

type GraphKind = 'TRAFFIC_IN_OUT' | 'SINGLE_LINE' | 'MULTI_LINE';

type GraphConfig = {
  kind: GraphKind;
  yLabel: (kpi: string, trafficScale: string) => string;
  toSeries: (apiData: any[], kpi: string) => MultiLineData[];
};

const trafficCfg: GraphConfig = {
  kind: 'TRAFFIC_IN_OUT',
  yLabel: (_k, trafficScale) => `Traffic (${trafficScale})`,
  toSeries: (apiData) => {
    const getT = (p: any) => p.timeseries ?? p.time ?? p.timestamp ?? '';
    return [
      { name: 'In', data: apiData.map((p: any) => ({ time: getT(p), value: Number(p.in ?? p.inVal ?? p.value ?? 0) })) },
      { name: 'Out', data: apiData.map((p: any) => ({ time: getT(p), value: Number(p.out ?? p.outVal ?? 0) })) },
    ];
  },
};

const singleCfg = (label: string): GraphConfig => ({
  kind: 'SINGLE_LINE',
  yLabel: () => label,
  toSeries: (apiData, kpi) => {
    const getT = (p: any) => p.timeseries ?? p.time ?? p.timestamp ?? '';
    const getV = (p: any) => Number(p.data ?? p.value ?? p.val ?? 0);
    return [{ name: kpi, data: apiData.map((p: any) => ({ time: getT(p), value: getV(p) })) }];
  },
});

// Configure KPI names here
const GRAPH_REGISTRY: Record<string, GraphConfig> = {
  'Traffic High Util': trafficCfg,
  'Traffic High Util.': trafficCfg,
  'Traffic Sudden Surge': trafficCfg,
  'Traffic Dip': trafficCfg,

  CPU: singleCfg('CPU Usage'),
  Memory: singleCfg('Memory Usage'),
  Temp: singleCfg('Temperature'),
  Latency: singleCfg('Latency'),

  CRC: singleCfg('CRC'),
  'Subscriber Dip': singleCfg('Subscribers'),
  'IP Pool': singleCfg('IP Pool'),

  'AAA Health': singleCfg('AAA Health'),
  'AAA Server': singleCfg('AAA Server'),
  'License Util': singleCfg('License Util'),
  'License Util/Expiry': singleCfg('License Util'),
  'Database Health': singleCfg('Database'),
  'Core Dump': singleCfg('Core Dump'),
  'LACP State': singleCfg('LACP State'),
  'AC Errors': singleCfg('AC Errors'),
  'System Alarms': singleCfg('System Alarms'),
  'Information Alarms': singleCfg('Information Alarms'),
  'IPC Faults': singleCfg('IPC Faults'),
  'Management Alarms': singleCfg('Management Alarms'),
  BGP: singleCfg('BGP'),
  DDoS: singleCfg('DDoS'),
  Power: singleCfg('Power'),
  'RE Status': singleCfg('RE Status'),
  'Terminating/Terminated': singleCfg('Sessions'),
  'CPU/Memory/Temp': singleCfg('Usage'),
};

// Fallback
const DEFAULT_GRAPH_CFG: GraphConfig = {
  kind: 'SINGLE_LINE',
  yLabel: (kpi) => kpi,
  toSeries: (apiData, kpi) => {
    const getT = (p: any) => p.timeseries ?? p.time ?? p.timestamp ?? '';
    const getV = (p: any) => Number(p.data ?? p.value ?? p.val ?? 0);
    return [{ name: kpi, data: apiData.map((p: any) => ({ time: getT(p), value: getV(p) })) }];
  },
};

const normalizeAllSeries = (series: MultiLineData[], fromMs: number, toMs: number, stepMs: number): MultiLineData[] =>
  series.map((s) => {
    const normed = normalizeSeriesToGrid(s.data, fromMs, toMs, stepMs);
    return { ...s, data: normed.x.map((t, i) => ({ time: t, value: normed.y[i] })) };
  });

/* ----------------------------------------------
   JSP-exact payload builder (kept)
---------------------------------------------- */
type JspGraphPayload = {
  requestType: string;
  graphType?: string;
  dbType: DbType;

  nodeType: string;
  routers: string;
  KPIName: string;
  kpiType: string;
  ifDescr: string;

  fromTime: string;
  toTime: string;

  trafficScale: string;
  inType?: string;
  TimeScale: string;
  KPI: string;
  alarmType: string;
};

const KPIS_WITH_GRAPH = new Set<string>(Object.keys(GRAPH_REGISTRY));
const hasGraphForKpi = (kpi: string) => KPIS_WITH_GRAPH.has(kpi);

const getReadableGraphRequestType = (flag: string, row: DynamicTableRow): string => {
  const typeVal = norm(row['Type']);

  if (flag === 'Traffic High Util' || flag === 'Traffic High Util.') return 'TRAFFIC_HIGH_UTIL_GRAPH';
  if (flag === 'Traffic Sudden Surge') return 'TRAFFIC_SUDDEN_SURGE_GRAPH';
  if (flag === 'Traffic Dip') return 'TRAFFIC_DIP_GRAPH';

  if (flag === 'IP Pool') return 'IP_POOL_GRAPH';
  if (flag === 'CRC') return 'CRC_GRAPH';
  if (flag === 'Subscriber Dip') return 'SUBSCRIBER_DIP_GRAPH';
  if (flag === 'Terminating/Terminated') return 'TERMINATING_TERMINATED_GRAPH';

  if (flag === 'CPU/Memory/Temp') {
    if (typeVal === 'CPU') return 'CPU_GRAPH';
    if (typeVal === 'MEMORY') return 'MEMORY_GRAPH';
    if (typeVal === 'TEMPER') return 'TEMP_GRAPH';
    return 'CPU_MEMORY_TEMP_GRAPH';
  }

  if (flag === 'CPU') return 'CPU_GRAPH';
  if (flag === 'Memory') return 'MEMORY_GRAPH';
  if (flag === 'Temp') return 'TEMP_GRAPH';

  if (flag === 'License Util' || flag === 'License Util/Expiry') return 'LICENSE_UTIL_GRAPH';
  if (flag === 'AAA Health') return 'AAA_HEALTH_GRAPH';
  if (flag === 'AAA Server') return 'AAA_SERVER_GRAPH';
  if (flag === 'Database Health') return 'DATABASE_HEALTH_GRAPH';

  if (flag === 'Core Dump') return 'CORE_DUMP_GRAPH';
  if (flag === 'LACP State') return 'LACP_STATE_GRAPH';
  if (flag === 'AC Errors') return 'AC_ERRORS_GRAPH';
  if (flag === 'System Alarms') return 'SYSTEM_ALARMS_GRAPH';
  if (flag === 'Information Alarms') return 'INFO_ALARMS_GRAPH';
  if (flag === 'IPC Faults') return 'IPC_FAULTS_GRAPH';
  if (flag === 'Management Alarms') return 'MGMT_ALARMS_GRAPH';
  if (flag === 'BGP') return 'BGP_GRAPH';
  if (flag === 'DDoS') return 'DDOS_GRAPH';
  if (flag === 'Power') return 'POWER_GRAPH';
  if (flag === 'Latency') return 'LATENCY_GRAPH';
  if (flag === 'RE Status') return 'RE_STATUS_GRAPH';

  return 'GENERIC_KPI_GRAPH';
};

const buildJspExactGraphPayload = (args: {
  flag: string;
  row: DynamicTableRow;
  dbType: DbType;
  trafficScale: string;
  fromTimeFilter: Dayjs;
  toTimeFilter: Dayjs;
}): JspGraphPayload => {
  const { flag, row, dbType, trafficScale, fromTimeFilter, toTimeFilter } = args;

  const nodeName = norm(row['Node Name']);
  const ifName = norm(row['Interface Name']);
  const poolName = norm(row['Pool Name']);
  const typeVal = norm(row['Type']);
  const featureName = norm(row['Feature Name']);
  const peerIP = norm(row['Peer IP']);
  const profileName = norm(row['Profile Name']);
  const profileIP = norm(row['Profile Name & IP']);
  const reName = norm(row['RE Name']);
  const sourceDestIP = norm(row['Source & Destination IP']);
  const tempName = norm(row['Temp Name'] ?? row['Name']);
  const memoryName = norm(row['Name']);
  const cpuName = norm(row['Name']);
  const entityType = norm(row['Entity Type']);


  const fromTime =
    dbType === 'current' ? formatDateTime(get24HoursAgo()) : formatDateTime(fromTimeFilter.toDate());
  const toTime = dbType === 'current' ? formatDateTime(getNow()) : formatDateTime(toTimeFilter.toDate());

  let graphType: string | undefined = undefined;
  let nodeType = '';
  let KPIName = '';
  let kpiType = '';
  let inType: string | undefined = undefined;
  let TimeScale = '';
  let KPI = '';
  let alarmType = 'NA';

  let ifDescr = ifName;

  if (flag === 'IP Pool') {
    ifDescr = poolName;
  } else if (flag === 'Temp') {
    alarmType = 'Temp';
    kpiType = typeVal === 'NA' ? '' : typeVal;
    ifDescr = tempName;
  } else if (flag === 'CPU') {
    alarmType = 'CPU';
    kpiType = typeVal === 'NA' ? '' : typeVal;
    ifDescr = cpuName;
  } else if (flag === 'Memory') {
    alarmType = 'Memory';
    kpiType = typeVal === 'NA' ? '' : typeVal;
    ifDescr = memoryName;
  } else if (flag === 'CPU/Memory/Temp') {
    if (typeVal === 'CPU') {
      alarmType = 'CPU';
      kpiType = entityType;
      ifDescr = cpuName;
    } else if (typeVal === 'MEMORY') {
      alarmType = 'Memory';
      kpiType = entityType;
      ifDescr = memoryName;
    } else if (typeVal === 'TEMPER') {
      alarmType = 'Temp';
      kpiType = entityType;
      ifDescr = tempName;
    } else {
      ifDescr = ifName;
    }
  } else if (flag === 'Core Dump') {
    ifDescr = 'Core Dump';
  } else if (flag === 'Database Health' || flag === 'Management Alarms') {
    ifDescr = 'Database';
    kpiType = typeVal === 'NA' ? '' : typeVal;
  } else if (flag === 'AC Errors') {
    ifDescr = typeVal;
  } else if (flag === 'License Util' || flag === 'License Util/Expiry') {
    alarmType = 'License Util';
    kpiType = typeVal === 'NA' ? '' : typeVal;
    ifDescr = featureName;
  } else if (flag === 'AAA Health') {
    alarmType = 'AAA Health';
    kpiType = typeVal === 'NA' ? '' : typeVal;
    ifDescr = 'AAA Health';
  } else if (flag === 'BGP') {
    ifDescr = peerIP;
  } else if (flag === 'DDoS') {
    ifDescr = profileName;
  } else if (flag === 'AAA Server') {
    kpiType = typeVal === 'NA' ? '' : typeVal;
    ifDescr = profileIP;
  } else if (flag === 'RE Status') {
    ifDescr = reName;
  } else if (flag === 'Latency') {
    kpiType = typeVal === 'NA' ? '' : typeVal;
    ifDescr = sourceDestIP;
  } else {
    ifDescr = ifName;
  }

  return {
    requestType: getReadableGraphRequestType(flag, row),
    graphType,
    dbType,
    nodeType,
    routers: nodeName,
    KPIName,
    kpiType,
    ifDescr,
    fromTime,
    toTime,
    trafficScale,
    inType,
    TimeScale,
    KPI,
    alarmType,
  };
};

/* ----------------------------------------------
   CLEAR ALARM PAYLOAD
---------------------------------------------- */
interface ClearAlarmSpPayload {
  flag: string;
  spParam1: string;
  spParam2: string;
  spParam3: string;
  spParam4: string;
  spParam5: string;
  username: string;
  userComment: string;
}

const mapRowToSpPayload = (
  row: DynamicTableRow,
  flagFromCard: string,
  username: string,
  userComment: string,
): ClearAlarmSpPayload => {
  const flag = flagFromCard;

  const nodeName = norm(row['Node Name']);
  const interfaceName = norm(row['Interface Name']);
  const poolName = norm(row['Pool Name']);
  const tempName = norm(row['Temp Name'] ?? row['Name']);
  const memoryName = norm(row['Name']);
  const cpuName = norm(row['Name']);
  const typeVal = norm(row['Type']);
  const featureName = norm(row['Feature Name']);
  const peerIP = norm(row['Peer IP']);
  const profileName = norm(row['Profile Name']);
  const profileIP = norm(row['Profile Name & IP']);
  const reName = norm(row['RE Name']);
  const sourceDestIP = norm(row['Source & Destination IP']);

  let spParam1 = flag;
  let spParam2 = 'NA';
  const spParam3 = 'BRAS';
  const spParam4 = nodeName;
  let spParam5 = interfaceName;

  if (flag === 'IP Pool') {
    spParam5 = poolName;
  } else if (flag === 'Temp') {
    spParam2 = typeVal;
    spParam5 = tempName;
  } else if (flag === 'CPU/Memory/Temp') {
    if (typeVal === 'CPU') {
      spParam2 = typeVal;
      spParam5 = cpuName;
    } else if (typeVal === 'MEMORY') {
      spParam2 = typeVal;
      spParam5 = memoryName;
    } else if (typeVal === 'TEMPER') {
      spParam2 = typeVal;
      spParam5 = cpuName;
    }
  } else if (flag === 'Terminating/Terminated') {
    spParam2 = interfaceName;
    spParam5 = interfaceName;
  } else if (
    flag === 'Traffic High Util' ||
    flag === 'Traffic Sudden Surge' ||
    flag === 'Traffic Dip' ||
    flag === 'CRC'
  ) {
    spParam5 = interfaceName;
  } else if (flag === 'Core Dump') {
    spParam5 = 'NA';
  } else if (flag === 'Database Health' || flag === 'Management Alarms') {
    spParam2 = typeVal;
    spParam5 = 'NA';
  } else if (flag === 'AC Errors') {
    spParam5 = typeVal;
  } else if (flag === 'License Util/Expiry' || flag === 'License Expiry') {
    spParam2 = typeVal;
    spParam5 = featureName;
  } else if (flag === 'BGP') {
    spParam5 = peerIP;
  } else if (flag === 'DDoS') {
    spParam5 = profileName;
  } else if (flag === 'AAA Server') {
    spParam2 = typeVal;
    spParam5 = profileIP;
  } else if (flag === 'RE Status') {
    spParam5 = reName;
  } else if (flag === 'Latency') {
    spParam2 = typeVal;
    spParam5 = sourceDestIP;
  } else {
    spParam5 = interfaceName;
  }

  return {
    flag,
    spParam1,
    spParam2,
    spParam3,
    spParam4,
    spParam5,
    username,
    userComment,
  };
};

/* ----------------------------------------------
   SINGLE CARD
---------------------------------------------- */
interface SingleCardProps {
  title: string;
  count: number;
  variant: keyof typeof colorVariants;
  size?: 'xs' | 'small' | 'medium' | 'large';
  selectedCircle: string;
  severity: string;
}

const SingleCard: React.FC<SingleCardProps> = ({
  title,
  count,
  severity,
  variant,
  size = 'small',
  selectedCircle,
}) => {
  const { showSnackbar } = useSnackbar();

  const DynamicGradientCard = useMemo(
    () =>
      styled(GradientCard)(() => ({
        background: `
          linear-gradient(
            140deg,
            ${colorVariants[variant].light} 0%,
            ${colorVariants[variant].light} 72%,
            ${colorVariants[variant].dark} 73%,
            ${colorVariants[variant].dark} 100%
          )
        `,
        boxShadow: 'none',
        borderRadius: '2vh',
        '&:hover': { '& .card-text': { color: '#fff' } },
      })),
    [variant],
  );

  // Card → table
  const [openTableModal, setOpenTableModal] = useState(false);
  const [tableData, setTableData] = useState<DynamicTableRow[]>([]);
  const [cardTitle, setCardTitle] = useState('');

  // GRAPH STATE
  const [openGraphModal, setOpenGraphModal] = useState(false);
  const [graphRow, setGraphRow] = useState<DynamicTableRow | null>(null);
  const [graphSeries, setGraphSeries] = useState<MultiLineData[]>([]);
  const [graphTitle, setGraphTitle] = useState('');
  const [graphSubTitle, setGraphSubTitle] = useState('');
  const [graphYLabel, setGraphYLabel] = useState('');
  const [graphError, setGraphError] = useState<string | null>(null);
  const [graphLoading, setGraphLoading] = useState(false);

  // Clear logic
  const [multiClearMode, setMultiClearMode] = useState(false);
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);
  const [openClearDialog, setOpenClearDialog] = useState(false);
  const [rowsToClear, setRowsToClear] = useState<DynamicTableRow[]>([]);
  const [clearUserName, setClearUserName] = useState<string>('');
  const [clearComment, setClearComment] = useState('');
  const [isClearing, setIsClearing] = useState(false);

  // Graph filters
  const [dbType, setDbType] = useState<DbType>('current');
  const [trafficScale, setTrafficScale] = useState<string>('Gbps');
  const [fromTimeFilter, setFromTimeFilter] = useState<Dayjs>(dayjs(get24HoursAgo()));
  const [toTimeFilter, setToTimeFilter] = useState<Dayjs>(dayjs(getNow()));

  const bodyRows = useMemo(() => (tableData.length > 1 ? tableData.slice(1) : []), [tableData]);
  const headerRow = tableData.length > 0 ? tableData[0] : null;
  const columnOrder = headerRow ? Object.keys(headerRow) : [];

  /* Card click → table fetch */
  const handleCardDataFetch = async (kpi: string) => {
    try {
      setCardTitle(kpi);

      const response = await axiosClient.get(KPI_CARDS_ON_CLICK_DATA, {
        params: {
          circle: selectedCircle,
          kpiName: kpi,
          severity: severity,
        },
      });

      if (response.status === 200) {
        setTableData(response.data);
        setSelectedRowIds([]);
        setMultiClearMode(false);
        setOpenTableModal(true);
      }
    } catch (error) {
      console.error('Card fetch error:', error);
      showSnackbar('Failed to load KPI details table', 'error');
    }
  };

  const fetchGraph = async (row: DynamicTableRow) => {
    if (!hasGraphForKpi(cardTitle)) {
      setGraphError('Graph not configured for this KPI.');
      setGraphSeries([]);
      return;
    }

    setGraphError(null);
    setGraphSeries([]);
    setGraphLoading(true);

    const payload = buildJspExactGraphPayload({
      flag: cardTitle,
      row,
      dbType,
      trafficScale,
      fromTimeFilter,
      toTimeFilter,
    });

    try {
      const res = await axiosClient.post(KPI_CARDS_ON_CLICK_GRAPH_DATA, payload);
      const apiData = res?.data ?? [];
      console.log("Graph data:",res.data);
      

      if (!Array.isArray(apiData) || apiData.length === 0) {
        setGraphError('No graph data available for this row.');
        setGraphSeries([]);
        return;
      }

      const fromMs = dbType === 'current' ? get24HoursAgo().getTime() : fromTimeFilter.toDate().getTime();
      const toMs = dbType === 'current' ? getNow().getTime() : toTimeFilter.toDate().getTime();
      const stepMs = chooseStepMs(fromMs, toMs);

      const cfg = GRAPH_REGISTRY[cardTitle] ?? DEFAULT_GRAPH_CFG;
      setGraphYLabel(cfg.yLabel(cardTitle, trafficScale));

      const rawSeries = cfg.toSeries(apiData, cardTitle);
      const finalSeries = normalizeAllSeries(rawSeries, fromMs, toMs, stepMs);

      setGraphSeries(finalSeries);
    } catch (err) {
      console.error('Error loading graph:', err);
      setGraphError('Failed to load graph.');
      setGraphSeries([]);
    } finally {
      setGraphLoading(false);
    }
  };

  /* Row click → open graph modal + fetch */
  const handleRowClickForGraph = async (row: DynamicTableRow) => {
    if (!hasGraphForKpi(cardTitle)) return;

    const cfg = GRAPH_REGISTRY[cardTitle] ?? DEFAULT_GRAPH_CFG;

    setGraphRow(row);
    setOpenGraphModal(true);

    // ✅ title/subtitle in modal header (not in chart)
    setGraphTitle(`${cardTitle} - ${row['Node Name'] ?? ''}`);
    setGraphSubTitle(String(row['Interface Name'] ?? ''));

    setGraphYLabel(cfg.yLabel(cardTitle, trafficScale));

    await fetchGraph(row);
  };

  /* Checkbox toggle */
  const handleToggleRowSelect = (_row: DynamicTableRow, rowIndex: number) => {
    const id = String(rowIndex);
    setSelectedRowIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  /* Single clear */
  const handleOpenClearSingle = (row: DynamicTableRow) => {
    setRowsToClear([row]);
    setClearComment('');
    setOpenClearDialog(true);
  };

  /* Multi clear */
  const handleOpenClearMultiple = () => {
    const selectedRows = selectedRowIds.map((id) => bodyRows[Number(id)]).filter(Boolean);
    if (selectedRows.length === 0) return;
    setRowsToClear(selectedRows);
    setClearComment('');
    setOpenClearDialog(true);
  };

  /* Submit clear */
  const handleSubmitClear = async () => {
    if (!clearUserName || !clearComment) {
      alert('Please enter Username and Comment.');
      return;
    }

    const spPayloads: ClearAlarmSpPayload[] = rowsToClear.map((row) =>
      mapRowToSpPayload(row, cardTitle, clearUserName, clearComment),
    );

    setIsClearing(true);
    try {
      for (const payload of spPayloads) {
        try {
          const res = await axiosClient.post(CLEAR_ALARM_API, payload);
          const ok = res.status === 200;

          if (ok) {
            showSnackbar(`Cleared alarm: ${payload.flag} | ${payload.spParam4} | ${payload.spParam5}`, 'success');
          } else {
            showSnackbar(`Failed to clear alarm: ${payload.flag} | ${payload.spParam4} | ${payload.spParam5}`, 'error');
          }
        } catch (err) {
          console.error('Error clearing alarm:', payload, err);
          showSnackbar(
            `Error while clearing alarm: ${payload.flag} | ${payload.spParam4} | ${payload.spParam5}`,
            'error',
          );
        }
      }

      setOpenClearDialog(false);
      setRowsToClear([]);
      setSelectedRowIds([]);
    } finally {
      setIsClearing(false);
    }
  };

  /* ECharts options (NO title/subtitle inside chart) */
  const graphOption = useMemo(() => {
    const cfg = GRAPH_REGISTRY[cardTitle] ?? DEFAULT_GRAPH_CFG;
    const isTraffic = cfg.kind === 'TRAFFIC_IN_OUT';

    const timesMs = (graphSeries[0]?.data ?? []).map((p) => Number(p.time));
    const times = timesMs.map((t) => fmtAxis(t)); // "YYYY-MM-DD HH:mm"

    // ✅ show only ~9 labels
    const labelEvery = Math.max(1, Math.ceil(times.length / 12));

    return {
      animation: true,
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'cross' },
        valueFormatter: (val: any) => (typeof val === 'number' ? val.toFixed(2) : String(val)),
      },
      legend: { top: 8, type: 'scroll' },
      toolbox: {
        right: 10,
        top: 0,
        feature: { dataZoom: { yAxisIndex: 'none' }, restore: {}, saveAsImage: {} },
      },
      dataZoom: [{ type: 'inside', throttle: 50 }],
      grid: { top: 45, left: 60, right: 30, bottom: 45 },

      xAxis: {
        type: 'category',
        data: times,
        boundaryGap: false,

        // ✅ make labels less dense + date only
        axisLabel: {
          hideOverlap: true,
          rotate: 0,
          formatter: (v: string) => String(v).split(' ')[0], // only YYYY-MM-DD
          interval: (idx: number) => idx % labelEvery === 0, // show every Nth label
        },
      },

      yAxis: {
        type: 'value',
        name: graphYLabel,
        axisLabel: { formatter: (v: number) => (Number.isFinite(v) ? v.toFixed(2) : v) },
        splitLine: { show: true },
      },

      series: graphSeries.map((s) => ({
        name: s.name,
        type: 'line',
        smooth: true,
        showSymbol: false,
        lineStyle: { width: 2 },
        areaStyle: isTraffic ? {} : undefined,
        emphasis: { focus: 'series' },
        data: s.data.map((p) => Number(p.value ?? 0)),
      })),
    };
  }, [graphSeries, graphYLabel, cardTitle]);


  return (
    <>
      <DynamicGradientCard size={size}>
        <StyledCardContent size={size}>
          <GradientTitle className="card-text" size={size} colorVariant={variant}>
            {title}
          </GradientTitle>

          <Box sx={{ position: 'relative' }}>
            <CountDisplay onClick={() => handleCardDataFetch(title)} size={size} sx={{ cursor: 'pointer' }}>
              {count}
            </CountDisplay>
          </Box>
        </StyledCardContent>
      </DynamicGradientCard>

      {/* TABLE MODAL */}
      <CommonDialog open={openTableModal} maxWidth="lg" onClose={() => setOpenTableModal(false)} title={cardTitle}>
        {bodyRows.length > 0 ? (
          <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: '1vw',
                mb: 1,
                pr: 1,
                position: 'sticky',
                top: 0,
                zIndex: 2,
                backgroundColor: '#ffffff',
                flexWrap: 'wrap',
              }}
            >
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={multiClearMode}
                    onChange={(e) => {
                      setMultiClearMode(e.target.checked);
                      setSelectedRowIds([]);
                    }}
                  />
                }
                label="Clear multiple"
              />

              {multiClearMode && (
                <Button
                  variant="contained"
                  size="small"
                  sx={{ textTransform: 'none', backgroundColor: '#990033' }}
                  disabled={selectedRowIds.length === 0}
                  onClick={handleOpenClearMultiple}
                >
                  Clear Selected ({selectedRowIds.length})
                </Button>
              )}
            </Box>

            <Box sx={{ flex: 1, overflowX: 'auto', overflowY: 'auto' }}>
              <CommonTableForKpiCards
                columnOrder={columnOrder}
                dataObjects={bodyRows}
                pageSize={15}
                onRowClick={handleRowClickForGraph}
                clearMode={multiClearMode ? 'multi' : 'single'}
                onClearClick={handleOpenClearSingle}
                selectedRowIds={selectedRowIds}
                getRowId={(_row, rowIndex) => String(rowIndex)}
                onToggleRowSelect={handleToggleRowSelect}
              />
            </Box>
          </Box>
        ) : (
          <Box sx={{ height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <Typography>No Data Available</Typography>
          </Box>
        )}
      </CommonDialog>

      {/* GRAPH MODAL */}
      {/* NOTE: for this to work, CommonDialog "title" prop should be React.ReactNode (not only string). */}
      <CommonDialog
        open={openGraphModal}
        maxWidth="lg"
        onClose={() => setOpenGraphModal(false)}
        title={
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
            <Typography sx={{ fontWeight: 700, fontSize: 16, lineHeight: 1.2 }}>
              {graphTitle || `${cardTitle} - Graph`}
            </Typography>
            {!!graphSubTitle && (
              <Typography sx={{ fontSize: 12, opacity: 0.75, lineHeight: 1.2 }}>
                {graphSubTitle}
              </Typography>
            )}
          </Box>
        }
      >
        <Box sx={{ width: '100%', height: '62vh', display: 'flex', flexDirection: 'column' }}>
          {/* FILTER BAR */}
          <Box
            sx={{
              display: 'flex',
              gap: 1,
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              my: 1,
              position: 'sticky',
              top: 0,
              zIndex: 2,
              backgroundColor: '#fff',
              pb: 1,
            }}
          >
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
              <FormControl size="small" sx={{ minWidth: 110 }}>
                <InputLabel>DB Type</InputLabel>
                <Select label="DB Type" value={dbType} onChange={(e) => setDbType(e.target.value as DbType)}>
                  <MenuItem value="current">current</MenuItem>
                  <MenuItem value="historic">historic</MenuItem>
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 110 }}>
                <InputLabel>Traffic Scale</InputLabel>
                <Select
                  label="Traffic Scale"
                  value={trafficScale}
                  onChange={(e) => setTrafficScale(String(e.target.value))}
                >
                  <MenuItem value="Kbps">Kbps</MenuItem>
                  <MenuItem value="Mbps">Mbps</MenuItem>
                  <MenuItem value="Gbps">Gbps</MenuItem>
                </Select>
              </FormControl>

              {dbType === 'historic' && (
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DateTimePicker
                    label="From Time"
                    value={fromTimeFilter}
                    onChange={(v) => v && setFromTimeFilter(v)}
                    slotProps={{ textField: { size: 'small', sx: { minWidth: 220 } } }}
                  />
                  <DateTimePicker
                    label="To Time"
                    value={toTimeFilter}
                    onChange={(v) => v && setToTimeFilter(v)}
                    slotProps={{ textField: { size: 'small', sx: { minWidth: 220 } } }}
                  />
                </LocalizationProvider>
              )}

              {dbType === 'current' && (
                <TextField
                  size="small"
                  label="Range"
                  value="Last 24 hours (auto)"
                  InputProps={{ readOnly: true }}
                  sx={{ minWidth: 200 }}
                />
              )}
            </Box>

            <Button
              size="small"
              variant="contained"
              sx={{ textTransform: 'none' }}
              disabled={!graphRow || graphLoading}
              onClick={() => graphRow && fetchGraph(graphRow)}
            >
              {graphLoading ? 'Loading...' : 'Refresh'}
            </Button>
          </Box>

          {/* GRAPH BODY */}
          <Box sx={{ flex: 1 }}>
            {graphLoading && (
              <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Typography>Loading graph...</Typography>
              </Box>
            )}

            {!graphLoading && graphError && (
              <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Typography color="error">{graphError}</Typography>
              </Box>
            )}

            {!graphLoading && !graphError && graphSeries.length === 0 && (
              <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Typography>No graph data</Typography>
              </Box>
            )}

            {!graphLoading && !graphError && graphSeries.length > 0 && (
              <ReactECharts style={{ width: '100%', height: '100%' }} option={graphOption} />
            )}
          </Box>
        </Box>
      </CommonDialog>

      {/* CLEAR DIALOG */}
      <CommonDialog
        open={openClearDialog}
        onClose={() => (isClearing ? undefined : setOpenClearDialog(false))}
        title={`Clear Alarm${rowsToClear.length > 1 ? 's' : ''}`}
      >
        <Box sx={{ minWidth: '30vw' }}>
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField
              label="User Name"
              fullWidth
              size="small"
              value={clearUserName}
              onChange={(e) => setClearUserName(e.target.value)}
              disabled={isClearing}
            />
            <TextField
              label="Comment"
              fullWidth
              size="small"
              value={clearComment}
              onChange={(e) => setClearComment(e.target.value)}
              helperText="Add CRQ number if change activity"
              disabled={isClearing}
            />
          </Box>

          <Typography variant="body2" sx={{ mb: 1 }}>
            You are going to clear <b>{rowsToClear.length}</b> alarm{rowsToClear.length > 1 ? 's' : ''}.
          </Typography>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 2 }}>
            <Button variant="outlined" size="small" onClick={() => setOpenClearDialog(false)} disabled={isClearing}>
              Cancel
            </Button>
            <Button
              variant="contained"
              size="small"
              sx={{ backgroundColor: '#990033' }}
              onClick={handleSubmitClear}
              disabled={isClearing}
            >
              {isClearing ? 'Clearing...' : 'Clear'}
            </Button>
          </Box>
        </Box>
      </CommonDialog>
    </>
  );
};

/* ----------------------------------------------
   SERVER STATUS CARD (MAIN EXPORT)
---------------------------------------------- */
interface Props {
  selectedCircle: string;
  cardSize: 'xs' | 'small' | 'medium' | 'large';
  cardsIdxStart: number;
  cardsIdxEnd: number;
  severity: string;
}

const ServerStatusCard: React.FC<Props> = ({ selectedCircle, cardSize, cardsIdxStart, cardsIdxEnd, severity }) => {
  const dashData = useAppSelector((state) => state.faultDashboard.data);
  if (!dashData?.routerStats) return null;

  const cardData = dashData.routerStats;

  return (
    <>
      {Object.entries(cardData)
        .slice(cardsIdxStart, cardsIdxEnd)
        .map(([key, card]) => (
          <Grid size={{ xs: 12, sm: 6, md: 2 }} key={card.label ?? key}>
            <SingleCard
              severity={severity}
              title={card.label}
              count={card.count ?? 0}
              variant={card.priority === 'P0' ? 'green' : card.priority === 'P1' ? 'red' : 'orange'}
              size={cardSize}
              selectedCircle={selectedCircle}
            />
          </Grid>
        ))}
    </>
  );
};

export default ServerStatusCard;
