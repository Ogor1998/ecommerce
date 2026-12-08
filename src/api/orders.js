import api from "./axios";

// Frontend API call (e.g. src/api/orders.js):
export const verifyOrder = (reference) =>
  api.get(`/orders/success/${reference}`);
export const userOrders = (specs = {}) => {
  const params = specs.params ?? specs;
  return api.get(`/orders/all-orders`, { params });
};
export const adminOrders = (specs = {}) => {
  const params = specs.params ?? specs;
  return api.get(`/orders/admin/all-orders`, { params });
};
