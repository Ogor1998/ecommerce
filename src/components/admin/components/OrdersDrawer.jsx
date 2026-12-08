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
import { formatTime } from "../../../utils/formatTime";
import FulfillmentStatusBadge from "./FulfillmentStatusBadge";

const statusOptions = [
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export default function OrdersDrawer({ seletedOrder, toggleDrawer, open }) {
  console.log("this is selected order", seletedOrder);
  const [orderStatus, setOrderStatus] = useState(seletedOrder?.status || "");
  console.log("this is orde status", orderStatus);

  useEffect(() => {
    if (seletedOrder?.status) {
      setOrderStatus(seletedOrder.status);
    }
  }, [seletedOrder]);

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

              <FormControl size="small" sx={{ minWidth: 140 }}>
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
              </FormControl>
              <Button fullWidth size="large" variant="contained">
                Update Order Status
              </Button>
            </Box>
          </Stack>

          <Divider />

          <Stack sx={{ display: "flex", m: 2, gap: "14px" }}>
            <Typography variant="body1" color="initial">
              CUSTOMER & SHIPPING
            </Typography>

            <Paper
              sx={{
                width: "432px",
                height: "169px",
                boxSizing: "border-box",
                padding: "16px",
              }}
            >
              <Typography variant="body1" color="initial">
                {seletedOrder?.user?.firstname} {seletedOrder?.user?.lastname}
              </Typography>
              <Typography variant="body1" color="initial">
                {seletedOrder?.shippingAddress?.lineOne},
                {seletedOrder?.shippingAddress?.lineTwo}
              </Typography>
              <Typography variant="body1" color="initial">
                {seletedOrder?.shippingAddress?.city},
                {seletedOrder?.shippingAddress?.state} State
              </Typography>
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
