import { useEffect, useState } from "react";
import "./App.css";
import { Link, Routes, Route } from "react-router-dom";
import Login from "./users/Login";
import Register from "./users/Register";
import Home from "./pages/Home";
import Shop from "./pages/shop/Shop";
import { Navigate } from "react-router-dom";
import AlertBox from "./components/common/AlertBox";
import Show from "./pages/Show";
import NavBar from "./components/navigation/NavBar";
import Profile from "./pages/Profile/Profile";
import ProfileDrawer from "./pages/Profile/components/ProfileDrawer";
import AdminDrawer from "./components/admin/layout/AdminDrawer";
import SavedAddresses from "./components/address/SavedAddresses";
import AdminOverview from "./components/admin/overview/AdminOverview";
import AdminProducts from "./components/admin/products/AdminProducts";
import ProductForm from "./components/admin/products/components/ProductForm";
import PaymentSuccess from "./components/checkout/PaymentSuccess";
import OrderHistory from "./components/order/OrderHistory";
import SecuritySettings from "./components/security/SecuritySettings";
import AdminOrders from "./components/admin/orders/AdminOrders";
import AdminCustomers from "./components/admin/customers/AdminCustomers";
import SavedProducts from "./components/saved/SavedProducts";
import NotFound from "./components/error/NotFound";
import UnAuthorized from "./components/error/UnAuthorized";
import AdminGuard from "./components/admin/security/AdminGuard";

function App() {
  return (
    <>
      <AlertBox />
      <NavBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/products/:slug" element={<Show />} />
        <Route path="/orders/success" element={<PaymentSuccess />} />
        <Route path="/profile" element={<ProfileDrawer />}>
          <Route index element={<Profile />} />
          <Route path="orders" element={<OrderHistory />} />
          <Route path="addresses" element={<SavedAddresses />} />
          <Route path="saved" element={<SavedProducts />} />
          <Route path="security" element={<SecuritySettings />} />
        </Route>

        <Route element={<AdminGuard />}>
          <Route path="/admin" element={<AdminDrawer />}>
            <Route index element={<AdminOverview />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/new" element={<ProductForm />} />
            <Route path="products/:slug/edit" element={<ProductForm />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="customers" element={<AdminCustomers />} />
          </Route>
        </Route>

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="*"
          element={
            <NotFound
              state={{ statusCode: 404, message: "Page not found" }}
              replace
            />
          }
        />
        <Route
          path="/unauthorized"
          element={
            <UnAuthorized
              state={{ statusCode: 401, message: "You are unauthorized" }}
              replace
            />
          }
        />
      </Routes>
    </>
  );
}

export default App;
