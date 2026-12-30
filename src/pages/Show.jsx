import React, { useEffect, useState } from "react";
import { fetchProduct } from "../api/products";
import { useNotification } from "../context/NotificationContext";
import { useParams } from "react-router-dom";
import BreadcrumbsComponent from "../components/common/BreadcrumbsComponent";
import {
  Box,
  Grid,
  Fab,
  Typography,
  Paper,
  Divider,
  IconButton,
  Button,
  CircularProgress,
  Badge,
  Stack,
} from "@mui/material";
import RemoveIcon from "@mui/icons-material/Remove";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import { changeTolocalCurrency } from "../utils/changeTolocalCurrency";
import { updateQuantity, addCart } from "../api/carts";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import Cart from "../components/cart/Cart";
import { Carousel } from "react-responsive-carousel";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import { useCart } from "../context/CartContext";
import DetailsAccordion from "../components/reuseable/DetailsAccordion";
import CheckIcon from "@mui/icons-material/Check";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import { saveProduct } from "../api/products";
import { useProfile } from "../context/ProfileContext";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import HttpsIcon from "@mui/icons-material/Https";
import CircleIcon from "@mui/icons-material/Circle";
import ProductsCards from "./shop/components/ProductsCards";

const Show = () => {
  const [product, setProduct] = useState({});
  const [productsYouMayLike, setProductsYouMayLike] = useState([]);
  const { setMessage } = useNotification();
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const { profile, setProfile } = useProfile();
  const { slug } = useParams();
  const {
    cart,
    getProductQuantity,
    setCart,
    increment,
    decrement,
    handleCartClose,
    handleCartOpen,
    showCart,
  } = useCart();

  const isSaved = profile?.saved?.some(
    (item) => item.toString() === product?._id?.toString(),
  );

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetchProduct(slug);
        setProduct(res.data.product);
        setProductsYouMayLike(res.data.productsYouMayLike);
      } catch (err) {
        setMessage({
          text: "Could not load this product",
          severity: "error",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug]);

  // const [count, setCount] = useState(product.quantity)

  const count = getProductQuantity(product?._id);

  const handleSave = async (id) => {
    try {
      const res = await saveProduct(id);
      setProfile(res.data.user);
      setMessage({
        text: res?.data?.message,
        severity: "success",
      });
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message,
        severity: "error",
      });
    }
  };
  // ─

  const isInCart = cart?.some((item) => item?.product?._id === product?._id);

  const addToCart = async (id) => {
    setAdding(true);
    try {
      const res = await addCart(id);
      setCart(res.data.cart.items);
      handleCartOpen();
    } catch (err) {
      console.log(err?.response?.data.message);
    } finally {
      setAdding(false);
    }
  };

  return (
    <>
      <Box sx={{ flexGrow: 1, p: 3 }}>
        <Grid container spacing={3}>
          {/* Top Row: Full Width for Breadcrumbs */}
          <Grid size={12}>
            <BreadcrumbsComponent product={product} />
          </Grid>

          {/* Bottom Left Column */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Box
              sx={{
                p: 2,
                // Target the internal thumbnail container of react-responsive-carousel
                "& .carousel .thumbs-wrapper": {
                  display: "flex",
                  justifyContent: "center",
                },
                "& .carousel .thumbs": {
                  display: "flex",
                  justifyContent: "center",
                  padding: 0, // Removes default left padding on the <ul>
                },
              }}
            >
              {product?.images?.length > 0 && (
                <Carousel
                  showThumbs={true}
                  showStatus={false}
                  showIndicators={true}
                  infiniteLoop={true}
                  renderThumbs={() =>
                    product?.image?.map((src, index) => (
                      <img
                        key={index}
                        src={src}
                        alt={`thumb-${index}`}
                        style={{
                          height: "60px",
                          width: "100%",
                          objectFit: "cover",
                        }}
                      />
                    ))
                  }
                >
                  {product?.images?.map((src, index) => (
                    <div key={index}>
                      <img
                        src={src}
                        alt={`preview-${index}`}
                        style={{
                          width: "100%",
                          height: "500px",
                          objectFit: "cover",
                          borderRadius: "15px",
                        }}
                      />
                    </div>
                  ))}
                </Carousel>
              )}
            </Box>
          </Grid>

          {/* Bottom Right Column */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Box
              sx={{
                p: 2,
                gap: 1,
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Stack
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Typography variant="body2" sx={{ color: "#9CA3AF" }}>
                  {product.category}
                </Typography>
                {product.stock > 10 ? (
                  <Typography
                    variant="body2"
                    component="span"
                    sx={{
                      color: "#16A34A",
                      //   backgroundColor: "#FFFFFF",
                      borderRadius: "25px",
                      fontSize: "11px",
                      padding: "4px 10px",
                      marginLeft: "5px",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <CircleIcon
                      sx={{
                        fontSize: "11px",
                        marginRight: "10px",
                        animation: "pulseScale 5s ease-in-out infinite",
                        "@keyframes pulseScale": {
                          "0%, 100%": {
                            transform: "scale(1)",
                            opacity: 1,
                          },
                          "50%": {
                            transform: "scale(1.3)",
                            opacity: 0.5,
                          },
                        },
                      }}
                    />
                    In Stock
                  </Typography>
                ) : product.stock < 1 ? (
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
                ) : product.stock < 10 ? (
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
                    {`Low stock (${product.stock} left)`}
                  </Typography>
                ) : null}
              </Stack>
              <Typography
                variant="h6"
                sx={{ fontSize: "28px", fontWeight: "700" }}
              >
                {product.name}
              </Typography>
              <Typography
                component="p"
                sx={{ fontSize: "14px", color: "#6B7280" }}
              >
                {product.description ??
                  `Handcrafted from full-grain Italian
                calfskin with a lightweight Margom cup sole. Designed for
                all-day comfort and effortless versatility.`}
              </Typography>

              <Typography variant="body2">
                {changeTolocalCurrency(product?.price)}
              </Typography>
              <Divider sx={{ m: 2 }} />
              {/* <Typography
                variant="body2"
                sx={{
                  fontSize: "14px",
                  fontWeight: "400",
                  mb: 2,
                  color: "#6B7280",
                }}
              >
                {product.description}
              </Typography> */}

              <Box
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  //   m: 2,
                }}
              >
                <Box
                  sx={{
                    marginRight: "auto",
                    gap: "5px",
                    display: "flex",
                    fontSize: "1.5rem",
                    // border: "1px solid #000",
                    width: "100%",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      border: "1px solid #000",
                      borderRadius: "8px",
                      backgroundColor: "#FFFFFF",
                    }}
                  >
                    <IconButton
                      sx={{ borderRadius: "8px" }}
                      onClick={() => decrement(product._id)}
                    >
                      <RemoveIcon />
                    </IconButton>
                    <Typography
                      sx={{
                        // padding: "5px 20px",
                        borderRadius: "10px",
                      }}
                    >
                      {count}
                    </Typography>

                    <IconButton
                      sx={{ borderRadius: "8px" }}
                      onClick={() => increment(product._id)}
                    >
                      <AddIcon />
                    </IconButton>
                  </Box>

                  {isInCart ? (
                    <Button
                      size="small"
                      variant="contained"
                      fullWidth
                      color="success"
                      disabled={product.stock === 0}
                      startIcon={<CheckIcon />}
                    >
                      Added to cart
                    </Button>
                  ) : (
                    <Button
                      size="small"
                      variant="contained"
                      fullWidth
                      color={adding ? "success" : "primary"}
                      disabled={product.stock === 0 || adding}
                      startIcon={
                        adding ? <CircularProgress /> : <ShoppingBagIcon />
                      }
                      onClick={() => addToCart(product._id)} // wire up in Phase 3
                    >
                      {adding ? "Added to cart" : "Add to cart"}
                    </Button>
                  )}

                  <IconButton
                    aria-label={
                      isSaved
                        ? `Remove ${product.name}`
                        : `Save ${product.name}`
                    }
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSave(product._id);
                    }}
                    size="small"
                    sx={{
                      bgcolor: "rgba(255, 255, 255, 0.92)",
                      color: isSaved ? "#fca311" : "text.secondary",
                      boxShadow: 1,
                      transition: "all 0.2s ease-in-out",
                      "&:hover": {
                        bgcolor: "#FFFFFF",
                        color: isSaved ? "primary.dark" : "primary.main",
                        transform: "scale(1.08)",
                      },
                      border: "0.05px solid #000",
                      borderRadius: "8px",

                      alignSelf: "center",
                    }}
                  >
                    {isSaved ? (
                      <FavoriteIcon
                        fontSize="small"
                        sx={{ fontSize: "20px", p: 1 }}
                      />
                    ) : (
                      <FavoriteBorderIcon
                        fontSize="small"
                        sx={{ fontSize: "20px" }}
                      />
                    )}
                    {/* </Box> */}
                  </IconButton>
                </Box>
              </Box>

              {/* <Divider /> */}

              <Paper
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  mb: 1,
                  mt: 1,
                  padding: "16px 12px",
                }}
              >
                <Box sx={{ display: "flex", gap: 1 }}>
                  <Typography variant="body1" color="initial">
                    <LocalShippingIcon sx={{ fontSize: "16px" }} />
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{ fontSize: "13px", color: "#374151" }}
                  >
                    Delivery within Lagos in 1–2 business days
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", gap: 1 }}>
                  <Typography variant="body1" color="initial">
                    <HttpsIcon sx={{ fontSize: "16px" }} />
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{ fontSize: "13px", color: "#374151" }}
                  >
                    Secure checkout powered by Paystack
                  </Typography>
                </Box>
              </Paper>

              <DetailsAccordion product={product} />
            </Box>
          </Grid>
        </Grid>

        <Paper sx={{ p: 2 }}>
          <Typography
            variant="body1"
            sx={{ fontSize: "20px", fontWeight: "700", marginBottom: "20px" }}
          >
            You might like
          </Typography>
          <Grid
            container
            spacing={2}
            columns={{ xs: 4, sm: 8, md: 10 }}
            // sx={{ justifyContent: "center" }}
          >
            {productsYouMayLike.map((p) => {
              const isSaved = profile?.saved?.some(
                (item) => item.toString() === p._id.toString(),
              );
              return (
                <Grid size={{ xs: 2, sm: 2, md: 2 }} key={p.id}>
                  <ProductsCards
                    p={p}
                    loading={loading}
                    handleSave={handleSave}
                    isSaved={isSaved}
                  />
                </Grid>
              );
            })}
          </Grid>
        </Paper>
      </Box>
      <Box sx={{ "& > :not(style)": { m: 1 } }}>
        <Badge
          badgeContent={cart.length}
          color="secondary"
          max={99}
          sx={{
            position: "fixed",
            bottom: 24,
            right: 24,
            zIndex: 1000,
            "& .MuiBadge-badge": {
              fontWeight: 700,
              fontSize: 11,
            },
          }}
        >
          <Fab color="primary" aria-label="open cart" onClick={handleCartOpen}>
            <ShoppingBagIcon />
          </Fab>
        </Badge>
      </Box>
      <Cart showCart={showCart} handleCartClose={handleCartClose} />
    </>
  );
};

export default Show;
