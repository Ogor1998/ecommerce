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
  Checkbox,
  Avatar,
  AvatarGroup,
} from "@mui/material";
import PaymentStatusBadge from "./PaymentStatusBadge";
import { changeTolocalCurrency } from "../../../../utils/changeTolocalCurrency";
import { formatTime } from "../../../../utils/formatTime";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { useNotification } from "../../../../context/NotificationContext";
import FulfillmentStatusDropdown from "./FulfillmentStatusDropdown";
import { adminUpdateOrderStatus } from "../../../../api/admin";
import OrderRowActionsMenu from "./OrderRowActionsMenu";
import FulfillmentStatusBadge from "./FulfillmentStatusBadge";

const OrdersTable = ({
  orders = [],
  onSelectionChange,
  toggleDrawer,
  onOrderStatusUpdated,
}) => {
  const [selected, setSelected] = useState([]);
  const { setMessage } = useNotification();
  // Helper to update state and notify parent component if callback is provided
  const updateSelection = (newSelected) => {
    setSelected(newSelected);
    if (onSelectionChange) {
      onSelectionChange(newSelected);
    }
  };

  // Toggle all rows
  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelecteds = orders.map((order) => order._id);
      updateSelection(newSelecteds);
      return;
    }
    updateSelection([]);
  };

  // Toggle single row
  const handleClick = (id) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1),
      );
    }

    updateSelection(newSelected);
  };

  const isSelected = (id) => selected.indexOf(id) !== -1;

  const numSelected = selected.length;
  const rowCount = orders.length;

  const onStatusChange = async (orderId, status) => {
    try {
      const res = await adminUpdateOrderStatus(orderId, status);

      if (onOrderStatusUpdated) {
        onOrderStatusUpdated(orderId, status);
      }

      setMessage({
        text: res.data.message,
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
    <TableContainer>
      <Table sx={{ minWidth: 700 }} aria-label="admin orders table">
        <TableHead sx={{ bgcolor: "#F9FAFB" }}>
          <TableRow>
            <TableCell padding="checkbox">
              <Checkbox
                color="primary"
                indeterminate={numSelected > 0 && numSelected < rowCount}
                checked={rowCount > 0 && numSelected === rowCount}
                onChange={handleSelectAllClick}
                inputProps={{
                  "aria-label": "select all orders",
                }}
              />
            </TableCell>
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
              align="right"
            >
              ITEMS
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
              FULFILLMENT
            </TableCell>
            <TableCell
              sx={{
                fontWeight: 600,
                fontSize: "0.75rem",
                color: "text.secondary",
              }}
              align="right"
            >
              ACTIONS
            </TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {orders.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                  No matching orders
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 2 }}
                >
                  Try adjusting your status tab, search query, or category
                  filter.
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            orders.map((order) => {
              const isItemSelected = isSelected(order._id);
              const labelId = `enhanced-table-checkbox-${order._id}`;

              return (
                <TableRow
                  key={order._id}
                  hover
                  role="checkbox"
                  aria-checked={isItemSelected}
                  selected={isItemSelected}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      color="primary"
                      checked={isItemSelected}
                      onChange={() => handleClick(order._id)}
                      inputProps={{
                        "aria-labelledby": labelId,
                      }}
                    />
                  </TableCell>

                  <TableCell id={labelId}>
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
                    <Stack direction="column">
                      <Typography sx={{ color: "#111827", fontSize: "13px" }}>
                        {order.user.firstname} {order.user.lastname}
                      </Typography>
                      <Typography sx={{ fontSize: "12px", color: "#6B7280" }}>
                        {order.user.email}
                      </Typography>
                    </Stack>
                  </TableCell>

                  <TableCell>
                    <AvatarGroup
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
                    </AvatarGroup>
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
                    {order.paymentStatus !== "succeeded" ? (
                      <FulfillmentStatusBadge status={order.paymentStatus} />
                    ) : (
                      <FulfillmentStatusDropdown
                        orderId={order._id}
                        status={order.status}
                        onStatusChange={onStatusChange}
                      />
                    )}
                  </TableCell>

                  <TableCell align="right">
                    <IconButton
                      sx={{ backgroundColor: "#FFFFFF" }}
                      onClick={toggleDrawer(order, true)}
                    >
                      <VisibilityIcon />
                    </IconButton>
                    <OrderRowActionsMenu order={order} />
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

export default OrdersTable;
