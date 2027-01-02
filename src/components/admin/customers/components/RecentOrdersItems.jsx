import React from "react";
import { Box, IconButton, Stack, Typography } from "@mui/material";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";

import { Link as RouterLink } from "react-router-dom";
import { formatTime } from "../../../../utils/formatTime";
import { changeTolocalCurrency } from "../../../../utils/changeTolocalCurrency";
import PaymentStatusBadge from "../../orders/components/PaymentStatusBadge";
import CircleIcon from "@mui/icons-material/Circle";
const RecentOrdersItems = ({ item }) => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "row",
        justifyContent: "space-between",
        // padding: "10px",
      }}
    >
      <Stack>
        <Typography
          variant="body1"
          sx={{ color: "#111827", fontSize: "13px", fontWeight: "700" }}
        >
          #{item.paymentReference}
        </Typography>
        <Stack
          sx={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <Typography
            variant="body1"
            sx={{ color: "#6B7280", fontSize: "12px" }}
          >
            {formatTime(item.createdAt)}
          </Typography>
          <CircleIcon
            sx={{ color: "#6B7280", fontSize: "7px", fontWeight: 200 }}
          />

          <Typography
            variant="body1"
            sx={{ color: "#6B7280", fontSize: "12px" }}
          >
            {item.items.length} {item.items.length > 1 ? "items" : "item"}
          </Typography>
        </Stack>
      </Stack>

      <Stack
        sx={{
          display: "flex",
          flexDirection: "row",
          gap: "10px",
          alignItems: "center",
        }}
      >
        <Typography
          variant="body1"
          sx={{ fontSize: "13px", color: "#111827", fontWeight: "500" }}
        >
          {changeTolocalCurrency(item.totalAmount)}
        </Typography>

        <PaymentStatusBadge status={item.paymentStatus} />

        <IconButton component={RouterLink} to="/admin/orders">
          <ArrowForwardIosIcon
            sx={{ color: "#9CA3AF", width: "12px", height: "12px" }}
          />
        </IconButton>
      </Stack>
    </Box>
  );
};

export default RecentOrdersItems;
