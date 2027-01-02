import { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import Typography from "@mui/material/Typography";
import { Divider, IconButton, Stack, Grid, Paper, Avatar } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { formatTime } from "../../../../utils/formatTime";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { useNotification } from "../../../../context/NotificationContext";
import { changeTolocalCurrency } from "../../../../utils/changeTolocalCurrency";
import CheckIcon from "@mui/icons-material/Check";
import DoDisturbIcon from "@mui/icons-material/DoDisturb";
import { adminCustomersRecentOrders } from "../../../../api/admin";
import RecentOrdersItems from "./RecentOrdersItems";
import { Link as RouterLink } from "react-router-dom";

// Inside your component:
export default function CustomersDrawer({
  selectCustomer = {},
  setSelectCustomer,
  toggleDrawer,
  open,
}) {
  // console.log("this is selected order", selectCustomer);
  const { setMessage } = useNotification();
  const [customerStatus, setCustomerStatus] = useState(
    selectCustomer?.status || "",
  );
  const [userRecentOrders, setUserRecentOrders] = useState(null);
  //   const currentOption = statusOptions.find(
  //     (opt) => opt.value === orderStatus,
  //   ) || {
  //     label: orderStatus || "Select status",
  //     bg: "#F3F4F6",
  //     color: "#4B5563",
  //     dot: "#6B7280",
  //   };

  useEffect(() => {
    const fetchData = async () => {
      if (!selectCustomer) return;
      try {
        const res = await adminCustomersRecentOrders(selectCustomer?._id);
        setUserRecentOrders(res.data);
        console.log(res.data);
      } catch (err) {
        setMessage({
          text: err?.response?.data?.message,
          severity: "error",
        });
      }
    };
    fetchData();
  }, [selectCustomer]);

  console.log("this is selectedCustomer", selectCustomer);
  const [copied, setCopied] = useState(false);
  const copyToClipboard = async (e, text, successMsg) => {
    e.stopPropagation();
    toggleDrawer(false);
    if (!text) return;

    try {
      setCopied(true);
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
    const addr =
      selectCustomer?.shippingAddress?.find((item) => item.main) ||
      selectCustomer?.shippingAddress?.[0];

    const customerName = addr?.firstname || addr?.lastname || "";
    const phone = selectCustomer?.phone_number || addr?.phone_number || "";
    const lines = [
      customerName,
      // p/hone,
      addr?.lineOne,
      addr?.lineTwo,
      [addr?.city, addr?.state].filter(Boolean).join(", "),
    ].filter(Boolean);

    return lines.join("\n");
  };

  useEffect(() => {
    if (!selectCustomer) return;
  }, [selectCustomer]);

  console.log("this is select customer", selectCustomer);

  const mainAddress =
    selectCustomer.shippingAddress?.find((item) => item.main) ||
    selectCustomer.shippingAddress?.[0];

  return (
    <div>
      <Drawer anchor="right" open={open} onClose={toggleDrawer(false)}>
        <Box
          sx={{
            width: "480px",
            p: 2,
            minHeight: "100vh",
            display: "flex", // <-- ADD THIS
            flexDirection: "column", // <-- ADD THIS
            boxSizing: "border-box",
            gap: "10px",
          }}
          role="presentation"
        >
          <Stack
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
            direction="row"
          >
            <Stack
              direction="row"
              sx={{ display: "flex", alignItems: "center", gap: "10px" }}
            >
              <Avatar src={selectCustomer?.image}>
                {/* {"No image"}|| ( {selectCustomer?.firstname[0]}
                {selectCustomer?.lastname[0]}) */}
              </Avatar>
              <Box>
                <Typography variant="h6" sx={{ fontSize: "18px" }}>
                  {selectCustomer?.firstname} {selectCustomer?.lastname}
                </Typography>
                <Typography
                  variant="h6"
                  sx={{ fontSize: "13px", fontWeight: "400" }}
                >
                  {selectCustomer?.email}
                </Typography>
                <Typography
                  variant="h6"
                  sx={{ fontSize: "12px", fontWeight: "400" }}
                >
                  Customer since {formatTime(selectCustomer?.createdAt)}
                </Typography>
              </Box>
            </Stack>
            <IconButton
              onClick={toggleDrawer(false)}
              sx={{ backgroundColor: "#F3F4F6", borderRadius: "8px" }}
            >
              <CloseIcon />
            </IconButton>
          </Stack>

          <Divider />
          <Stack>
            <Grid
              container
              spacing={0}
              sx={{
                border: "1px solid #ccc",
                borderRadius: "12px",
                boxSizing: "border-box",
                alignItems: "center",
                backgroundColor: "#F9FAFB",
              }}
            >
              <Grid size={4}>
                <Box sx={{ p: 2, textAlign: "center" }}>
                  <Typography
                    variant="body1"
                    sx={{ fontSize: "11px", color: "#6B7280" }}
                  >
                    Total Spent
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{ fontWeight: "700", fontSize: "17px" }}
                  >
                    {changeTolocalCurrency(selectCustomer.totalSpent ?? 0)}
                  </Typography>
                </Box>
              </Grid>
              <Grid size={4}>
                <Box
                  sx={{
                    p: 2,
                    textAlign: "center",
                    borderLeft: "0.4px solid #000",
                    borderRight: "0.4px solid #000",
                  }}
                >
                  <Typography
                    variant="body1"
                    sx={{ fontSize: "11px", color: "#6B7280" }}
                  >
                    Paid Orders
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{ fontWeight: "700", fontSize: "17px" }}
                  >
                    {selectCustomer.ordersCount ?? 0}
                  </Typography>
                </Box>
              </Grid>
              <Grid size={4}>
                <Box sx={{ p: 2, textAlign: "center" }}>
                  <Typography
                    variant="body1"
                    sx={{ fontSize: "11px", color: "#6B7280" }}
                  >
                    Avg. Order Value
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{ fontWeight: "700", fontSize: "17px" }}
                  >
                    {changeTolocalCurrency(selectCustomer.avgOrderValue ?? 0)}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Stack>
          <Divider />

          <Stack sx={{ display: "flex", m: 2, gap: "14px" }}>
            <Typography variant="body1" sx={{ fontSize: "11px" }}>
              SAVED SHIPPING ADDRESSES
            </Typography>

            <Paper
              sx={{
                width: "432px",
                height: "113px",
                boxSizing: "border-box",
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                gap: "14px",
                justifyContent: "left",
                backgroundColor: "#F9FAFB",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    backgroundColor: "#111827",
                    color: "#ffff",
                    borderRadius: "6px",
                    textAlign: "center",
                    width: "48px",
                    fontSize: "11px",
                    padding: "3px 8px",
                  }}
                >
                  Home
                </span>

                <Button
                  sx={{
                    backgroundColor: "#ffffff",
                    color: "#000",
                    border: "1px solid #000",
                  }}
                  variant="contained"
                  onClick={(e) =>
                    copyToClipboard(
                      e,
                      formatShippingAddress(),
                      "Shipping address copied for dispatch",
                    )
                  }
                  startIcon={copied ? <CheckIcon /> : <ContentCopyIcon />}
                >
                  {copied ? "Copied" : "Copy"}
                </Button>
              </Box>
              <Typography variant="body1" sx={{ fontWeight: "700" }}>
                {selectCustomer?.user?.firstname}{" "}
                {selectCustomer?.user?.lastname}
              </Typography>
              <Typography
                variant="body1"
                sx={{ color: "#4B5563", fontSize: "13px" }}
              >
                {formatShippingAddress()} State
              </Typography>
            </Paper>
          </Stack>
          <Stack sx={{ height: "350px", padding: "20px", gap: "4px" }}>
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography
                variant="body1"
                sx={{ color: "#6B7280", fontWeight: "500", fontSize: "11px" }}
              >
                Recent Orders
              </Typography>

              <Typography
                component={RouterLink}
                to="/admin/orders"
                sx={{
                  fontSize: "12px",
                  fontWeight: 600,
                  color: "#1D4ED8",
                  textDecoration: "none",
                  "&:hover": { textDecoration: "underline" },
                }}
              >
                View All
              </Typography>
            </Box>
            <Stack divider={<Divider flexItem />} spacing={1.5}>
              {userRecentOrders?.map((item) => (
                <RecentOrdersItems item={item} key={item._id} />
              ))}
            </Stack>
          </Stack>

          <Box
            sx={{
              height: "123px",
              display: "flex",
              marginTop: "auto",
              flexDirection: "column",
              padding: "20px",
              gap: "10px",
              backgroundColor: "#F9FAFB",
            }}
          >
            <Typography
              variant="body1"
              sx={{ color: "#6B7280", fontSize: "11px", fontWeight: "500" }}
            >
              ADMIN ACCOUNT CONTROLS
            </Typography>

            <Button
              color="error"
              variant="outlined"
              startIcon={<DoDisturbIcon />}
            >
              Suspend Account
            </Button>
            <Typography
              variant="body1"
              sx={{ color: "#6B7280", fontSize: "12px" }}
            >
              Restricts login and checkout. Order history and payment records
              are kept.
            </Typography>
          </Box>
        </Box>
      </Drawer>
    </div>
  );
}
