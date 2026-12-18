import React from "react";
import { Button, Paper, Typography, Box } from "@mui/material";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import { Link as RouterLink } from "react-router-dom";

const NoSavedItems = () => {
  return (
    <Paper
      sx={{
        width: "420px",
        height: "273px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        padding: "48px 24px",
        gap: "12px",
        // alignSelf: "center",
      }}
    >
      <Box
        sx={{
          backgroundColor: "#F3F4F6",
          width: "48px",
          height: "48px",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          borderRadius: "12px",
        }}
      >
        <BookmarkBorderIcon />
      </Box>
      <Typography variant="body1" sx={{ fontSize: "16px", fontWeight: "700" }}>
        No saved items yet
      </Typography>
      <Typography variant="body1" sx={{ fontSize: "13px", color: "#6B7280" }}>
        Tap the heart icon on any product to save it here for later.
      </Typography>

      <Button
        variant="contained"
        size="large"
        component={RouterLink}
        to={`/products/shop`}
      >
        Explore Products
      </Button>
    </Paper>
  );
};

export default NoSavedItems;
