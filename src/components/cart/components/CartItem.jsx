import React, { useState } from "react";
import {
  Box,
  Button,
  Icon,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import DeleteIcon from "@mui/icons-material/Delete";
import "./CartItem.css";
import { updateQuantity } from "../../../api/carts";
import { useNotification } from "../../../context/NotificationContext";
import { changeTolocalCurrency } from "../../../utils/changeTolocalCurrency";
import { useCart } from "../../../context/CartContext";

const CartItem = ({ newItem = {} }) => {
  const { setMessage } = useNotification();
  const { deleteFromCart, setCart, increment, decrement, getProductQuantity } =
    useCart();

  const productId = newItem.product._id || newItem.product;

  const count = getProductQuantity(productId);

  const updatePrice = (price, count) => {
    let currentPrice = price;
    if (increment) {
      currentPrice = currentPrice * count;
    } else {
      currentPrice = currentPrice - price;
    }
    return currentPrice;
  };

  return (
    <Box
      sx={{
        height: "105px",
        // width: "420px",
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "14px",
        boxSizing: "border-box",
        padding: " 24px 16px",
      }}
    >
      <img
        src={newItem?.product?.images[0]}
        style={{
          height: "90px",
          width: "90px",
          borderRadius: "10px",
          objectFit: "cover",
        }}
      />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1,
          marginRight: "auto",
        }}
      >
        <Typography
          component="span"
          variant="h4"
          sx={{
            // width: "fit-content",
            fontSize: "13px",
            fontWeight: "600",
            // border: "1px solid #000",
            textWrap: "wrap",
          }}
        >
          {newItem.product.name}
        </Typography>
        <Typography
          variant="h5"
          sx={{ fontSize: "0.8rem", fontWeight: "300", color: "#6B7280" }}
        >
          {changeTolocalCurrency(newItem.product.price)} each
        </Typography>

        <Box
          sx={{
            marginRight: "auto",
            gap: "5px",
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            border: "0.2px solid #000",
            backgroundColor: "#FFFFFF",
            borderRadius: "8px",
            width: "84px",
            height: "30px",
          }}
        >
          <IconButton
            sx={{
              border: "none",
              p: 0.2,
              borderRadius: "8px",
              height: "28px",
              width: "28px",
            }}
            onClick={() => decrement(productId)}
          >
            <RemoveIcon />
          </IconButton>

          <span>{newItem.quantity}</span>
          <IconButton
            sx={{
              border: "none",
              p: 0.2,
              borderRadius: "8px",
              height: "28px",
              width: "28px",
            }}
            onClick={() => increment(productId)}
          >
            <AddIcon />
          </IconButton>
        </Box>
      </Box>

      <Stack
        sx={{
          height: "100%",
          //   width: "70px",
          display: "flex",
          flexDirection: "column",

          justifyContent: "space-between",
          //   border: "1px solid #000",
          p: 2,
          alignItems: "flex-end",
        }}
      >
        <IconButton
          onClick={() => deleteFromCart(newItem.product._id)}
          sx={{
            fontSize: "0.7rem",
            color: "#9CA3AF",
            height: "16px",
            width: "16px",
          }}
        >
          <DeleteIcon />
        </IconButton>
        <Typography variant="h5" sx={{ fontSize: "14px", fontWeight: "700" }}>
          {changeTolocalCurrency(updatePrice(newItem.product.price, count))}
        </Typography>
      </Stack>
    </Box>
  );
};

export default CartItem;
