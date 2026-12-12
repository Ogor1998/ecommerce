import React, { useState } from "react";
import {
  Box,
  Button,
  Divider,
  ListItemText,
  Menu,
  MenuItem,
} from "@mui/material";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import CheckIcon from "@mui/icons-material/Check";

export const DATE_RANGE_PRESETS = [
  { value: "today", label: "Today", days: 0 },
  { value: "7d", label: "Last 7 Days", days: 7 },
  { value: "30d", label: "Last 30 Days", days: 30 },
  { value: "90d", label: "Last 90 Days", days: 90 },
  { value: "this_month", label: "This Month", days: null },
  { value: "all", label: "All Time", days: null, dividerBefore: true },
];

export const getDateRangeBounds = (presetValue) => {
  const now = new Date();
  const endDate = now.toISOString();

  if (presetValue === "all") {
    return { preset: "all", label: "All Time", startDate: null, endDate: null };
  }

  if (presetValue === "today") {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return {
      preset: "today",
      label: "Today",
      startDate: start.toISOString(),
      endDate,
    };
  }

  if (presetValue === "this_month") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return {
      preset: "this_month",
      label: "This Month",
      startDate: start.toISOString(),
      endDate,
    };
  }

  const presetObj =
    DATE_RANGE_PRESETS.find((p) => p.value === presetValue) ||
    DATE_RANGE_PRESETS[2]; // Default: Last 30 Days

  const start = new Date(now);
  start.setDate(now.getDate() - presetObj.days);
  start.setHours(0, 0, 0, 0);

  return {
    preset: presetObj.value,
    label: presetObj.label,
    startDate: start.toISOString(),
    endDate,
  };
};

export const DateRangeDropdown = ({ value = "30d", onChange }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const selectedPreset =
    DATE_RANGE_PRESETS.find((item) => item.value === value) ||
    DATE_RANGE_PRESETS[2];

  const handleOpen = (e) => {
    setAnchorEl(e.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelect = (presetValue) => {
    setAnchorEl(null);
    if (presetValue === value) return;
    onChange?.(getDateRangeBounds(presetValue));
  };

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        onClick={handleOpen}
        startIcon={
          <CalendarTodayOutlinedIcon sx={{ fontSize: 15, color: "#6B7280" }} />
        }
        endIcon={
          <KeyboardArrowDownIcon
            sx={{
              fontSize: 18,
              color: "#6B7280",
              transform: open ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 0.15s ease",
            }}
          />
        }
        sx={{
          backgroundColor: "#FFFFFF",
          color: "#111827",
          borderColor: "#E5E7EB",
          borderRadius: "8px",
          textTransform: "none",
          fontSize: "13px",
          fontWeight: 600,
          px: 1.75,
          py: 0.75,
          "&:hover": {
            backgroundColor: "#F9FAFB",
            borderColor: "#D1D5DB",
          },
        }}
      >
        {selectedPreset.label}
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.75,
              minWidth: 185,
              borderRadius: 2,
              border: "1px solid #E5E7EB",
              boxShadow: "0 4px 16px rgba(17, 24, 39, 0.08)",
            },
          },
        }}
      >
        {DATE_RANGE_PRESETS.map((option) => {
          const isSelected = option.value === value;
          return (
            <React.Fragment key={option.value}>
              {option.dividerBefore && <Divider sx={{ my: 0.5 }} />}
              <MenuItem
                selected={isSelected}
                onClick={() => handleSelect(option.value)}
                sx={{
                  fontSize: "13px",
                  fontWeight: isSelected ? 600 : 500,
                  color: "#111827",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  py: 0.9,
                }}
              >
                <ListItemText
                  primaryTypographyProps={{
                    fontSize: "13px",
                    fontWeight: isSelected ? 600 : 500,
                  }}
                >
                  {option.label}
                </ListItemText>
                {isSelected && (
                  <CheckIcon sx={{ fontSize: 15, color: "#111827", ml: 1.5 }} />
                )}
              </MenuItem>
            </React.Fragment>
          );
        })}
      </Menu>
    </>
  );
};

export default DateRangeDropdown;
