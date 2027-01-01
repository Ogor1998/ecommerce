import React, { useEffect, useState } from "react";
import { Typography, Stack, Box, Button, Paper } from "@mui/material";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import { deleteSavedProduct, getSavedProduct } from "../../api/products";
import { useNotification } from "../../context/NotificationContext";
import SavedItemCard from "./components/SavedItemCard";
import NoSavedItems from "./components/NoSavedItems";
import { useProfile } from "../../context/ProfileContext";
import { useCart } from "../../context/CartContext";

const SavedProducts = () => {
  const [savedItems, setSetSavedItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const { setMessage } = useNotification();
  const { setProfile } = useProfile();
  const { addToCart } = useCart();
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await getSavedProduct({});
        setSetSavedItems(res.data.savedProducts);
      } catch (err) {
        setMessage({
          text: err?.response?.data?.message,
          severity: "error",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    try {
      const res = await deleteSavedProduct(id);
      setSetSavedItems((prev) => prev.filter((item) => item._id !== id));
      setMessage({
        text: res?.data?.message,
        severity: "error",
      });
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message,
        severity: "error",
      });
    }
  };

  const handleAddtoCart = async () => {
    try {
      const res = await Promise.all(
        savedItems.map((item) => addToCart(item._id)),
      );
      console.log(res.data);
      setMessage({
        text: "All items were added to cart",
        severity: "success",
      });
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message,
        severity: "error",
      });
    }
  };
  return (
    <Box
      sx={{
        width: "1200px",
        gap: "28px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        backgroundColor: "#FAFAFA",
      }}
    >
      <Stack
        direction="row"
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Stack direction="row" sx={{ gap: 1 }}>
          <Typography
            variant="body1"
            sx={{ fontSize: "24px", fontWeight: "700" }}
          >
            Saved Items
          </Typography>
          <Typography
            sx={{
              backgroundColor: "#6B7280",
              borderRadius: "12px",
              fontSize: "12px",
              color: "#F3F4F6",
              padding: "4px 10px",
              alignSelf: "center",
            }}
          >
            {savedItems.length} Items
          </Typography>
        </Stack>
        <Stack
          direction="row"
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 1,
          }}
        >
          {/* <Typography variant="body1" color="initial">
            Saved Items
          </Typography> */}
          <Button
            startIcon={<ShoppingCartIcon />}
            variant="outlined"
            sx={{ fontSize: "13px" }}
            onClick={handleAddtoCart}
          >
            Add All Available to Cart
          </Button>
        </Stack>
      </Stack>

      {savedItems.length === 0 ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <NoSavedItems />
        </Box>
      ) : (
        <Paper
          sx={{
            // width: "1200px",
            flexWrap: "wrap",
            display: "flex",
            flexDirection: {
              xs: "column",
              md: "row",
            },
            gap: "10px",
            p: "10px",
            maxHeight: "936px",
            overflowX: "auto",
          }}
        >
          {savedItems.map((item) => (
            <SavedItemCard
              item={item}
              key={item._id}
              handleDelete={handleDelete}
            />
          ))}
        </Paper>
      )}
    </Box>
  );
};

export default SavedProducts;
