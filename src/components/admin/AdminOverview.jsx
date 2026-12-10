import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Button,
  Divider,
  Tooltip,
  Stack,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import AddIcon from "@mui/icons-material/Add";
import ProductsTable from "./ProductsTable";
import StockStatusSelect from "./StockStatusSelect";
import { Link as RouterLink } from "react-router-dom";
import { useOrder } from "../../context/OrderContext";
import { changeTolocalCurrency } from "../../utils/changeTolocalCurrency";
import { TbCurrencyNaira } from "react-icons/tb";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import SellIcon from "@mui/icons-material/Sell";
import PeopleIcon from "@mui/icons-material/People";
import IosShareIcon from "@mui/icons-material/IosShare";
import DateRangeDropdown from "./components/DateRangeDropDown";
import { fetchOverviewStats } from "../../api/admin";

const AdminOverview = () => {
  const [status, setStatus] = useState("all");
  const { order, orderNumbers, dateRange, setDateRange } = useOrder();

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
      <Grid container spacing={2}>
        {topItems.map((item, index) => {
          const IconComponent = item.icon;
          return (
            <Grid
              key={item.id ?? item.title ?? index}
              size={{ xs: 12, sm: 6, md: 3 }}
            >
              <Paper
                elevation={0}
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "16px",
                  padding: "20px",
                  borderRadius: "12px",
                  border: "1px solid #E5E7EB",
                  backgroundColor: "#FFFFFF",
                  height: "100%",
                  boxSizing: "border-box",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Typography
                    sx={{
                      fontWeight: 400,
                      fontSize: { xs: "0.75rem", md: "0.9rem" },
                      color: "#6B7280",
                    }}
                  >
                    {item.title}
                  </Typography>
                  {IconComponent && <IconComponent style={item.style} />}
                </Box>

                <Typography
                  sx={{
                    fontWeight: 700,
                    fontSize: { xs: "1.25rem", md: "1.75rem" },
                    color: item.color || "#111827",
                  }}
                >
                  {item.value}
                </Typography>
              </Paper>
            </Grid>
          );
        })}
      </Grid>

      {/* Bottom Box: Product Catalog Card */}
      <Paper
        elevation={0}
        sx={{
          flexGrow: 1,
          borderRadius: "12px",
          border: "1px solid #E5E7EB",
          backgroundColor: "#FFFFFF",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            padding: "20px 16px",
          }}
        >
          <Typography sx={{ fontWeight: 700, color: "#111827" }}>
            Product Catalog
          </Typography>
          <Box sx={{ display: "flex", flexDirection: "row", gap: 1 }}>
            <StockStatusSelect status={status} setStatus={setStatus} />
            <Tooltip title="Add Product" placement="top">
              <Button
                variant="contained"
                component={RouterLink}
                to="/admin/products/new"
                startIcon={<AddIcon />}
                sx={{ flexShrink: 0 }}
              >
                Add
              </Button>
            </Tooltip>
          </Box>
        </Box>

        <Divider />
        <ProductsTable status={status} />
      </Paper>
    </Box>
  );
};

export default AdminOverview;
