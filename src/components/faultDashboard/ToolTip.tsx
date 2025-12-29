

interface ToolTipProps {
  chartDom: HTMLElement;
}

class ToolTip {
  private chartDom: HTMLElement;

  constructor(chartDom: HTMLElement) {
    this.chartDom = chartDom;
  }

  // Main tooltip configuration
  getTooltipConfig() {
    return {
      trigger: 'item',
      hideDelay: 200,
      enterable: false,
      // Let inner HTML handle look; keep wrapper transparent
      backgroundColor: 'transparent',
      borderColor: 'transparent',
      borderWidth: 0,
      textStyle: {
        color: '#0b0b0bff',
        fontSize: 0.8 + 'vw',
        fontFamily: 'Arial, sans-serif',
      },
      padding: 0,
      confine: true,
      appendToBody: true,
      position: (
        point: number[],
        params: any,
        dom: HTMLElement,
        rect: any,
        size: any
      ) => this.getTooltipPosition(point, dom, size),
      formatter: (params: any) => this.formatTooltip(params),
    };
  }

  // Position calculation for tooltip - SMART POSITIONING
  private getTooltipPosition(
    point: number[],
    dom: HTMLElement,
    size: any
  ): number[] {
    // tooltip dimensions in vw/vh
    const tooltipWidth = (dom.offsetWidth || 20) * (100 / window.innerWidth);
    const tooltipHeight =
      (dom.offsetHeight || 20) * (100 / window.innerHeight);

    let x = point[0];
    let y = point[1];
    const margin = 1; // ~1vw margin
    const mapWidth = size.viewSize[0];
    const mapHeight = size.viewSize[1];

    // For bottom half of map, ALWAYS show above
    if (y > mapHeight * 0.5) {
      y = y - tooltipHeight - 2;
    } else {
      y = y + 2;
    }

    // Handle X positioning
    if (x + tooltipWidth + margin > mapWidth) {
      x = x - tooltipWidth - 2;
    } else {
      x = x + 2;
    }

    // Keep tooltip inside map boundaries
    x = Math.max(margin, Math.min(x, mapWidth - tooltipWidth - margin));
    y = Math.max(margin, Math.min(y, mapHeight - tooltipHeight - margin));

    return [x, y];
  }

  // Tooltip formatter function
  private formatTooltip(params: any): string {
    const data = params.data;

    if (!data || !data.stats) {
      return this.getNoDataTooltip(params.name);
    }

    const routerStats: any[] = data.stats.routerStats || [];

    if (!Array.isArray(routerStats) || routerStats.length === 0) {
      return this.getNoIssuesTooltip(data);
    }

    const processedStats = this.processRouterStats(routerStats);
    const processedKeys = Object.keys(processedStats);

    if (processedKeys.length === 0) {
      return this.getNoIssuesTooltip(data);
    }

    return this.getStatsTooltip(data, processedKeys, processedStats);
  }

  // ✅ routerStats ke liye special processing
  // input: [{code, label, count, priority}, ...]
  // output: { 'Traffic High Util': 60, 'Traffic Sudden Surge': 54, ... }
  private processRouterStats(routerStats: any[]): { [key: string]: number } {
    // Step 1: normalize data
    const normalized = routerStats.map((item) => ({
      key: item?.label || item?.code || 'Unknown',
      count: typeof item?.count === 'number' ? item.count : 0,
    }));

    // Step 2: split based on count
    const withCount = normalized.filter((i) => i.count > 0);
    const zeroCount = normalized.filter((i) => i.count === 0);

    // Step 3: sort alphabetically (A → Z)
    const alphaSort = (a: any, b: any) =>
      a.key.localeCompare(b.key, undefined, { sensitivity: 'base' });

    withCount.sort(alphaSort);
    zeroCount.sort(alphaSort);

    // Step 4: merge → non-zero first, then zero
    const finalSorted = [...withCount, ...zeroCount];

    // Step 5: convert back to object (preserves order)
    const processed: { [key: string]: number } = {};
    finalSorted.forEach((item) => {
      processed[item.key] = item.count;
    });

    return processed;
  }

  // (Optional) generic processor – abhi use nahi kar rahe but future ke liye rehne do
  private processStatsData(stats: any): { [key: string]: number } {
    const processedStats: { [key: string]: number } = {};
    Object.keys(stats).forEach((key) => {
      const statValue = stats[key];
      if (typeof statValue === 'object' && statValue !== null) {
        if (typeof statValue.count === 'number') {
          processedStats[key] = statValue.count;
        } else if (typeof (statValue as any).length === 'number') {
          processedStats[key] = (statValue as any).length;
        } else if (Array.isArray(statValue)) {
          processedStats[key] = statValue.length;
        } else {
          processedStats[key] = Object.keys(statValue).length;
        }
      } else if (typeof statValue === 'number') {
        processedStats[key] = statValue;
      } else if (
        typeof statValue === 'string' &&
        !isNaN(Number(statValue))
      ) {
        processedStats[key] = Number(statValue);
      } else {
        processedStats[key] = 0;
      }
    });
    return processedStats;
  }

  // No data tooltip (compact + modern)
  private getNoDataTooltip(name: string): string {
    return `
      <div style="
        max-width: 16vw;
        padding: 0.6vh 0.7vw;
        border-radius: 0.8vh;
        background: rgba(17, 24, 39, 0.96);
        box-shadow: 0 0.6vh 1.4vh rgba(0,0,0,0.35);
        backdrop-filter: blur(4px);
        color: #e5e7eb;
        font-family: Arial, sans-serif;
        font-size: 0.75vw;
        line-height: 1.2;
      ">
        <div style="font-size: 0.85vw; font-weight: 600; margin-bottom: 0.2vh; color:#f9fafb;">
          ${name}
        </div>
        <div style="font-size: 0.7vw; opacity: 0.8;">No data available</div>
      </div>`;
  }

  // No issues tooltip (compact + modern)
  private getNoIssuesTooltip(data: any): string {
    return `
      <div style="
        max-width: 16vw;
        padding: 0.6vh 0.7vw;
        border-radius: 0.8vh;
        background: rgba(17, 24, 39, 0.96);
        box-shadow: 0 0.6vh 1.4vh rgba(0,0,0,0.35);
        backdrop-filter: blur(4px);
        color: #e5e7eb;
        font-family: Arial, sans-serif;
        font-size: 0.75vw;
        line-height: 1.2;
      ">
        <div style="font-size: 0.85vw; font-weight: 600; margin-bottom: 0.2vh; color:#f9fafb;">
          ${data.circle}
        </div>
        <div style="font-size: 0.7vw; color:#4ade80; display:flex; justify-content:space-between; gap:0.4vw;">
          <span>No Issues</span>
          <span style="font-weight:600;">${data.value}</span>
        </div>
      </div>`;
  }

  // Main stats tooltip - Clean layout, minimal size
  private getStatsTooltip(data: any, statKeys: string[], stats: any): string {
    let tooltip = `
      <div style="
        max-width: 20vw;
        padding: 0.7vh 0.8vw;
        border-radius: 0.9vh;
        background: rgba(17, 24, 39, 0.96);
        box-shadow: 0 0.6vh 1.4vh rgba(0,0,0,0.35);
        backdrop-filter: blur(4px);
        color: #e5e7eb;
        font-family: Arial, sans-serif;
        font-size: 0.7vw;
        line-height: 1.2;
      ">
    `;
    tooltip += this.getTooltipHeader(data);
    tooltip += this.getAllContent(statKeys, stats);
    tooltip += `</div>`;
    return tooltip;
  }

  // Tooltip header (tight + modern)
  private getTooltipHeader(data: any): string {
    return `
      <div style="
        display:flex;
        justify-content:space-between;
        align-items:center;
        margin-bottom: 0.4vh;
        padding-bottom: 0.4vh;
        border-bottom: 0.15vh solid rgba(75, 85, 99, 0.9);
      ">
        <div style="
          font-size: 0.85vw;
          font-weight: 600;
          color:#f9fafb;
          margin-right:0.4vw;
          white-space:nowrap;
          overflow:hidden;
          text-overflow:ellipsis;
        ">
          ${data.circle}
        </div>
        <div style="font-size: 0.7vw; color:#9ca3af; white-space:nowrap;">
          Issues: <span style="font-weight:600; color:#fbbf24;">${data.value}</span>
        </div>
      </div>
    `;
  }

  // Content layout (2-column compact grid)
  private getAllContent(statKeys: string[], stats: any): string {
    let content = `
      <div style="width: 100%;">
        <div style="
          display: grid;
          grid-template-columns: minmax(0,1fr) minmax(0,1fr);
          gap: 0.2vh 0.4vw;
          width: 100%;
        ">
    `;
    content += this.getAllStatsItems(statKeys, stats);
    content += `</div></div>`;
    return content;
  }

  // All stats items
  private getAllStatsItems(statKeys: string[], stats: any): string {
    let items = '';
    statKeys.forEach((key) => {
      const value = stats[key];
      items += this.getStatItem(key, value);
    });
    return items;
  }

  // Stat item (compact row)
  private getStatItem(key: string, value: number): string {
    const isIssue = value > 0;
    const color = isIssue ? '#f87171' : '#4ade80';
    const valueColor = isIssue ? '#fecaca' : '#bbf7d0';
    const fontWeight = isIssue ? '600' : '500';
    const displayKey = this.formatKeyName(key);

    return `
      <div style="
        display:flex;
        justify-content:space-between;
        align-items:center;
        padding: 0.25vh 0.4vw;
        border-radius: 0.4vh;
        background: rgba(31, 41, 55, 0.9);
        min-height: 1.4vh;
      ">
        <span style="
          color:${color};
          font-size:0.65vw;
          flex:1;
          margin-right:0.4vw;
          overflow:hidden;
          white-space:nowrap;
          text-overflow:ellipsis;
        ">
          ${displayKey}
        </span>
        <span style="
          color:${valueColor};
          font-weight:${fontWeight};
          font-size:0.8vw;
          min-width:1.2vw;
          text-align:right;
        ">
          ${value}
        </span>
      </div>
    `;
  }

  // Format key names
  private formatKeyName(key: string): string {
    return key
      .replace(/_/g, ' ')
      .replace(/([A-Z])/g, ' $1')
      .toLowerCase()
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
      .trim();
  }
}

export default ToolTip;