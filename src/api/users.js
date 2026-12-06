import api from "./axios";

export const login = (form) => {
  return api.post("/login", form);
};
export const register = (form) => {
  return api.post("/register", form);
};
export const changePassword = (form) => {
  return api.post("/change-password", form);
};
