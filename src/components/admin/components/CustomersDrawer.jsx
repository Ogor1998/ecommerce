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

import { formatTime } from "../../../utils/formatTime";
import FulfillmentStatusBadge from "./FulfillmentStatusBadge";
import { statusOptions } from "../../../utils/statusOptions";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { useNotification } from "../../../context/NotificationContext";

// Inside your component:
export default function CustomersDrawer({
  selectCustomer,
  setSelectCustomer,
  toggleDrawer,
  open,
}) {
  // console.log("this is selected order", selectCustomer);
  const { setMessage } = useNotification();
  const [customerStatus, setCustomerStatus] = useState(
    selectCustomer?.status || "",
  );
  //   const currentOption = statusOptions.find(
  //     (opt) => opt.value === orderStatus,
  //   ) || {
  //     label: orderStatus || "Select status",
  //     bg: "#F3F4F6",
  //     color: "#4B5563",
  //     dot: "#6B7280",
  //   };

  useEffect(() => {
    if (selectCustomer?.status) {
      setOrderStatus(selectCustomer.status);
    }
  }, [selectCustomer]);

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
              {selectCustomer.firstname} {selectCustomer.lastname}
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
            {/* <PaymentStatusBadge status={selectCustomer?.paymentStatus} />
            <FulfillmentStatusBadge status={selectCustomer?.status} /> */}
            <Typography variant="body1" color="initial">
              {formatTime(selectCustomer?.createdAt)}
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
                {selectCustomer?.user?.firstname}{" "}
                {selectCustomer?.user?.lastname}
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: "#4B5563", fontSize: "13px" }}
              >
                {selectCustomer?.shippingAddress?.lineOne},
                {selectCustomer?.shippingAddress?.lineTwo}
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: "#4B5563", fontSize: "13px" }}
              >
                {selectCustomer?.shippingAddress?.city},
                {selectCustomer?.shippingAddress?.state} State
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
