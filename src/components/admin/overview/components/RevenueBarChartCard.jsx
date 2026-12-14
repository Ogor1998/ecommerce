import React, { useState, useMemo } from "react";
import { Box, Paper, Skeleton, Typography, Tooltip } from "@mui/material";
import { BarChart } from "@mui/x-charts/BarChart";
import { useAdmin } from "../../../../context/AdminContext";

const RANGE_OPTIONS = [
  { value: "7d", label: "7D", subtitle: "in the last 7 days" },
  { value: "30d", label: "30D", subtitle: "in the last 30 days" },
  { value: "90d", label: "90D", subtitle: "in the last 90 days" },
];

const formatNairaCompact = (value) => {
  if (value >= 1_000_000) {
    const m = value / 1_000_000;
    return `₦${Number.isInteger(m) ? m : m.toFixed(1)}M`;
  }
  if (value >= 1_000) return `₦${Math.round(value / 1_000)}k`;
  return `₦${value}`;
};

const formatNairaFull = (value) =>
  `₦${Number(value || 0).toLocaleString("en-NG")}`;

export const RevenueBarChartCard = ({ range = "30d", onRangeChange }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const { data, orderNumbers, loading } = useAdmin();
  const labels = data.map((d) => d.label);
  const values = data.map((d) => d.revenue);

  const activeRangeObj =
    RANGE_OPTIONS.find((r) => r.value === range) || RANGE_OPTIONS[1];

  const computedTotal = useMemo(() => {
    if (typeof orderNumbers.totalRevenue === "number")
      return orderNumbers.totalRevenue;
    return data.reduce((sum, item) => sum + (item.revenue || 0), 0);
  }, [data, orderNumbers.totalRevenue]);

  // Compute clean round Y-axis ceiling and 4 ticks (e.g., ₦0, ₦50k, ₦150k, ₦250k)
  const { maxVal, yTicks } = useMemo(() => {
    const peak = Math.max(...data.map((d) => d.revenue || 0), 0);
    if (peak === 0) {
      return { maxVal: 250000, yTicks: [250000, 150000, 50000, 0] };
    }
    const magnitude = Math.pow(10, Math.floor(Math.log10(peak)));
    const niceMax = Math.ceil(peak / (magnitude * 0.5)) * (magnitude * 0.5);
    return {
      maxVal: niceMax,
      yTicks: [
        niceMax,
        Math.round(niceMax * 0.6),
        Math.round(niceMax * 0.2),
        0,
      ],
    };
  }, [data]);

  // Pick 5 evenly spaced indices for sparse X-axis labels (first, 3 middle, last)
  const visibleLabelIndices = useMemo(() => {
    const len = data.length;
    if (len === 0) return new Set();
    if (len <= 7) return new Set(data.map((_, i) => i));

    const indices = new Set([
      0,
      Math.round((len - 1) * 0.25),
      Math.round((len - 1) * 0.5),
      Math.round((len - 1) * 0.75),
      len - 1,
    ]);
    return indices;
  }, [data]);

  const activeBarIndex = hoveredIndex !== null ? hoveredIndex : data.length - 1;

  return (
    <Paper
      elevation={0}
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%", // was { xs: "100%", lg: "760px" }
        minHeight: "302px", // was height: "302px"
        boxSizing: "border-box",
        padding: "20px",
        backgroundColor: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderRadius: "12px",
      }}
    >
      {/* Top Row: Title + Subtitle on left, 7D / 30D / 90D segmented control on right */}
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
        }}
      >
        <Box>
          <Typography
            sx={{
              fontSize: "15px",
              fontWeight: 700,
              color: "#111827",
              lineHeight: 1.3,
            }}
          >
            Revenue
          </Typography>
          {loading ? (
            <Skeleton width={160} height={18} sx={{ mt: 0.5 }} />
          ) : (
            <Typography
              sx={{
                fontSize: "13px",
                fontWeight: 500,
                color: "#6B7280",
                mt: 0.35,
              }}
            >
              {formatNairaFull(computedTotal)} {activeRangeObj.subtitle}
            </Typography>
          )}
        </Box>

        {/* 7D / 30D / 90D Segmented Toggle */}
        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            backgroundColor: "#F3F4F6",
            borderRadius: "8px",
            p: "3px",
            gap: "2px",
          }}
        >
          {RANGE_OPTIONS.map((opt) => {
            const isActive = opt.value === range;
            return (
              <Box
                key={opt.value}
                component="button"
                type="button"
                onClick={() => onRangeChange?.(opt.value)}
                sx={{
                  border: "none",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  fontSize: "12px",
                  fontWeight: 600,
                  px: 1.5,
                  py: 0.55,
                  borderRadius: "6px",
                  color: isActive ? "#111827" : "#6B7280",
                  backgroundColor: isActive ? "#FFFFFF" : "transparent",
                  boxShadow: isActive
                    ? "0 1px 2px rgba(17, 24, 39, 0.06)"
                    : "none",
                  transition: "all 0.15s ease",
                  "&:hover": {
                    color: "#111827",
                  },
                }}
              >
                {opt.label}
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* Chart Area */}
      {loading ? (
        <Skeleton
          variant="rounded"
          width="100%"
          height={195}
          sx={{ borderRadius: "8px" }}
        />
      ) : (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            mt: 2.5,
          }}
        >
          {/* Y-Axis + Bars Row */}
          <Box sx={{ display: "flex", flex: 1, alignItems: "stretch" }}>
            {/* Y-Axis Labels */}
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                pr: 2,
                pb: "2px",
                minWidth: 46,
                textAlign: "right",
              }}
            >
              {yTicks.map((tick, idx) => (
                <Typography
                  key={idx}
                  sx={{
                    fontSize: "11px",
                    fontWeight: 500,
                    color: "#9CA3AF",
                    lineHeight: 1,
                  }}
                >
                  {formatNairaCompact(tick)}
                </Typography>
              ))}
            </Box>

            {/* Bars Container */}
            <Box
              sx={{
                flex: 1,
                display: "flex",
                alignItems: "flex-end",
                gap: data.length > 45 ? "3px" : "6px",
                borderBottom: "1px solid #F3F4F6",
                pb: "1px",
              }}
            >
              {data.map((item, idx) => {
                const heightPct =
                  maxVal > 0
                    ? Math.max(
                        ((item.revenue || 0) / maxVal) * 100,
                        item.revenue > 0 ? 3 : 1.5,
                      )
                    : 1.5;
                const isHighlighted = idx === activeBarIndex;

                return (
                  <Tooltip
                    key={item.date || idx}
                    arrow
                    placement="top"
                    title={
                      <Box sx={{ textAlign: "center", py: 0.25 }}>
                        <Typography sx={{ fontSize: "11px", color: "#D1D5DB" }}>
                          {item.label}
                        </Typography>
                        <Typography sx={{ fontSize: "12px", fontWeight: 700 }}>
                          {formatNairaFull(item.revenue)}
                        </Typography>
                      </Box>
                    }
                  >
                    <Box
                      onMouseEnter={() => setHoveredIndex(idx)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      sx={{
                        flex: 1,
                        height: "100%",
                        display: "flex",
                        alignItems: "flex-end",
                        cursor: "pointer",
                      }}
                    >
                      <Box
                        sx={{
                          width: "100%",
                          height: `${heightPct}%`,
                          backgroundColor: isHighlighted
                            ? "#111827"
                            : "#D1D5DB",
                          borderRadius: "4px 4px 0 0",
                          transition:
                            "background-color 0.15s ease, height 0.25s ease",
                        }}
                      />
                    </Box>
                  </Tooltip>
                );
              })}
            </Box>
          </Box>

          {/* Sparse X-Axis Date Labels */}
          <Box
            sx={{
              display: "flex",
              pl: "62px", // Matches Y-axis width (46px + 16px padding)
              pt: 1.25,
            }}
          >
            {data.map((item, idx) => (
              <Box
                key={item.date || idx}
                sx={{
                  flex: 1,
                  position: "relative",
                  height: 16,
                }}
              >
                {visibleLabelIndices.has(idx) && (
                  <Typography
                    sx={{
                      position: "absolute",
                      left:
                        idx === 0
                          ? 0
                          : idx === data.length - 1
                            ? "auto"
                            : "50%",
                      right: idx === data.length - 1 ? 0 : "auto",
                      transform:
                        idx === 0 || idx === data.length - 1
                          ? "none"
                          : "translateX(-50%)",
                      whiteSpace: "nowrap",
                      fontSize: "11px",
                      fontWeight: 500,
                      color: "#9CA3AF",
                    }}
                  >
                    {item.label}
                  </Typography>
                )}
              </Box>
            ))}
          </Box>
        </Box>
      )}
    </Paper>
  );
};

export default RevenueBarChartCard;
