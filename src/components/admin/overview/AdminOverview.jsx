import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Button,
  Divider,
  Tooltip,
  Stack,
  Avatar,
  IconButton,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import AddIcon from "@mui/icons-material/Add";
import ProductsTable from "../products/components/ProductsTable";
import StockStatusSelect from "../products/components/StockStatusSelect";
import { Link as RouterLink } from "react-router-dom";
import { useAdmin } from "../../../context/AdminContext";
import { changeTolocalCurrency } from "../../../utils/changeTolocalCurrency";
import { TbCurrencyNaira } from "react-icons/tb";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import SellIcon from "@mui/icons-material/Sell";
import PeopleIcon from "@mui/icons-material/People";
import IosShareIcon from "@mui/icons-material/IosShare";
import DateRangeDropdown from "../shared/DateRangeDropDown";
import { fetchOverviewStats } from "../../../api/admin";
import BreakDownCards from "../../reuseable/BreakDownCards";
import RevenueBarChartCard from "./components/RevenueBarChartCard";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import PaymentIcon from "@mui/icons-material/Payment";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import DoDisturbIcon from "@mui/icons-material/DoDisturb";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import NeedsAttentionCard from "./components/NeedsAttentionCard";

const AdminOverview = () => {
  const [status, setStatus] = useState("all");
  const { order, orderNumbers, dateRange, setDateRange } = useAdmin();
  const [chartRange, setChartRange] = useState("30d");

  const topItems = [
    {
      title: "Total Revenue",
      value: changeTolocalCurrency(orderNumbers?.orderTotal),
      icon: TbCurrencyNaira,
      style: {
        color: "#16A34A",
        backgroundColor: "#DCFCE7",
        fontSize: 22,
        borderRadius: "8px",
        padding: "8px",
      },
    },
    {
      title: "Orders",
      value: orderNumbers?.ordersToFulfill,
      icon: ShoppingCartIcon,
      style: {
        color: "#1D4ED8",
        backgroundColor: "#DBEAFE",
        fontSize: 22,
        borderRadius: "8px",
        padding: "8px",
      },
    },
    {
      title: "Customers", // Verify if this should use a customer count instead of lowStock
      value: orderNumbers?.totalCustomers,
      icon: PeopleIcon,
      style: {
        color: "#B45309",
        backgroundColor: "#FEF3C7",
        fontSize: 22,
        borderRadius: "8px",
        padding: "8px",
      },
    },
    {
      title: "Avg. Order Value",
      value: changeTolocalCurrency(1234),
      icon: SellIcon,
      style: {
        color: "#374151",
        backgroundColor: "#F3F4F6",
        fontSize: 22,
        borderRadius: "8px",
        padding: "8px",
      },
    },
  ];

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        p: { xs: 2, md: 3 },
        gap: 3,
        maxWidth: "1200px",
        width: "100%",
        mx: "auto",
        boxSizing: "border-box",
      }}
    >
      {/* Page Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        sx={{
          alignItems: { xs: "flex-start", sm: "center" },
          gap: 2,
        }}
      >
        <Box
          sx={{ display: "flex", marginRight: "auto", flexDirection: "column" }}
        >
          <Typography variant="h5" sx={{ fontWeight: 700, color: "#111827" }}>
            Admin Overview
          </Typography>
          <Typography variant="body2" sx={{ color: "#6B7280" }}>
            Here’s what’s happening in your store.
          </Typography>
        </Box>
        <DateRangeDropdown
          value={dateRange.preset}
          onChange={(nextRange) => setDateRange(nextRange)}
        />
        <Button variant="outlined" startIcon={<IosShareIcon />}>
          Export report
        </Button>
      </Stack>

      {/* Top Box: 4 Stat Cards */}
      <BreakDownCards topItems={topItems} />

      {/* Bottom Box: Product Catalog Card */}
      <Paper
        elevation={0}
        sx={{
          flexGrow: 1,
          borderRadius: "12px",
          border: "1px solid #E5E7EB",
          backgroundColor: "#FFFFFF",
          overflow: "hidden",
          gap: "24px",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            padding: "20px 16px",
          }}
        >
          <RevenueBarChartCard
            range={chartRange}
            onRangeChange={(nextRange) => setChartRange(nextRange)}
          />

          <Paper
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 1,
              width: "360px",
              height: "319px",
              boxSizing: "border-box",
              padding: "20px",
            }}
          >
            <Typography sx={{ fontWeight: 700, color: "#111827" }}>
              Needs Attention
            </Typography>

            <NeedsAttentionCard
              icon={<ShoppingBagIcon />}
              value={orderNumbers.ordersToFulfill}
              title="Orders to fulfill"
              subtitle=" Paid, awaiting shipment"
              backgroundColor="#FEF3C7"
              color="#B45309"
              link={`/admin/orders?status=paid`}
            />
            <Divider />

            <NeedsAttentionCard
              icon={<PaymentIcon />}
              value={orderNumbers.ordersToFulfill}
              title="Failed payments"
              subtitle="Stuck Paystack checkouts"
              backgroundColor="#FEE2E2"
              color="#DC2626"
              link={`/admin/orders?status=failed`}
            />
            <Divider />

            <NeedsAttentionCard
              icon={<WarningAmberIcon />}
              value={orderNumbers.lowStock}
              title="Low Stock"
              subtitle="5 units or fewer"
              backgroundColor="#FEF3C7"
              color="#B45309"
              link={`/admin/products?status=low_stock`}
            />
            <Divider />

            <NeedsAttentionCard
              icon={<DoDisturbIcon />}
              value={orderNumbers.suspendedUsers}
              title="Suspended Accounts"
              subtitle="Restricted customers"
              backgroundColor="#F3F4F6"
              color="#374151"
              link={``}
            />
          </Paper>
        </Box>

        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            padding: "20px 16px",
            padding: "20px",
          }}
        >
          <Paper
            sx={{
              display: "flex",
              flexDirection: "row",
              justifyItems: "flex-start",
              gap: 1,
              width: "760px",
              height: "410px",
              boxSizing: "border-box",
              padding: "20px",
            }}
          >
            <Typography sx={{ fontWeight: 700, color: "#111827" }}>
              Recent Orders
            </Typography>
          </Paper>

          <Paper
            sx={{
              display: "flex",
              flexDirection: "row",
              gap: 1,
              width: "360px",
              height: "335px",
              boxSizing: "border-box",
              alignSelf: "flex-start",
              padding: "20px",
            }}
          >
            <Typography sx={{ fontWeight: 700, color: "#111827" }}>
              Low Stock
            </Typography>
          </Paper>
        </Box>

        <Divider />
      </Paper>
    </Box>
  );
};

export default AdminOverview;
