import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";

import { Box, Divider, IconButton, Pagination } from "@mui/material";

import { Avatar, Stack, Typography } from "@mui/material";

import VisibilityIcon from "@mui/icons-material/Visibility";
import OrderRowActionsMenu from "../../orders/components/OrderRowActionsMenu";
import { formatTime } from "../../../../utils/formatTime";
import { changeTolocalCurrency } from "../../../../utils/changeTolocalCurrency";

export default function CustomersTable({
  status,
  toggleDrawer,
  loading,
  customers,
  updateParams,
  totalPages,
  page, // Make sure `page` is passed in props for <Pagination page={page} />
}) {
  return (
    <TableContainer component={Paper} sx={{ py: 2 }}>
      <Table sx={{ minWidth: 650 }} aria-label="simple table">
        <TableHead sx={{ backgroundColor: "#F9FAFB" }}>
          <TableRow>
            <TableCell sx={{ fontWeight: "400", fontSize: "12px" }}>
              CUSTOMER
            </TableCell>
            <TableCell
              align="right"
              sx={{ fontWeight: "400", fontSize: "12px" }}
            >
              PHONE & LOCATION
            </TableCell>
            <TableCell
              align="right"
              sx={{ fontWeight: "400", fontSize: "12px" }}
            >
              ORDERS
            </TableCell>
            <TableCell
              align="right"
              sx={{ fontWeight: "400", fontSize: "12px" }}
            >
              TOTAL SPENT
            </TableCell>
            <TableCell
              align="right"
              sx={{ fontWeight: "400", fontSize: "12px" }}
            >
              LAST ORDER
            </TableCell>
            <TableCell
              align="right"
              sx={{ fontWeight: "400", fontSize: "12px" }}
            >
              STATUS
            </TableCell>
            <TableCell
              align="right"
              sx={{ fontWeight: "400", fontSize: "12px" }}
            >
              ACTIONS
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {customers.map((customer) => {
            // 1. Compute mainAddress per customer, not across all customers
            const mainAddress =
              customer.shippingAddress?.find((item) => item.main) ||
              customer.shippingAddress?.[0];

            return (
              <TableRow
                key={customer._id}
                sx={{
                  "& td, & th": {
                    borderBottom: "1px solid rgba(224, 224, 224, 1)",
                  },
                  "&:last-child td, &:last-child th": { border: 0 },
                }}
              >
                <TableCell component="th" scope="row">
                  <Stack
                    direction="row"
                    sx={{ display: "flex", alignItems: "center" }}
                    spacing={2}
                  >
                    <Avatar
                      src={customer.image}
                      alt={`${customer.firstname || ""} ${customer.lastname || ""}`}
                      variant="rounded"
                    />
                    <Stack>
                      <Typography variant="body2" noWrap>
                        {customer.firstname} {customer.lastname}
                      </Typography>
                      <Typography
                        variant="body1"
                        sx={{ fontSize: "12px", color: "#6B7280" }}
                      >
                        {customer.email}
                      </Typography>
                    </Stack>
                  </Stack>
                </TableCell>
                <TableCell align="right">
                  <Typography variant="body1" color="initial">
                    {customer.phone_number
                      ? `+234 ${customer.phone_number}`
                      : "—"}
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{ fontSize: "12px", color: "#6B7280" }}
                  >
                    {mainAddress?.city || mainAddress?.state
                      ? `${mainAddress?.city || ""}${mainAddress?.city && mainAddress?.state ? ", " : ""}${mainAddress?.state || ""}`
                      : "No address"}
                  </Typography>
                </TableCell>
                {/* 2. Use `customer` fields instead of `metrics` */}
                <TableCell align="right" sx={{ fontWeight: "700" }}>
                  {customer.ordersCount ?? 0}
                </TableCell>
                <TableCell align="right">
                  {changeTolocalCurrency(customer.totalSpent ?? 0)}
                </TableCell>
                <TableCell align="right">
                  {customer.lastOrderAt
                    ? formatTime(customer.lastOrderAt)
                    : "Never"}
                </TableCell>
                <TableCell align="right">
                  {customer.isSuspended ? "Suspended" : "Active"}
                </TableCell>

                <TableCell align="right">
                  <IconButton
                    sx={{ backgroundColor: "#FFFFFF" }}
                    onClick={toggleDrawer(customer, true)}
                  >
                    <VisibilityIcon />
                  </IconButton>
                  <OrderRowActionsMenu customer={customer} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      {!loading && totalPages > 1 && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <Pagination
            count={totalPages}
            page={page}
            color="primary"
            onChange={(e, value) => {
              updateParams({ page: value }, false);
            }}
          />
        </Box>
      )}
    </TableContainer>
  );
}
