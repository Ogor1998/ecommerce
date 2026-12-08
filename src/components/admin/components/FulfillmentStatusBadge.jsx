import React from "react";
import { Box } from "@mui/material";

const FULFILLMENT_STATUS_CONFIG = {
  pending: {
    label: "Pending",
    bg: "#F3F4F6",
    color: "#4B5563",
    dot: "#6B7280",
  },
  paid: {
    label: "To Fulfill",
    bg: "#FEF3C7",
    color: "#B45309",
    dot: "#D97706",
  },
  processing: {
    label: "Processing",
    bg: "#FEF3C7",
    color: "#B45309",
    dot: "#D97706",
  },
  shipped: {
    label: "Shipped",
    bg: "#DBEAFE",
    color: "#1D4ED8",
    dot: "#2563EB",
  },
  delivered: {
    label: "Delivered",
    bg: "#DCFCE7",
    color: "#16A34A",
    dot: "#16A34A",
  },
  cancelled: {
    label: "Cancelled",
    bg: "#FEE2E2",
    color: "#DC2626",
    dot: "#DC2626",
  },
};

export const getFulfillmentStatusStyle = (status) => {
  const key = status?.toLowerCase();
  return (
    FULFILLMENT_STATUS_CONFIG[key] || {
      label: status || "Unknown",
      bg: "#F3F4F6",
      color: "#4B5563",
      dot: "#6B7280",
    }
  );
};

export const FulfillmentStatusBadge = ({ status, showDot = true }) => {
  const { label, bg, color, dot } = getFulfillmentStatusStyle(status);

  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        px: 1.25,
        py: 0.4,
        borderRadius: "9999px",
        backgroundColor: bg,
        color,
        fontSize: "12px",
        fontWeight: 600,
        lineHeight: 1.4,
        whiteSpace: "nowrap",
      }}
    >
      {showDot && (
        <Box
          component="span"
          sx={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            backgroundColor: dot,
            flexShrink: 0,
          }}
        />
      )}
      {label}
    </Box>
  );
};

export default FulfillmentStatusBadge;
