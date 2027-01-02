import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Typography,
  Paper,
  Tabs,
  Tab,
  Pagination,
  InputAdornment,
  TextField,
  Stack,
  InputLabel,
  FormControl,
  MenuItem,
  Select,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import DownloadIcon from "@mui/icons-material/Download";
import HeadingCards from "../overview/components/HeadingCards";

import { useSearchParams } from "react-router-dom";
import {
  adminUpdateBulkAllOrderStatus,
  adminUpdateBulkOrderStatus,
} from "../../../api/admin";
import { useNotification } from "../../../context/NotificationContext";
import { changeTolocalCurrency } from "../../../utils/changeTolocalCurrency";
import OrdersTable from "./components/OrdersTable";

import BulkFulfillmentDropdown from "./components/BulkFulfillmentDropdown";
import OrdersDrawer from "./components/OrdersDrawer";
import { useAdmin } from "../../../context/AdminContext";
import OrderBreakdownCards from "./components/OrderBreakdownCards";
import {
  sortOptions,
  iconChip,
  statusTabs,
} from "../../../utils/adminOrdersExtras";
import { TbCurrencyNaira } from "react-icons/tb";

import Inventory2Icon from "@mui/icons-material/Inventory2";
import ReplayIcon from "@mui/icons-material/Replay";

import LocalShippingIcon from "@mui/icons-material/LocalShipping";

const AdminOrders = () => {
  const [open, setOpen] = useState(false);
  const {
    orders,
    setOrders,
    orderNumbers,
    setSearchInput,
    searchInput,
    status,
    q,
    updateParams,
    totalPages,
    loading,
    page,
  } = useAdmin();
  const [seletedOrder, setSelectedOrder] = useState({});

  const toggleDrawer = (order, newOpen) => () => {
    setOpen(newOpen);
    setSelectedOrder(order);
  };

  const [searchParams, setSearchParams] = useSearchParams();
  const { setMessage } = useNotification();
  const sort = searchParams.get("sort") || "-createdAt";

  // 1. State to store the array of selected order IDs
  const [selectedOrderIds, setSelectedOrderIds] = useState([]);

  const onBulkUpdate = async (selectedOrderIds, status) => {
    try {
      const res = await adminUpdateBulkAllOrderStatus(selectedOrderIds, status);
      setMessage({
        text: res.data.message,
        severity: "success",
      });

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          selectedOrderIds.includes(order._id)
            ? { ...order, status: status }
            : order,
        ),
      );
      // setSelectedOrderIds([]);
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message,
        severity: "error",
      });
    }
  };

  const markAsShipped = async () => {
    try {
      console.log("these are the ids", selectedOrderIds);
      const res = await adminUpdateBulkOrderStatus(selectedOrderIds);
      setMessage({
        text: res.data.message,
        severity: "success",
      });

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          selectedOrderIds.includes(order._id)
            ? { ...order, status: "shipped" }
            : order,
        ),
      );
      // setSelectedOrderIds([]);
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message,
        severity: "error",
      });
    }
  };

  // 2. Handler passed to OrdersTable
  const handleSelectionChange = (newSelectedIds) => {
    setSelectedOrderIds(newSelectedIds);
  };

  const handleOrderStatusUpdated = (orderId, newStatus) => {
    setOrders((prevOrders) =>
      prevOrders.map((order) =>
        order._id === orderId ? { ...order, status: newStatus } : order,
      ),
    );
  };

  const topItems = [
    {
      title: "Total Revenue (Paid)",
      value: changeTolocalCurrency(orderNumbers.orderTotal),
      icon: TbCurrencyNaira,
      style: iconChip("#16A34A", "#DCFCE7"),
      subtitle: {
        text: "+12.4% vs last week",
        color: "#16A34A",
        backgroundColor: "#DCFCE7",
        borderRadius: "999px",
        padding: "4px 10px",
      },
    },
    {
      title: "Orders to Fulfill",
      value: orderNumbers.ordersToFulfill, // was ordersToFulfill: that is the fulfil count, not total orders
      icon: Inventory2Icon,
      style: iconChip("#B45309", "#FEF3C7"),
      backgroundColor: "#FEF3C7",
      subtitle: {
        text: "Needs action",
        color: "#B45309",
        backgroundColor: "#FDE68A",
        borderRadius: "999px",
        padding: "4px 10px",
      },
    },
    {
      title: "In Transit / Shipped",
      value: orderNumbers.ordersShipped,
      icon: LocalShippingIcon,
      style: iconChip("#1D4ED8", "#DBEAFE"),
      subtitle: {
        text: "On the way to customers",

        // color: "#B45309",
      },
    },
    {
      title: "Refunded / Cancelled",
      value: orderNumbers.ordersRefunded, // was hardcoded 1234
      icon: ReplayIcon,
      style: iconChip("#DC2626", "#FEE2E2"),
      subtitle: {
        text: "Last 7 days",

        // color: "#B45309",
      },
    },
  ];

  return (
    <Box
      sx={{
        width: "1200px",
        gap: "24px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Box>
          <Typography variant="body1" color="initial">
            Orders
          </Typography>
          <Typography variant="body1" color="initial">
            Manage payments, fulfillment and delivery for every order.
          </Typography>
        </Box>
        <Button startIcon={<DownloadIcon />} variant="outlined">
          Export CSV
        </Button>
      </Box>

      <OrderBreakdownCards topItems={topItems} />

      <Paper>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          sx={{
            p: 2,
            borderBottom: "1px solid",
            borderColor: "divider",
            width: "100%",
            display: "flex",
            justifyContent: "space-between",
            boxSizing: "border-box",
          }}
        >
          <Box
            sx={{
              borderBottom: 1,
              borderColor: "divider",
              px: 2,
            }}
          >
            <Tabs
              value={status}
              onChange={(_, newValue) => updateParams({ status: newValue })}
              variant="scrollable"
              scrollButtons="auto"
            >
              {statusTabs.map((tab) => (
                <Tab
                  key={tab.value}
                  value={tab.value}
                  label={tab.label}
                  sx={{ textTransform: "none", fontWeight: 600 }}
                />
              ))}
            </Tabs>
          </Box>
          <Box sx={{ display: "flex", gap: 1 }}>
            <TextField
              placeholder="Search order #, customer name, or email…"
              size="small"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />

            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel id="admin-sort-label">Sort by</InputLabel>
              <Select
                labelId="admin-sort-label"
                label="Sort by"
                value={sort}
                onChange={(e) => updateParams({ sort: e.target.value })}
              >
                {sortOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Stack>
        {/* Optional: Bulk action bar shown only when items are selected */}
        {selectedOrderIds.length > 0 && (
          <Stack
            direction="row"
            sx={{
              p: 2,

              bgcolor: "#EEF2FF", // or "#EFF6FF"

              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <Typography variant="subtitle2">
              {selectedOrderIds.length} order(s) selected
            </Typography>
            <Button
              variant="contained"
              onClick={() => markAsShipped()}
              startIcon={<LocalShippingIcon />}
            >
              Mark as Shipped
            </Button>
            <BulkFulfillmentDropdown
              selectedIds={selectedOrderIds}
              onBulkUpdate={onBulkUpdate}
              // onBulkUpdate={handleBulkStatusUpdate}
            />

            <Button
              size="small"
              onClick={() => setSelectedOrderIds([])}
              variant="outlined"
              sx={{
                textTransform: "none",
                fontSize: "13px",
                fontWeight: 500,
                color: "#6B7280",

                "&:hover": { color: "#111827", backgroundColor: "transparent" },
                marginLeft: "auto",
              }}
            >
              Clear selection
            </Button>
          </Stack>
        )}

        <OrdersTable
          orders={orders}
          onSelectionChange={handleSelectionChange}
          toggleDrawer={toggleDrawer}
          onOrderStatusUpdated={handleOrderStatusUpdated}
        />
        {/* Footer Pagination */}
        {!loading && totalPages > 1 && (
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              px: 2.5,
              py: 2,
              borderTop: "1px solid",
              borderColor: "divider",
              bgcolor: "#FAFAFA",
            }}
          >
            <Typography variant="caption" color="text.secondary">
              Page {page} of {totalPages}
            </Typography>
            <Pagination
              count={totalPages}
              page={page}
              color="primary"
              size="small"
              onChange={(_, value) => {
                updateParams({ page: value }, false);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          </Box>
        )}

        <OrdersDrawer
          toggleDrawer={toggleDrawer}
          open={open}
          seletedOrder={seletedOrder}
          setSelectedOrder={setSelectedOrder}
        />
      </Paper>
    </Box>
  );
};

export default AdminOrders;
