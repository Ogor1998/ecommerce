import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Stack,
  Button,
  Paper,
  Tabs,
  Tab,
  Pagination,
  TextField,
  InputAdornment,
  FormControl,
  Select,
  MenuItem,
  InputLabel,
} from "@mui/material";
import IosShareIcon from "@mui/icons-material/IosShare";
import { TbCurrencyNaira } from "react-icons/tb";
import PersonAddAltIcon from "@mui/icons-material/PersonAddAlt";
import { changeTolocalCurrency } from "../../../utils/changeTolocalCurrency";
import BreakDownCards from "../overview/components/BreakDownCards";
import RepeatIcon from "@mui/icons-material/Repeat";
import PeopleIcon from "@mui/icons-material/People";
import { useSearchParams } from "react-router-dom";
import { sortOptions, statusTabs } from "../../../utils/sortItems";
import SearchIcon from "@mui/icons-material/Search";
import CustomersTable from "./components/CustomersTable";
import { adminCustomers } from "../../../api/admin";
import { useNotification } from "../../../context/NotificationContext";
import CustomersDrawer from "./components/CustomersDrawer";

const PAGE_SIZE = 6;

const AdminCustomers = () => {
  const [metrics, setMetrics] = useState({});
  const topItems = [
    {
      title: "Total Customers",
      value: metrics.customerCount,
      icon: PeopleIcon,
      style: {
        color: "#16A34A",
        backgroundColor: "#DCFCE7",
        fontSize: 22,
        borderRadius: "8px",
        padding: "8px",
      },
    },
    {
      title: "Repeat Buyers",
      value: 0,
      icon: RepeatIcon,
      style: {
        color: "#1D4ED8",
        backgroundColor: "#DBEAFE",
        fontSize: 22,
        borderRadius: "8px",
        padding: "8px",
      },
    },
    {
      title: "Average Lifetime Value",
      value: changeTolocalCurrency(0),
      icon: TbCurrencyNaira,
      style: {
        color: "#B45309",
        backgroundColor: "#FEF3C7",
        fontSize: 22,
        borderRadius: "8px",
        padding: "8px",
      },
    },
    {
      title: "New Sign ups (last 30 days)",
      value: metrics.recentSignUpsCount,
      icon: PersonAddAltIcon,
      style: {
        color: "#374151",
        backgroundColor: "#F3F4F6",
        fontSize: 22,
        borderRadius: "8px",
        padding: "8px",
      },
    },
  ];

  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get("status") || "all";
  const sort = searchParams.get("sort") || "-createdAt";
  const page = Number(searchParams.get("page")) || 1;
  const q = searchParams.get("q") || "";
  const [searchInput, setSearchInput] = useState(q);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selectCustomer, setSelectCustomer] = useState({});
  const [customers, setCustomers] = useState([]);
  const { setMessage } = useNotification();

  const [open, setOpen] = useState(false);
  const toggleDrawer = (customer, newOpen) => () => {
    setOpen(newOpen);
    setSelectCustomer(customer);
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
        const res = await adminCustomers({
          params: {
            q: q || undefined,
            sort,
            page,
            status: status !== "all" ? status : undefined,
            limit: PAGE_SIZE,
          },
        });
        console.log("this is users", res.data.users);
        setCustomers(res.data.users);
        setMetrics(res.data.metrics);
        setTotalPages(res.data.totalPages ?? 1);
      } catch (err) {
        setMessage({
          text: err?.repsonse?.data?.message,
          severity: "error",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [q, page, sort, status, PAGE_SIZE]);

  console.log("this is q", q);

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
            Customers Overview
          </Typography>
          <Typography variant="body2" sx={{ color: "#6B7280" }}>
            Here’s what’s happening in your store.
          </Typography>
        </Box>

        <Button variant="outlined" startIcon={<IosShareIcon />}>
          Export customers
        </Button>
      </Stack>
      <BreakDownCards topItems={topItems} />

      <Paper
        elevation={0}
        sx={{
          width: "1136px",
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

        <Stack
          sx={{
            m: 2,
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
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
        </Stack>

        <CustomersTable
          status={status}
          toggleDrawer={toggleDrawer}
          loading={loading}
          customers={customers}
          updateParams={updateParams}
          totalPages={totalPages}
          metrics={metrics}
        />

        <CustomersDrawer
          selectCustomer={selectCustomer}
          setSelectCustomer={setSelectCustomer}
          toggleDrawer={toggleDrawer}
          open={open}
        />
      </Paper>
    </Box>
  );
};

export default AdminCustomers;
