import React, { useEffect, useState } from "react";
import { Box, Paper, Typography, Button, Divider, Stack } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useAdmin } from "../../../context/AdminContext";
import { changeTolocalCurrency } from "../../../utils/changeTolocalCurrency";
import { TbCurrencyNaira } from "react-icons/tb";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import SellIcon from "@mui/icons-material/Sell";
import PeopleIcon from "@mui/icons-material/People";
import IosShareIcon from "@mui/icons-material/IosShare";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import PaymentIcon from "@mui/icons-material/Payment";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import DoDisturbIcon from "@mui/icons-material/DoDisturb";
import DateRangeDropdown from "../shared/DateRangeDropDown";
import BreakDownCards from "./components/BreakDownCards";
import RevenueBarChartCard from "./components/RevenueBarChartCard";
import NeedsAttentionCard from "./components/NeedsAttentionCard";
import LowStockItemsList from "./components/LowStockItemsList";
import RecentOrdersTable from "./components/RecentOrdersTable";
import AdminOverviewSkeleton from "./components/AdminOverviewSkeleton";
import {
  cardSx,
  cardTitleSx,
  cardLinkSx,
  splitRowSx,
} from "../../../utils/overviewStyles";

import { useAuth } from "../../../context/AuthContext";
import { color } from "framer-motion";

const iconChip = (color, backgroundColor) => ({
  color,
  backgroundColor,
  fontSize: 22,
  borderRadius: "8px",
  padding: "8px",
});

const AdminOverview = () => {
  const { orderNumbers, dateRange, setDateRange, lowStockProducts } =
    useAdmin();
  const [chartRange, setChartRange] = useState("30d");
  const { currentUser } = useAuth();

  console.log("these are order numbers", orderNumbers);
  // useEffect(() => {
  //   if (currentUser.role !== "admin") return;
  // }, [currentUser]);

  // Swap for your real loading flag if useAdmin exposes one.
  const isLoading = !orderNumbers || !lowStockProducts;
  if (isLoading) return <AdminOverviewSkeleton />;

  const topItems = [
    {
      title: "Revenue",
      value: changeTolocalCurrency(orderNumbers.orderTotal),
      icon: TbCurrencyNaira,
      style: iconChip("#16A34A", "#DCFCE7"),
      // subtitle: "Needs action",
    },
    {
      title: "Orders",
      value: orderNumbers.totalOrders, // was ordersToFulfill: that is the fulfil count, not total orders
      icon: ShoppingCartIcon,
      style: iconChip("#1D4ED8", "#DBEAFE"),
      // backgroundColor: "#FEF3C7",
      // subtitle: {
      //   text: "Needs action",
      //   color: "#B45309",
      // },
    },
    {
      title: "Customers",
      value: orderNumbers.totalCustomers,
      icon: PeopleIcon,
      style: iconChip("#B45309", "#FEF3C7"),
      // subtitle: {
      //   text: "Needs action",
      //   color: "#B45309",
      // },
    },
    {
      title: "Avg. order value",
      value: changeTolocalCurrency(orderNumbers.avgOrder), // was hardcoded 1234
      icon: SellIcon,
      style: iconChip("#374151", "#F3F4F6"),
      // subtitle: {
      //   text: "Needs action",
      //   color: "#B45309",
      // },
    },
  ];

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 3,
        width: "100%",
        maxWidth: "1200px",
        mx: "auto",
        containerType: "inline-size", // lets the rows below use @container
      }}
    >
      {/* Page header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        sx={{ alignItems: { xs: "flex-start", sm: "center" }, gap: 1.5 }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", mr: "auto" }}>
          <Typography variant="h5" sx={{ fontWeight: 700, color: "#111827" }}>
            Overview
          </Typography>
          <Typography variant="body2" sx={{ color: "#6B7280" }}>
            Here’s what’s happening in your store.
          </Typography>
        </Box>

        <DateRangeDropdown
          value={dateRange.preset}
          onChange={(nextRange) => setDateRange(nextRange)}
        />
        <Button
          variant="outlined"
          startIcon={<IosShareIcon />}
          sx={{ borderColor: "#D1D5DB", color: "#374151", fontWeight: 600 }}
        >
          Export report
        </Button>
      </Stack>

      {/* KPI strip */}
      <BreakDownCards topItems={topItems} />

      {/* Row 2: revenue chart + needs attention (equal height) */}
      <Box sx={splitRowSx("stretch")}>
        {/* RevenueBarChartCard should use {...cardSx} and fill its grid cell */}
        <RevenueBarChartCard
          range={chartRange}
          onRangeChange={(nextRange) => setChartRange(nextRange)}
        />

        <Paper
          elevation={0}
          sx={{ ...cardSx, display: "flex", flexDirection: "column", gap: 0.5 }}
        >
          <Typography sx={{ ...cardTitleSx, mb: 1 }}>
            Needs attention
          </Typography>

          <NeedsAttentionCard
            icon={<ShoppingBagIcon />}
            value={orderNumbers.ordersToFulfill}
            title="Orders to fulfill"
            subtitle="Paid, awaiting shipment"
            backgroundColor="#FEF3C7"
            color="#B45309"
            link="/admin/orders?status=paid"
          />
          <Divider />
          <NeedsAttentionCard
            icon={<PaymentIcon />}
            value={orderNumbers.failedPayments} // was ordersToFulfill (copy-paste)
            title="Failed payments"
            subtitle="Stuck Paystack checkouts"
            backgroundColor="#FEE2E2"
            color="#DC2626"
            link="/admin/orders?status=pending"
          />
          <Divider />
          <NeedsAttentionCard
            icon={<WarningAmberIcon />}
            value={orderNumbers.lowStock}
            title="Low stock"
            subtitle="5 units or fewer"
            backgroundColor="#FEF3C7"
            color="#B45309"
            link="/admin/products?status=low_stock"
          />
          <Divider />
          <NeedsAttentionCard
            icon={<DoDisturbIcon />}
            value={orderNumbers.suspendedUsers}
            title="Suspended accounts"
            subtitle="Restricted customers"
            backgroundColor="#F3F4F6"
            color="#374151"
            link="/admin/customers?status=suspended"
          />
        </Paper>
      </Box>

      {/* Row 3: recent orders + low stock (low stock hugs its content) */}
      <Box sx={splitRowSx("start")}>
        <Paper
          elevation={0}
          sx={{
            ...cardSx,
            display: "flex",
            flexDirection: "column",
            gap: 0.5,
            minWidth: 0,
            overflowX: "auto",
          }}
        >
          <Stack
            direction="row"
            sx={{ alignItems: "center", justifyContent: "space-between" }}
          >
            <Typography sx={cardTitleSx}>Recent orders</Typography>
            <Typography
              component={RouterLink}
              to="/admin/orders"
              sx={cardLinkSx}
            >
              View all orders
            </Typography>
          </Stack>
          <RecentOrdersTable />
        </Paper>

        <Paper
          elevation={0}
          sx={{ ...cardSx, display: "flex", flexDirection: "column", gap: 0.5 }}
        >
          <Stack
            direction="row"
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
              mb: 1,
            }}
          >
            <Typography sx={cardTitleSx}>Low stock</Typography>
            <Typography
              component={RouterLink}
              to="/admin/products"
              sx={cardLinkSx}
            >
              Manage inventory
            </Typography>
          </Stack>
          <Stack divider={<Divider flexItem />} spacing={1.5}>
            {lowStockProducts.map((item) => (
              <LowStockItemsList key={item._id} item={item} />
            ))}
          </Stack>
        </Paper>
      </Box>
    </Box>
  );
};

export default AdminOverview;
