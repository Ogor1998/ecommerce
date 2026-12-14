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

  useEffect(() => {
    if (currentUser?.role !== "admin") return;
    const fetchData = async () => {
      setLoading(true);
      try {
        // const res = await
        const [allOrders, overview] = await Promise.all([
          adminOrders({
            params: {
              q: q || undefined,
              status: status !== "all" ? status : undefined,
              sort,
              page,
              limit: PAGE_SIZE,
            },
          }),

          fetchOverviewStats({
            params: {
              startDate: dateRange.startDate,
              endDate: dateRange.endDate,
            },
          }),
        ]);
        console.log(overview.data);
        setOrders(allOrders.data.orders);
        setOrderNumbers(overview.data.numbers);
        setTotalPages(allOrders.data.totalPages);
        setData(overview.data.revenueSeries);
        setLowStockProducts(overview.data.lowStockItems);
        setRecentOrders(overview.data.recentOrders);
      } catch (err) {
        setMessage({
          text: "Failed to load admin orders",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [q, status, sort, page, PAGE_SIZE, currentUser, dateRange]);

  return (
    <AdminContext.Provider
      value={{
        orders,
        setOrders,
        loading,
        setLoading,
        searchInput,
        setSearchInput,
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
