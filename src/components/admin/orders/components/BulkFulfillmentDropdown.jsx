import React, { useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  Menu,
  MenuItem,
} from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";

const BULK_ACTIONS = [
  {
    status: "shipped",
    label: "Mark as Shipped",
    icon: LocalShippingOutlinedIcon,
    color: "#1D4ED8",
  },
  {
    status: "delivered",
    label: "Mark as Delivered",
    icon: CheckCircleIcon,
    color: "#16A34A",
  },
  {
    status: "processing",
    label: "Mark as Processing",
    icon: AutorenewIcon,
    color: "#B45309",
  },
  {
    status: "cancelled",
    label: "Mark as Cancelled",
    icon: CancelOutlinedIcon,
    color: "#DC2626",
    // dividerBefore: true,
  },
];

export const BulkFulfillmentDropdown = ({
  selectedIds = [],
  onBulkUpdate,
  disabled = false,
}) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [updating, setUpdating] = useState(false);

  const open = Boolean(anchorEl);
  const count = selectedIds.length;

  if (count === 0) return null;

  const handleOpen = (e) => {
    if (!disabled && !updating) {
      setAnchorEl(e.currentTarget);
    }
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleAction = async (nextStatus) => {
    setAnchorEl(null);
    if (!onBulkUpdate) return;

    try {
      setUpdating(true);
      await onBulkUpdate(selectedIds, nextStatus);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <>
      <Button
        variant="contained"
        size="small"
        onClick={handleOpen}
        disabled={disabled || updating}
        endIcon={
          updating ? (
            <CircularProgress size={14} sx={{ color: "#fff" }} />
          ) : (
            <KeyboardArrowDownIcon
              sx={{
                transform: open ? "rotate(180deg)" : "rotate(0deg)",
                transition: "transform 0.15s ease",
              }}
            />
          )
        }
        sx={{
          color: "#111827",
          backgroundColor: "#FFFFFF",
          textTransform: "none",
          fontSize: "13px",
          fontWeight: 600,
          borderRadius: "8px",
          px: 1.75,
          py: 0.75,
          boxShadow: "none",
          "&:hover": {
            backgroundColor: "#FFFFFF",
            boxShadow: "none",
          },
          border: "1px solid #000",
        }}
      >
        {updating ? "Updating..." : `Update Status (${count})`}
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{
          paper: {
            sx: {
              mt: 0.75,
              minWidth: 205,
              borderRadius: 2,
              border: "1px solid #E5E7EB",
              boxShadow: "0 4px 16px rgba(17, 24, 39, 0.08)",
            },
          },
        }}
      >
        {BULK_ACTIONS.map((action) => {
          const IconComponent = action.icon;
          return (
            <React.Fragment key={action.status}>
              {/* {action.dividerBefore && <Divider sx={{ my: 0.5 }} />} */}
              <MenuItem
                onClick={() => handleAction(action.status)}
                sx={{
                  fontSize: "13px",
                  fontWeight: 500,
                  color: action.status === "cancelled" ? "#DC2626" : "#111827",
                  display: "flex",
                  alignItems: "center",
                  gap: 1.25,
                  py: 1,
                }}
              >
                <IconComponent sx={{ fontSize: 17, color: action.color }} />
                <Box component="span">{action.label}</Box>
              </MenuItem>
            </React.Fragment>
          );
        })}
      </Menu>
    </>
  );
};

export default BulkFulfillmentDropdown;
