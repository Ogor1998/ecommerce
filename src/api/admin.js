import api from "./axios";

export const fetchOverviewStats = (params) => {
  return api.get(`/admin/overview`, params);
};

export const adminOrders = (specs = {}) => {
  const params = specs.params ?? specs;
  return api.get(`/admin/all-orders`, { params });
};
export const adminCustomers = (specs = {}) => {
  const params = specs.params ?? specs;
  return api.get(`/admin/customers`, { params });
};
export const adminCustomersRecentOrders = (id) => {
  return api.get(`/admin/customers/${id}`);
};
export const adminUpdateOrderStatus = (orderId, status) => {
  return api.post(`/admin/${orderId}/status`, { status });
};
export const adminUpdateBulkOrderStatus = (selectedIds) => {
  return api.post(`/admin/bulk/status`, { selectedIds });
};
export const adminUpdateBulkAllOrderStatus = (selectedIds, status) => {
  return api.post(`/admin/bulk/all-status`, { selectedIds, status });
};
