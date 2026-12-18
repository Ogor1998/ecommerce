import React, { useState } from "react";
import { Typography, Box, Stack, IconButton, Icon } from "@mui/material";
import { changeTolocalCurrency } from "../../../utils/changeTolocalCurrency";
import { Button } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useCart } from "../../../context/CartContext";

const SavedItemCard = ({ item, handleDelete }) => {
  const { addToCart } = useCart();

  return (
    <Box
      sx={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        width: "285px",
        height: "458px",
        borderRadius: "12px",
        overflow: "hidden",
        bgcolor: "background.paper",
        // border: "0.1px solid #000",
        boxShadow: " rgba(99, 99, 99, 0.2) 0px 2px 8px 0px",
      }}
    >
      <Stack
        direction="row"
        sx={{
          position: "absolute",
          top: 8,
          left: 8,
          right: 8,
          zIndex: 1,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {item.stock < 1 ? (
          <Typography
            variant="body2"
            component="span"
            sx={{
              color: "#4B5563",
              backgroundColor: "#E5E7EB",
              borderRadius: "25px",
              fontSize: "11px",
              padding: "4px 10px",
              marginLeft: "5px",
            }}
          >
            Out of Stock
          </Typography>
        ) : item.stock < 10 ? (
          <Typography
            variant="body2"
            component="span"
            sx={{
              color: "#B45309",
              backgroundColor: "#FEF3C7",
              borderRadius: "25px",
              fontSize: "11px",
              padding: "4px 10px",
              marginLeft: "5px",
            }}
          >
            {`Low stock (${item.stock} left)`}
          </Typography>
        ) : null}

        <IconButton
          aria-label={`Remove ${item.name}`}
          onClick={() => handleDelete(item._id)}
          size="small"
          sx={{
            bgcolor: "rgba(255, 255, 255, 0.9)",

            border: "0.3px solid #000",
            "&:hover": {
              bgcolor: "#FFFFFF",
              color: "error.main",
            },
          }}
        >
          <CloseIcon sx={{ fontSize: "12px", color: "#111827" }} />
        </IconButton>
      </Stack>

      <Box
        component="img"
        src={item.images?.[0]}
        alt={item.name}
        sx={{
          width: "100%",
          height: "285px",
          objectFit: "cover",
          display: "block",
          flexShrink: 0,
        }}
      />

      <Stack spacing={0.5} sx={{ p: 1.5, flexGrow: 1 }}>
        <Typography variant="body1" sx={{ color: "#9CA3AF", fontSize: "11px" }}>
          {item.category}
        </Typography>
        <Typography
          variant="body1"
          sx={{
            fontWeight: 500,
            fontSize: "14px",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            height: "40px",
          }}
        >
          {item.name}
        </Typography>
        <Typography
          variant="body1"
          color="text.primary"
          sx={{ fontWeight: 600 }}
        >
          {changeTolocalCurrency(item.price)}
        </Typography>

        {item.stock < 1 ? (
          <Button variant="contained" disabled fullWidth sx={{ mt: "auto" }}>
            Out of Stock
          </Button>
        ) : (
          <Button
            variant="contained"
            onClick={() => addToCart(item._id)}
            fullWidth
            sx={{ mt: "auto" }}
          >
            Move to cart
          </Button>
        )}
      </Stack>
    </Box>
  );
};

export default SavedItemCard;
