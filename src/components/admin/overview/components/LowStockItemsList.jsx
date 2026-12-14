import { Avatar, Typography, Stack, Divider, Box } from "@mui/material";
import React from "react";

const LowStockItemsList = ({ item }) => {
  return (
    <Stack direction="row" sx={{ display: "flex", gap: "20px" }}>
      <Avatar src={item.images[0]} variant="rounded" />

      <Box
        sx={{ display: "flex", flexDirection: "column", marginRight: "auto" }}
      >
        <Typography
          variant="body1"
          sx={{ fontSize: "13px", fontWeight: "600" }}
        >
          {item?.name}
        </Typography>
        <Typography variant="body1" sx={{ fontSize: "12px", color: "#6B7280" }}>
          {item.category}
        </Typography>
      </Box>

      <Typography
        variant="body1"
        sx={{
          fontSize: "12px",
          textWrap: "nowrap",
          textAlign: "right",
          color: item.stock === 0 ? "error.main" : "inherit",
        }}
      >
        {/* {item.stock} left */}
        {item.stock < 10 && (
          <span
            style={{
              color: "#B45309",
              backgroundColor: "#FEF3C7",
              borderRadius: "25px",
              fontSize: "11px",
              padding: "4px 10px",
              marginLeft: "5px",
            }}
          >
            {item.stock} {item.stock < 10 ? "left" : ""}
          </span>
        )}
      </Typography>
    </Stack>
  );
};

export default LowStockItemsList;
