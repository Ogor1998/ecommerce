import React, { useState } from "react";
import {
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import { useNotification } from "../../../../context/NotificationContext";

export const OrderRowActionsMenu = ({ order, onViewOrder, onCancelOrder }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const { setMessage } = useNotification();
  const handleOpen = (e) => {
    e.stopPropagation(); // Prevent triggering TableRow click
    setAnchorEl(e.currentTarget);
  };

  const handleClose = (e) => {
    e?.stopPropagation();
    setAnchorEl(null);
  };

  const copyToClipboard = async (e, text, successMsg) => {
    e.stopPropagation();
    setAnchorEl(null);
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
      setMessage({
        text: successMsg,
        severity: "success",
      });
    } catch {
      setMessage({
        text: "Could not copy to clipboard",
        severity: "error",
      });
    }
  };

  const formatShippingAddress = () => {
    const addr = order?.shippingAddress || {};
    const customerName = order?.user?.name || addr?.fullName || "";
    const phone = order?.user?.phone || addr?.phone || "";
    const lines = [
      customerName,
      phone,
      addr.lineOne,
      addr.lineTwo,
      [addr.city, addr.state].filter(Boolean).join(", "),
    ].filter(Boolean);

    return lines.join("\n");
  };

  const isCancellable =
    order?.status !== "cancelled" && order?.status !== "delivered";

  return (
    <>
      <IconButton
        size="small"
        aria-label="Order actions"
        onClick={handleOpen}
        sx={{
          color: "#6B7280",
          borderRadius: "8px",
          "&:hover": {
            backgroundColor: "#F3F4F6",
            color: "#111827",
          },
        }}
      >
        <MoreVertIcon fontSize="small" />
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        onClick={(e) => e.stopPropagation()}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.5,
              minWidth: 205,
              borderRadius: 2,
              border: "1px solid #E5E7EB",
              boxShadow: "0 4px 16px rgba(17, 24, 39, 0.08)",
            },
          },
        }}
      >
        <MenuItem
          onClick={(e) => {
            e.stopPropagation();
            setAnchorEl(null);
            onViewOrder?.(order);
          }}
          sx={{ fontSize: "13px", fontWeight: 500, py: 0.9 }}
        >
          <ListItemIcon sx={{ minWidth: 30 }}>
            <VisibilityOutlinedIcon sx={{ fontSize: 17, color: "#4B5563" }} />
          </ListItemIcon>
          <ListItemText primaryTypographyProps={{ fontSize: "13px" }}>
            View Order Details
          </ListItemText>
        </MenuItem>

        {order?.paymentReference && (
          <MenuItem
            onClick={(e) =>
              copyToClipboard(
                e,
                order.paymentReference,
                `Copied reference ${order.paymentReference}`,
              )
            }
            sx={{ fontSize: "13px", fontWeight: 500, py: 0.9 }}
          >
            <ListItemIcon sx={{ minWidth: 30 }}>
              <ContentCopyIcon sx={{ fontSize: 16, color: "#4B5563" }} />
            </ListItemIcon>
            <ListItemText primaryTypographyProps={{ fontSize: "13px" }}>
              Copy Paystack Ref
            </ListItemText>
          </MenuItem>
        )}

        <MenuItem
          onClick={(e) =>
            copyToClipboard(
              e,
              formatShippingAddress(),
              "Shipping address copied for dispatch",
            )
          }
          sx={{ fontSize: "13px", fontWeight: 500, py: 0.9 }}
        >
          <ListItemIcon sx={{ minWidth: 30 }}>
            <LocalShippingOutlinedIcon
              sx={{ fontSize: 17, color: "#4B5563" }}
            />
          </ListItemIcon>
          <ListItemText primaryTypographyProps={{ fontSize: "13px" }}>
            Copy Delivery Address
          </ListItemText>
        </MenuItem>

        {isCancellable && [
          <Divider key="divider" sx={{ my: 0.5 }} />,
          <MenuItem
            key="cancel"
            onClick={(e) => {
              e.stopPropagation();
              setAnchorEl(null);
              onCancelOrder?.(order._id);
            }}
            sx={{
              fontSize: "13px",
              fontWeight: 500,
              color: "#DC2626",
              py: 0.9,
            }}
          >
            <ListItemIcon sx={{ minWidth: 30 }}>
              <CancelOutlinedIcon sx={{ fontSize: 17, color: "#DC2626" }} />
            </ListItemIcon>
            <ListItemText primaryTypographyProps={{ fontSize: "13px" }}>
              Cancel Order
            </ListItemText>
          </MenuItem>,
        ]}
      </Menu>
    </>
  );
};

export default OrderRowActionsMenu;
