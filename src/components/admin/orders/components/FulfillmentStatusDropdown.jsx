import React, { useState } from "react";
import { Box, CircularProgress, Menu, MenuItem } from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import CheckIcon from "@mui/icons-material/Check";

const FULFILLMENT_STATUS_CONFIG = {
  processing: {
    label: "Processing",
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
  // processing: {
  //   label: "Processing",
  //   bg: "#FEF3C7",
  //   color: "#B45309",
  //   dot: "#D97706",
  // },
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

const SELECTABLE_STATUSES = [
  // "pending",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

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

export const FulfillmentStatusDropdown = ({
  status,
  orderId,
  onStatusChange,
  options = SELECTABLE_STATUSES,
  disabled = false,
}) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [updating, setUpdating] = useState(false);

  const open = Boolean(anchorEl);
  const currentKey = status?.toLowerCase();
  const { label, bg, color, dot } = getFulfillmentStatusStyle(status);

  const handleOpen = (e) => {
    e.stopPropagation(); // Prevents triggering table row click / opening drawer
    if (!disabled && !updating) {
      setAnchorEl(e.currentTarget);
    }
  };

  const handleClose = (e) => {
    e?.stopPropagation();
    setAnchorEl(null);
  };

  const handleSelect = async (e, nextStatus) => {
    e.stopPropagation();
    setAnchorEl(null);

    if (nextStatus === currentKey || !onStatusChange) return;

    try {
      setUpdating(true);
      await onStatusChange(orderId, nextStatus);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <>
      <Box
        component="button"
        type="button"
        onClick={handleOpen}
        disabled={disabled || updating}
        sx={{
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          px: 1.25,
          py: 0.4,
          borderRadius: "9999px",
          border: "none",
          backgroundColor: bg,
          color,
          fontSize: "12px",
          fontWeight: 600,
          lineHeight: 1.4,
          whiteSpace: "nowrap",
          cursor: disabled ? "default" : "pointer",
          transition: "filter 0.15s ease",
          "&:hover": {
            filter: disabled ? "none" : "brightness(0.95)",
          },
        }}
      >
        {updating ? (
          <CircularProgress size={10} sx={{ color }} />
        ) : (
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

        {!disabled && (
          <KeyboardArrowDownIcon
            sx={{
              fontSize: 15,
              ml: -0.25,
              transform: open ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 0.15s ease",
            }}
          />
        )}
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        onClick={(e) => e.stopPropagation()}
        PaperProps={{
          sx: {
            mt: 0.5,
            minWidth: 165,
            borderRadius: 2,
            border: "1px solid #E5E7EB",
            boxShadow: "0 4px 16px rgba(17, 24, 39, 0.08)",
          },
        }}
      >
        {options.map((optionKey) => {
          const item = getFulfillmentStatusStyle(optionKey);
          const isSelected = optionKey === currentKey;

          return (
            <MenuItem
              key={optionKey}
              selected={isSelected}
              onClick={(e) => handleSelect(e, optionKey)}
              sx={{
                fontSize: "13px",
                fontWeight: isSelected ? 600 : 500,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1.5,
                py: 0.9,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box
                  component="span"
                  sx={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    backgroundColor: item.dot,
                  }}
                />
                {item.label}
              </Box>
              {isSelected && (
                <CheckIcon sx={{ fontSize: 15, color: "#111827" }} />
              )}
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
};

export default FulfillmentStatusDropdown;
