import { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import Typography from "@mui/material/Typography";
import {
  Divider,
  IconButton,
  Select,
  Stack,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PaymentStatusBadge from "./PaymentStatusBadge";
import { formatTime } from "../../../../utils/formatTime";
import FulfillmentStatusBadge from "./FulfillmentStatusBadge";
import { statusOptions } from "../../../../utils/statusOptions";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { adminUpdateOrderStatus } from "../../../../api/admin";
import { useNotification } from "../../../../context/NotificationContext";

// Inside your component:
export default function OrdersDrawer({
  seletedOrder,
  setSelectedOrder,
  toggleDrawer,
  open,
}) {
  // console.log("this is selected order", seletedOrder);
  const { setMessage } = useNotification();
  const [orderStatus, setOrderStatus] = useState(seletedOrder?.status || "");
  const currentOption = statusOptions.find(
    (opt) => opt.value === orderStatus,
  ) || {
    label: orderStatus || "Select status",
    bg: "#F3F4F6",
    color: "#4B5563",
    dot: "#6B7280",
  };

  useEffect(() => {
    if (seletedOrder?.status) {
      setOrderStatus(seletedOrder.status);
    }
  }, [seletedOrder]);

  const onStatusChange = async (orderId, status) => {
    try {
      const res = await adminUpdateOrderStatus(orderId, status);
      setSelectedOrder(res.data.order);
      setMessage({
        text: res.data.message,
        severity: "success",
      });
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message,
        severity: "error",
      });
    }
  };

  return (
    <div>
      <Drawer anchor="right" open={open} onClose={toggleDrawer(false)}>
        <Box sx={{ width: "480px", p: 2 }} role="presentation">
          <Stack
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
            direction="row"
          >
            <Typography variant="h6" sx={{ fontSize: "20px" }}>
              #{seletedOrder.paymentReference}
            </Typography>
            <IconButton
              onClick={toggleDrawer(false)}
              sx={{ backgroundColor: "#F3F4F6", borderRadius: "8px" }}
            >
              <CloseIcon />
            </IconButton>
          </Stack>
          <Stack
            sx={{
              display: "flex",
              //   justifyContent: "space-between",
              alignItems: "center",
              gap: "10px",
              m: 2,
            }}
            direction="row"
          >
            <PaymentStatusBadge status={seletedOrder.paymentStatus} />
            <FulfillmentStatusBadge status={seletedOrder.status} />
            <Typography variant="body1" color="initial">
              {formatTime(seletedOrder.createdAt)}
            </Typography>
          </Stack>
          <Divider />

          <Stack sx={{ display: "flex", m: 2, gap: "14px" }}>
            <Typography variant="body1" sx={{ color: "#6B7280" }}>
              Fulfillment
            </Typography>

            <Box sx={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <Typography
                component="label"
                htmlFor="order-status-select"
                variant="body2"
                fontWeight={500}
              >
                Order Status
              </Typography>

              {/* <FormControl size="small" sx={{ minWidth: 140 }}>
                <Select
                  id="order-status-select"
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value)}
                  displayEmpty
                >
                  {statusOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl> */}

              <FormControl size="small" sx={{ minWidth: 145 }}>
                <Select
                  id="order-status-select"
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value)}
                  displayEmpty
                  renderValue={() => (
                    <Box
                      sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        fontSize: "12px",
                        fontWeight: 600,
                        color: currentOption.color,
                      }}
                    >
                      <Box
                        component="span"
                        sx={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          backgroundColor: currentOption.dot,
                          flexShrink: 0,
                        }}
                      />
                      {currentOption.label}
                    </Box>
                  )}
                  sx={{
                    borderRadius: "9999px",
                    backgroundColor: currentOption.bg,
                    color: currentOption.color,
                    height: 30,
                    "& .MuiOutlinedInput-notchedOutline": {
                      border: "none",
                    },
                    "& .MuiSelect-select": {
                      py: 0.4,
                      pl: 1.5,
                      pr: "28px !important",
                      display: "flex",
                      alignItems: "center",
                    },
                    "& .MuiSelect-icon": {
                      color: currentOption.color,
                      fontSize: 18,
                      right: 6,
                    },
                  }}
                  MenuProps={{
                    PaperProps: {
                      sx: {
                        mt: 0.5,
                        borderRadius: 2,
                        border: "1px solid #E5E7EB",
                        boxShadow: "0 4px 16px rgba(17, 24, 39, 0.08)",
                      },
                    },
                  }}
                >
                  {statusOptions.map((option) => (
                    <MenuItem
                      key={option.value}
                      value={option.value}
                      sx={{
                        fontSize: "13px",
                        fontWeight: orderStatus === option.value ? 600 : 500,
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        py: 0.85,
                      }}
                    >
                      <Box
                        component="span"
                        sx={{
                          width: 7,
                          height: 7,
                          borderRadius: "50%",
                          backgroundColor: option.dot,
                          flexShrink: 0,
                        }}
                      />
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Button
                fullWidth
                size="large"
                variant="contained"
                onClick={() => onStatusChange(seletedOrder._id, orderStatus)}
              >
                Update Order Status
              </Button>
            </Box>
          </Stack>

          <Divider />

          <Stack sx={{ display: "flex", m: 2, gap: "14px" }}>
            <Typography variant="body1" sx={{ fontSize: "11px" }}>
              CUSTOMER & SHIPPING
            </Typography>

            <Paper
              sx={{
                width: "432px",
                height: "169px",
                boxSizing: "border-box",
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                gap: "14px",
                justifyContent: "left",
              }}
            >
              <Typography variant="body1" sx={{ fontWeight: "700" }}>
                {seletedOrder?.user?.firstname} {seletedOrder?.user?.lastname}
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: "#4B5563", fontSize: "13px" }}
              >
                {seletedOrder?.shippingAddress?.lineOne},
                {seletedOrder?.shippingAddress?.lineTwo}
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: "#4B5563", fontSize: "13px" }}
              >
                {seletedOrder?.shippingAddress?.city},
                {seletedOrder?.shippingAddress?.state} State
              </Typography>
              <Button
                variant="contained"
                sx={{
                  backgroundColor: "#ffffff",
                  color: "#000",
                  border: "1px solid #000",
                }}
                startIcon={<ContentCopyIcon />}
              >
                Copy Address
              </Button>
            </Paper>
          </Stack>

          <Button
            variant="outlined"
            fullWidth
            sx={{ mt: 2 }}
            onClick={toggleDrawer(false)}
          >
            Close
          </Button>
        </Box>
      </Drawer>
    </div>
  );
}
