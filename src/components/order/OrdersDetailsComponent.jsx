import React from "react";
import { changeTolocalCurrency } from "../../utils/changeTolocalCurrency";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Box,
  Typography,
  Avatar,
  Divider,
  Paper,
  Button,
  Pagination,
  Step,
  StepLabel,
  Stepper,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { formatTime } from "../../utils/formatTime";
import { formatPrice } from "../../utils/formatPrice";
import { Link as RouterLink } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { getOrderStepState, STEPS } from "../../utils/getOrderStepState";

const OrdersDetailsComponent = ({
  orders = [],
  changeStatusColor,
  updateParams,
  loading,
  page,
  totalPages,
}) => {
  const { addToCart } = useCart();

  return (
    <>
      {orders.map((order) => {
        const { activeStep, failedStep, failedText } = getOrderStepState(
          order.status,
        );

        return (
          <Paper
            elevation={4}
            key={order._id}
            sx={{ borderRadius: "12px", mb: 3 }}
          >
            {/* Top Summary Bar */}
            <Box
              sx={{
                backgroundColor: "#F9FAFB",
                padding: "16px 24px",
                display: "flex",
                borderTopLeftRadius: "12px",
                borderTopRightRadius: "12px",
              }}
            >
              <Box sx={{ marginRight: "auto", display: "flex", gap: "48px" }}>
                <Box>
                  <Typography
                    sx={{
                      fontSize: "11px",
                      textTransform: "uppercase",
                      color: "#6B7280",
                    }}
                  >
                    Order Placed
                  </Typography>
                  <Typography sx={{ fontSize: "14px", color: "#111827" }}>
                    {formatTime(order?.createdAt)}
                  </Typography>
                </Box>
                <Box>
                  <Typography
                    sx={{
                      fontSize: "11px",
                      textTransform: "uppercase",
                      color: "#6B7280",
                    }}
                  >
                    Total
                  </Typography>
                  <Typography sx={{ fontSize: "14px", color: "#111827" }}>
                    {formatPrice(order.totalAmount)}
                  </Typography>
                </Box>
                <Box>
                  <Typography
                    sx={{
                      fontSize: "11px",
                      textTransform: "uppercase",
                      color: "#6B7280",
                    }}
                  >
                    Status
                  </Typography>
                  <Typography sx={changeStatusColor(order.status)}>
                    {order.status}
                  </Typography>
                </Box>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  textAlign: "right",
                }}
              >
                <Typography sx={{ fontSize: "11px", color: "#6B7280" }}>
                  Order #
                </Typography>
                <Typography sx={{ fontSize: "15px", color: "#111827" }}>
                  {order.paymentReference}
                </Typography>
                <Typography
                  component={RouterLink}
                  to={`/orders/success?reference=${order.paymentReference}`}
                  sx={{
                    fontSize: "13px",
                    textDecoration: "underline",
                    color: "#111827",
                  }}
                >
                  View Details
                </Typography>
              </Box>
            </Box>

            <Divider />

            {/* Order Items */}
            <Box
              sx={{ maxHeight: "240px", padding: "8px 16px", overflow: "auto" }}
            >
              {order.items.map((item) => (
                <React.Fragment key={item._id}>
                  <Box
                    sx={{
                      display: "flex",
                      gap: "13px",
                      alignItems: "center",
                      my: 2,
                    }}
                  >
                    <Avatar
                      src={item.image}
                      variant="rounded"
                      sx={{
                        height: "70px",
                        width: "70px",
                        objectFit: "contain",
                      }}
                    />
                    <Box
                      sx={{ marginRight: "auto", textTransform: "capitalize" }}
                    >
                      <Typography sx={{ fontSize: "14px", color: "#111827" }}>
                        {item.name}
                      </Typography>
                      <Typography sx={{ fontSize: "13px", color: "#6B7280" }}>
                        Qty {item.quantity}
                      </Typography>
                      <Typography sx={{ fontSize: "14px", color: "#111827" }}>
                        {changeTolocalCurrency(item.price * item.quantity)}
                      </Typography>

                      {item.product?.category && (
                        <Typography
                          sx={{
                            color: "#6B7280",
                            backgroundColor: "#F3F4F6",
                            borderRadius: "15px",
                            fontSize: "12px",
                            display: "inline-block",
                            px: 1.5,
                            mt: 0.5,
                          }}
                        >
                          {item.product.category}
                        </Typography>
                      )}
                    </Box>
                    <Button
                      variant="outlined"
                      color="primary"
                      disabled={!item.product?._id}
                      onClick={() => addToCart(item.product._id)}
                    >
                      Buy Again
                    </Button>
                  </Box>
                  <Divider />
                </React.Fragment>
              ))}
            </Box>

            {/* Bottom: Accordion with Dynamic Stepper */}
            <Box sx={{ padding: "24px 16px" }}>
              <Accordion
                elevation={0}
                sx={{
                  border: "1px solid #E5E7EB",
                  borderRadius: "8px !important",
                }}
              >
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography sx={{ fontSize: "14px", fontWeight: 500 }}>
                    Order & Delivery Details
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Stepper
                    sx={{ mb: 4 }}
                    activeStep={activeStep}
                    alternativeLabel
                  >
                    {STEPS.map((label, index) => {
                      const labelProps = {};
                      if (failedStep === index) {
                        labelProps.error = true;
                        labelProps.optional = (
                          <Typography variant="caption" color="error">
                            {failedText}
                          </Typography>
                        );
                      }
                      return (
                        <Step
                          key={label}
                          completed={index < activeStep && failedStep !== index}
                        >
                          <StepLabel
                            sx={{
                              "& .MuiStepIcon-root.Mui-active": {
                                color: "#16A34A",
                              },
                              "& .MuiStepIcon-root.Mui-completed": {
                                color: "#16A34A",
                              },
                            }}
                            {...labelProps}
                          >
                            {label}
                          </StepLabel>
                        </Step>
                      );
                    })}
                  </Stepper>

                  <Box sx={{ display: "flex", gap: "48px", flexWrap: "wrap" }}>
                    <Box sx={{ flex: 1, minWidth: "240px" }}>
                      <Typography
                        sx={{ fontSize: "11px", color: "#6B7280", mb: 0.5 }}
                      >
                        SHIPPING ADDRESS
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: "14px",
                          fontWeight: 600,
                          color: "#111827",
                        }}
                      >
                        {order.shippingAddress?.label || "Home"}
                      </Typography>
                      <Typography sx={{ fontSize: "14px", color: "#111827" }}>
                        {order.shippingAddress?.lineOne}
                        {order.shippingAddress?.lineTwo
                          ? `, ${order.shippingAddress.lineTwo}`
                          : ""}
                      </Typography>
                      <Typography sx={{ fontSize: "14px", color: "#111827" }}>
                        {order.shippingAddress?.city},{" "}
                        {order.shippingAddress?.state}
                      </Typography>
                    </Box>

                    <Box sx={{ flex: 1, minWidth: "240px" }}>
                      <Typography
                        sx={{ fontSize: "11px", color: "#6B7280", mb: 0.5 }}
                      >
                        PAYSTACK REFERENCE
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: "14px",
                          fontFamily: "monospace",
                          color: "#111827",
                        }}
                      >
                        {order.paymentReference || "N/A"}
                      </Typography>
                    </Box>
                  </Box>
                </AccordionDetails>
              </Accordion>
            </Box>
          </Paper>
        );
      })}

      {!loading && totalPages > 1 && (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4, mb: 5 }}>
          <Pagination
            count={totalPages}
            page={page}
            color="primary"
            onChange={(e, value) => {
              updateParams({ page: value }, false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </Box>
      )}
    </>
  );
};

export default OrdersDetailsComponent;
