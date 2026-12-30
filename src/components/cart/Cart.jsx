import * as React from "react";
import Drawer from "@mui/material/Drawer";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import CloseIcon from "@mui/icons-material/Close";
import { Stack } from "@mui/material";
import { getCart } from "../../api/carts";
import CartItem from "./components/CartItem";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import { formatPrice } from "../../utils/formatPrice";
import { Link as RouterLink } from "react-router-dom";
import { useNotification } from "../../context/NotificationContext";
import LocationPinIcon from "@mui/icons-material/LocationPin";
import ChangeAddress from "./components/ChangeAddress";

import { useCart } from "../../context/CartContext";
import { placeOrder } from "../../api/payment";
import { useProfile } from "../../context/ProfileContext";
const Cart = ({ showCart, handleCartClose }) => {
  const { cart, setCart } = useCart();
  const { setMessage } = useNotification();
  const { profile } = useProfile();
  const [isChangingAddress, setIsChangingAddress] = React.useState(false);

  const handleToggle = () => {
    setIsChangingAddress((prev) => !prev);
  };

  const addresses = Array.isArray(profile?.shippingAddress)
    ? profile.shippingAddress
    : [];

  const defaultAddress =
    addresses.find((addr) => addr.main === true) || addresses[0];
  const activeId = defaultAddress?._id || "";

  const formatShippingAddress = () => {
    const addr = defaultAddress || {};
    // const customerName = profile.firstname || "";
    // const phone = profile.phone_number || "";
    const lines = [
      //   customerName,
      //   phone,
      addr.lineOne,
      addr.lineTwo,
      [addr.city, addr.state].filter(Boolean).join(", "),
    ].filter(Boolean);

    return lines.join("\n");
  };

  // Fetch each time the drawer opens, so items added since last time show up
  // React.useEffect(() => {
  //   if (!showCart) return;
  //   const fetchData = async () => {
  //     try {
  //       const res = await getCart();
  //       setCart(res.data?.items || []);
  //       console.log("this is cart items", res.data?.items);
  //     } catch (err) {
  //       console.log(err);
  //     }
  //   };
  //   fetchData();
  // }, [showCart, setCart]);

  const total = cart?.reduce((sum, item) => {
    const price = item.product?.price || 0;
    const quantity = item.quantity || 0;
    return sum + price * quantity;
  }, 0);
  // const items = cart?.flatMap(c => c.items) ?? []

  const startOrder = async () => {
    try {
      await placeOrder();
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message || "Could not start payment process",
        severity: "error",
      });
    }
  };

  return (
    <Drawer
      anchor="right"
      open={showCart}
      onClose={handleCartClose}
      slotProps={{
        paper: {
          sx: {
            width: { xs: "100%", sm: 470 },
            display: "flex",
            flexDirection: "column",
          },
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          p: 2,
        }}
      >
        <Typography variant="h6" fontWeight={700}>
          Your cart {cart?.length > 0 && `(${cart?.length})`}
        </Typography>
        <IconButton
          onClick={handleCartClose}
          aria-label="close cart"
          sx={{ backgroundColor: "#F3F4F6", borderRadius: "8px" }}
        >
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider />

      {/* Items: this area scrolls, the header and footer stay put */}
      <Box
        sx={{
          flexGrow: 1,
          overflowY: "auto",
          //   p: 2,
          maxHeight: "507px",
          gap: "10px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {cart?.length === 0 ? (
          <Typography
            color="text.secondary"
            sx={{ textAlign: "center", mt: 6 }}
          >
            Your cart is empty
          </Typography>
        ) : (
          <Stack divider={<Divider flexItem />} spacing={1.5}>
            {cart
              .filter((item) => item?.product)
              .map((item) => (
                <CartItem key={item.product._id} newItem={item} />
              ))}
          </Stack>
        )}
      </Box>

      {/* Footer */}
      {cart?.length > 0 && (
        <>
          <Divider />
          <Box
            sx={{ p: 2, display: "flex", flexDirection: "column", gap: "14px" }}
          >
            {/* <Typography fontWeight={500} sx={{ mb: 1, fontSize: "1.5rem" }}>
              Order Summary
            </Typography> */}
            {isChangingAddress ? (
              <ChangeAddress handleToggle={handleToggle} />
            ) : (
              <Stack
                direction="row"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  padding: "12px",
                  backgroundColor: "#F9FAFB",
                  gap: 1,
                }}
              >
                <LocationPinIcon
                  sx={{ color: "#6B7280", height: "14px", width: "14px" }}
                />

                {addresses.length !== 0 ? (
                  <Typography
                    variant="body1"
                    sx={{ marginRight: "auto", fontSize: "12px" }}
                  >
                    {formatShippingAddress()}
                  </Typography>
                ) : (
                  <Typography
                    variant="body1"
                    sx={{ marginRight: "auto", fontSize: "12px" }}
                  >
                    Add a shipping address
                  </Typography>
                )}

                <Button
                  variant="text"
                  sx={{ color: "#1D4ED8", fontSize: "12px" }}
                  onClick={handleToggle}
                >
                  Change
                </Button>
              </Stack>
            )}

            <Stack
              sx={{
                display: "flex",
                justifyContent: "space-between",
                flexDirection: "row",
              }}
            >
              <Typography
                fontWeight={700}
                sx={{ mb: 1, color: "#6B7280", fontSize: "13px" }}
              >
                Subtotal
              </Typography>
              <Typography
                fontWeight={700}
                sx={{
                  mb: 1,
                  color: "#111827",
                  fontWeight: "700",
                  fontSize: "13px",
                }}
              >
                {formatPrice(total)}
              </Typography>
            </Stack>
            <Stack
              sx={{
                display: "flex",
                justifyContent: "space-between",
                flexDirection: "row",
              }}
            >
              <Typography
                fontWeight={700}
                sx={{ mb: 1, color: "#6B7280", fontSize: "13px" }}
              >
                Shipping
              </Typography>
              <Typography
                fontWeight={700}
                sx={{
                  mb: 1,
                  color: "#111827",
                  fontWeight: "700",
                  fontSize: "13px",
                }}
              >
                {formatPrice(0)}
              </Typography>
            </Stack>

            <Divider />

            <Stack
              sx={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <Typography fontWeight={700} sx={{ mb: 1, color: "#6B7280" }}>
                Total
              </Typography>
              <Typography
                fontWeight={700}
                sx={{
                  mb: 1,
                  color: "#111827",
                  fontWeight: "700",
                  fontSize: "18px",
                }}
              >
                {formatPrice(total)}
              </Typography>
            </Stack>
            <Button
              onClick={() => startOrder()}
              variant="contained"
              fullWidth
              size="large"
            >
              Checkout
            </Button>
          </Box>
        </>
      )}
    </Drawer>
  );
};

export default Cart;
