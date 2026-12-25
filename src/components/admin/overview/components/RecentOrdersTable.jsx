import React, { useState } from "react";
import {
  TableContainer,
  Table,
  TableHead,
  TableCell,
  TableBody,
  TableRow,
  Typography,
  Stack,
  Box,
  Chip,
  IconButton,
} from "@mui/material";
import PaymentStatusBadge from "../../orders/components/PaymentStatusBadge";
import { changeTolocalCurrency } from "../../../../utils/changeTolocalCurrency";
import { formatTime } from "../../../../utils/formatTime";
import { useNotification } from "../../../../context/NotificationContext";
import FulfillmentStatusBadge from "../../orders/components/FulfillmentStatusBadge";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import { useAdmin } from "../../../../context/AdminContext";
import { Link as RouterLink } from "react-router-dom";

const RecentOrdersTable = () => {
  const { setMessage } = useNotification();
  const { recentOrders } = useAdmin();
  return (
    <TableContainer>
      <Table sx={{ minWidth: 700 }} aria-label="admin orders table">
        <TableHead sx={{ bgcolor: "#F9FAFB" }}>
          <TableRow>
            <TableCell
              sx={{
                fontWeight: 600,
                fontSize: "0.75rem",
                color: "text.secondary",
              }}
            >
              ORDER
            </TableCell>
            <TableCell
              sx={{
                fontWeight: 600,
                fontSize: "0.75rem",
                color: "text.secondary",
              }}
            >
              CUSTOMER
            </TableCell>

            <TableCell
              sx={{
                fontWeight: 600,
                fontSize: "0.75rem",
                color: "text.secondary",
              }}
            >
              TOTAL
            </TableCell>
            <TableCell
              sx={{
                fontWeight: 600,
                fontSize: "0.75rem",
                color: "text.secondary",
              }}
            >
              PAYMENT
            </TableCell>
            <TableCell
              sx={{
                fontWeight: 600,
                fontSize: "0.75rem",
                color: "text.secondary",
              }}
              align="right"
            >
              STATUS
            </TableCell>
            <TableCell
              sx={{
                fontWeight: 600,
                fontSize: "0.75rem",
                color: "text.secondary",
              }}
              align="right"
            ></TableCell>
            <TableCell
              sx={{
                fontWeight: 600,
                fontSize: "0.75rem",
                color: "text.secondary",
              }}
              align="right"
            ></TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {recentOrders.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                  No Recent orders
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 2 }}
                >
                  Looking a bit empty
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            recentOrders.map((order) => {
              return (
                <TableRow
                  key={order._id}
                  hover
                  role="checkbox"
                  sx={{
                    "&:last-child td, &:last-child th": { border: 0 },
                    textDecoration: "none",
                  }}
                  component={RouterLink}
                  to="/admin/orders"
                >
                  <TableCell>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          variant="body2"
                          noWrap
                          sx={{
                            maxWidth: 260,
                            fontWeight: 600,
                            fontSize: "13px",
                          }}
                        >
                          #{order.paymentReference}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          noWrap
                          display="block"
                        >
                          {formatTime(order.createdAt)}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>

                  <TableCell>
                    <Typography
                      sx={{
                        color: "#111827",
                        fontSize: "13px",
                        textWrap: "nowrap",
                      }}
                    >
                      {order.user.firstname} {order.user.lastname}
                    </Typography>
                  </TableCell>

                  <TableCell>
                    {/* <AvatarGroup
                      max={4}
                      sx={{ display: "flex", alignItems: "center" }}
                    >
                      {order.items.map((product, index) => (
                        <Avatar
                          key={product._id || index}
                          src={product.image}
                          variant="rounded"
                        />
                      ))}
                      <Typography variant="body2" sx={{ ml: 1 }}>
                        {order.items.length}{" "}
                        {order.items.length > 1 ? "items" : "item"}
                      </Typography>
                    </AvatarGroup> */}
                    <Typography variant="body1" color="initial">
                      Total
                    </Typography>
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={changeTolocalCurrency(order.totalAmount)}
                      size="small"
                      sx={{
                        bgcolor: "#F3F4F6",
                        fontWeight: 500,
                        textTransform: "capitalize",
                      }}
                    />
                  </TableCell>

                  <TableCell>
                    <PaymentStatusBadge status={order.paymentStatus} />
                  </TableCell>

                  <TableCell align="right">
                    <FulfillmentStatusBadge status={order.status} />
                  </TableCell>

                  <TableCell align="right">
                    <IconButton component={RouterLink} to="/admin/orders">
                      <ArrowForwardIosIcon
                        sx={{ color: "#9CA3AF", width: "12px", height: "12px" }}
                      />
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default RecentOrdersTable;
