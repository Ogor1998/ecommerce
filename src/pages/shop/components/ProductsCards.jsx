import React from "react";
import {
  Stack,
  Card,
  Typography,
  IconButton,
  CardActionArea,
  CardActions,
  CardContent,
  CardMedia,
  Button,
} from "@mui/material";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import { changeTolocalCurrency } from "../../../utils/changeTolocalCurrency";
import { Link as RouterLink } from "react-router-dom";
import { ProductCardSkeleton } from "./ProductsCardSkeleton";
import { useCart } from "../../../context/CartContext";

const ProductsCards = ({ p, isSaved, loading, handleSave }) => {
  const { addToCart } = useCart();
  if (loading) {
    return <ProductCardSkeleton />;
  }
  return (
    <Card
      sx={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        position: "relative",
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
        {p.stock < 1 ? (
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
        ) : p.stock < 10 ? (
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
            {`Low stock (${p.stock} left)`}
          </Typography>
        ) : null}
        <IconButton
          aria-label={isSaved ? `Remove ${p.name}` : `Save ${p.name}`}
          onClick={(e) => {
            e.stopPropagation();
            handleSave(p._id);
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
          }}
        >
          {isSaved ? (
            <FavoriteIcon fontSize="small" />
          ) : (
            <FavoriteBorderIcon fontSize="small" />
          )}
        </IconButton>
      </Stack>

      <CardActionArea
        component={RouterLink}
        to={`/products/${p.slug}`}
        sx={{ flexGrow: 1 }}
      >
        <CardMedia
          component="img"
          height="180"
          image={p.images?.[0] || "https://placehold.co/400x300?text=No+image"}
          alt={p.name}
        />
        <CardContent
          sx={{
            display: "flex",
            gap: "6px",
            flexDirection: "column",
          }}
        >
          <Typography
            variant="body1"
            sx={{ color: "#9CA3AF", fontSize: "11px" }}
          >
            {p.category}
          </Typography>
          <Typography
            sx={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              fontSize: "14px",
              fontWeight: "400",
              textTransform: "capitalize",
            }}
          >
            {p.name}
          </Typography>
          <Typography
            color="primary"
            sx={{
              fontSize: "15px",
              fontWeight: "700",
            }}
          >
            {changeTolocalCurrency(p.price)}
          </Typography>
          {p.stock === 0 && (
            <Typography variant="caption" color="error">
              Out of stock
            </Typography>
          )}
        </CardContent>
      </CardActionArea>
      <CardActions>
        <Button
          size="small"
          variant="contained"
          fullWidth
          disabled={p.stock === 0}
          sx={{ backgroundColor: "#111827" }}
          onClick={() => addToCart(p._id)} // wire up in Phase 3
        >
          Add to cart
        </Button>
      </CardActions>
    </Card>
  );
};

export default ProductsCards;
