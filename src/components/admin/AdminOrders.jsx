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
  TableContainer,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import DownloadIcon from "@mui/icons-material/Download";
import HeadingCards from "./components/HeadingCards";

import { useSearchParams } from "react-router-dom";
import {
  adminOrders,
  adminUpdateBulkOrderStatus,
  adminUpdateBulkAllOrderStatus,
} from "../../api/orders";
import { useNotification } from "../../context/NotificationContext";
import { changeTolocalCurrency } from "../../utils/changeTolocalCurrency";
import OrdersTable from "./components/OrdersTable";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import BulkFulfillmentDropdown from "./components/BulkFulfillmentDropdown";
import OrdersDrawer from "./components/OrdersDrawer";

const statusTabs = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid/Unfulfilled" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "pending", label: "Pending/Failed" },
];

const sortOptions = [
  { value: "-createdAt", label: "Newest" },
  { value: "price", label: "Price: low to high" },
  { value: "-price", label: "Price: high to low" },
  { value: "stock", label: "Stock: low to high" },
  { value: "name", label: "Name: A to Z" },
];

const PAGE_SIZE = 10;

const AdminOrders = () => {
  const [open, setOpen] = useState(false);
  const [seletedOrder, setSelectedOrder] = useState({});
  const [orders, setOrders] = useState([]);
  const toggleDrawer = (order, newOpen) => () => {
    setOpen(newOpen);
    setSelectedOrder(order);
  };

  const [searchParams, setSearchParams] = useSearchParams();
  const { setMessage } = useNotification();
  // URL-synced filters & pagination
  const status = searchParams.get("status") || "all";
  //  const category = searchParams.get("category") || "";
  const sort = searchParams.get("sort") || "-createdAt";
  const page = Number(searchParams.get("page")) || 1;
  const q = searchParams.get("q") || "";
  const [searchInput, setSearchInput] = useState(q);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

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

  const updateParams = (changes, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (!value || value === "all") next.delete(key);
      else next.set(key, value);
    });
    if (resetPage) next.delete("page");
    setSearchParams(next);
  };

  const [orderNumbers, setOrderNumbers] = useState({});
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== q) updateParams({ q: searchInput });
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await adminOrders({
          params: {
            q: q || undefined,
            status: status !== "all" ? status : undefined,
            // sort,
            page,
            limit: PAGE_SIZE,
          },
        });
        console.log(res.data);
        setOrders(res.data.orders);
        setOrderNumbers(res.data.numbers);
        setTotalPages(res.data.totalPages);
      } catch (err) {
        setMessage({
          text: "Failed to load admin orders",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [q, status, page, PAGE_SIZE]);

  const handleOrderStatusUpdated = (orderId, newStatus) => {
    setOrders((prevOrders) =>
      prevOrders.map((order) =>
        order._id === orderId ? { ...order, status: newStatus } : order,
      ),
    );
  };

  return (
    <Box
      sx={{
        width: "1200px",
        gap: "24px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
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

      <Box
        sx={{
          width: "100%",
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fill, minmax(min(250px, 100%), 1fr))",
          gap: 2,
        }}
      >
        <HeadingCards
          title={"Total Revenue (Paid)"}
          number={changeTolocalCurrency(orderNumbers.orderTotal)}
        />
        <HeadingCards
          title={"Orders to fufill"}
          number={orderNumbers.ordersToFulfill}
        />
        <HeadingCards
          title={"In transit/shipped"}
          number={orderNumbers.ordersShipped}
        />
        <HeadingCards
          title={"Refunded / Cancelled"}
          number={orderNumbers.ordersRefunded}
        />
      </Box>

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
