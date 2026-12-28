import { createContext, useContext, useState, useEffect } from "react";
import React from "react";

import { adminOrders } from "../api/admin";
import { useNotification } from "./NotificationContext";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { fetchOverviewStats } from "../api/admin";
import { getDateRangeBounds } from "../components/admin/shared/DateRangeDropDown";

const AdminContext = createContext();

export function AdminProvider({ children }) {
  const { setMessage } = useNotification();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get("status") || "all";
  const sort = searchParams.get("sort") || "-createdAt";
  const page = Number(searchParams.get("page")) || 1;
  const q = searchParams.get("q") || "";
  const [searchInput, setSearchInput] = useState(q);
  const [totalPages, setTotalPages] = useState(1);
  const { currentUser } = useAuth();

  const [data, setData] = useState([]);
  const [dateRange, setDateRange] = useState(() => getDateRangeBounds("30d"));
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);

  const [orderNumbers, setOrderNumbers] = useState({});

  const PAGE_SIZE = 10;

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

  // 1. Fetch paginated/filtered orders
  useEffect(() => {
    if (currentUser?.role !== "admin") return;

    let ignore = false;

    const loadOrders = async () => {
      setLoading(true);
      try {
        const res = await adminOrders({
          params: {
            q: q || undefined,
            status: status !== "all" ? status : undefined,
            sort,
            page,
            limit: PAGE_SIZE,
          },
        });

        if (!ignore) {
          setOrders(res.data.orders);
          setTotalPages(res.data.totalPages);
        }
      } catch (err) {
        if (!ignore) {
          setMessage({ text: "Failed to load admin orders" });
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadOrders();

    return () => {
      ignore = true;
    };
  }, [q, status, sort, page, PAGE_SIZE, currentUser?.role]);

  // 2. Fetch dashboard overview stats (only when dateRange changes)
  useEffect(() => {
    if (currentUser?.role !== "admin") return;

    let ignore = false;

    const loadOverview = async () => {
      try {
        const res = await fetchOverviewStats({
          params: {
            startDate: dateRange.startDate,
            endDate: dateRange.endDate,
          },
        });

        if (!ignore) {
          setOrderNumbers(res.data.numbers);
          setData(res.data.revenueSeries);
          setLowStockProducts(res.data.lowStockItems);
          setRecentOrders(res.data.recentOrders);
        }
      } catch (err) {
        if (!ignore) {
          setMessage({ text: "Failed to load overview stats" });
        }
      }
    };

    loadOverview();

    return () => {
      ignore = true;
    };
  }, [dateRange.startDate, dateRange.endDate, currentUser?.role]);

  return (
    <AdminContext.Provider
      value={{
        orders,
        setOrders,
        loading,
        setLoading,
        searchInput,
        setSearchInput,
        page,
        totalPages,
        orderNumbers,
        dateRange,
        setDateRange,
        data,
        status,
        q,
        updateParams,
        lowStockProducts,
        recentOrders,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  return useContext(AdminContext);
}
