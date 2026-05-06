/**
 * Returns theme-aware styles for Recharts components.
 * Call this inside any component that renders charts.
 */
export const getChartTheme = (isDark: boolean) => ({
  tooltip: {
    backgroundColor: isDark ? "hsl(220,85%,12%)" : "#ffffff",
    border: isDark ? "1px solid rgba(255,255,255,0.1)" : "1px solid #e2e8f0",
    borderRadius: "8px",
    color: isDark ? "#fff" : "#1e293b",
    fontSize: "12px",
  },
  tick: {
    fill: isDark ? "rgba(255,255,255,0.4)" : "#64748b",
    fontSize: 11,
  },
  grid: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)",
  cursor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)",
  polarGrid: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)",
  polarAngleTick: isDark ? "rgba(255,255,255,0.5)" : "#475569",
  legendText: isDark ? "rgba(255,255,255,0.6)" : "#475569",
  pieLabel: isDark ? "#fff" : "#1e293b",
});
