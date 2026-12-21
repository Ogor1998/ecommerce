import api from "./axios";

export const userCheckAuth = () => {
  return api.get("/check-auth");
};

export const login = (form) => {
  return api.post("/login", form);
};
export const register = (form) => {
  console.log("this is form", [...form.entries()]);
  return api.post("/register", form);
};
export const changePassword = (form) => {
  return api.post("/change-password", form);
};
export const deleteAccount = (form) => {
  // console.log("this is api form", form);
  return api.post("/delete-account", form);
};
export const userLogout = () => {
  return api.post("/logout");
};
