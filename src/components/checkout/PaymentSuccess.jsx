import {
  Avatar,
  Box,
  Button,
  Divider,
  IconButton,
  Paper,
  Stack,
  Typography,
  CircularProgress,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import { useSearchParams, useParams } from "react-router-dom";
import DoneIcon from "@mui/icons-material/Done";
import { Step, StepLabel, Stepper } from "@mui/material";
import { verifyOrder } from "../../api/orders";
import { changeTolocalCurrency } from "../../utils/changeTolocalCurrency";
import { Link as RouterLink } from "react-router-dom";
import CloseIcon from "@mui/icons-material/Close";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ReplayIcon from "@mui/icons-material/Replay";
import BlockIcon from "@mui/icons-material/Block";
import { getOrderStepState, STEPS } from "../../utils/getOrderStepState";
import { getPaymentStatusConfig } from "../../utils/getPaymentStatusConfig";
// const statuses = ['Order Placed', 'Processing', 'Shipped', 'Delivered'];

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const [order, setOrder] = useState([null]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { reference: paramRef } = useParams();
  const reference =
    searchParams.get("reference") || searchParams.get("trxref") || paramRef;
  useEffect(() => {
    if (!reference) {
      setError("No order reference found.");
      setLoading(false);
      return;
    }
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await verifyOrder(reference);
        console.log(res.data);
        setOrder(res.data);
      } catch (err) {
        setError(err?.response?.data?.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [reference]);

  console.log("this is payment success order startus", order.paymentStatus);

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "60vh",
          gap: 2,
        }}
      >
        <CircularProgress />
        <Typography variant="body1" color="text.secondary">
          Verifying your payment...
        </Typography>
      </Box>
    );
  }

  if (error || !order) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "60vh",
          gap: 2,
          p: 3,
        }}
      >
        <IconButton sx={{ backgroundColor: "#FEE2E2", color: "#DC2626", p: 2 }}>
          <CloseIcon sx={{ fontSize: "2rem" }} />
        </IconButton>
        <Typography variant="h5" fontWeight={700}>
          Verification Failed
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {error || "Order not found."}
        </Typography>
        <Button variant="contained" component={RouterLink} to="/orders">
          Go to My Orders
        </Button>
      </Box>
    );
  }

  const shipping = 3500;
  const totalAmount = order?.items?.reduce(
    (sum, i) => sum + i.price * i.quantity,
    0,
  );
  const completeTotal = shipping + totalAmount;

  const STATUS_ICONS = {
    done: <DoneIcon sx={{ fontSize: "2rem" }} />,
    pending: <AccessTimeIcon sx={{ fontSize: "1.85rem" }} />,
    cancelled: <BlockIcon sx={{ fontSize: "1.85rem" }} />,
    failed: <CloseIcon sx={{ fontSize: "2rem" }} />,
    refunded: <ReplayIcon sx={{ fontSize: "1.85rem" }} />,
  };

  const statusUI = getPaymentStatusConfig(order?.paymentStatus);

  const { activeStep, failedStep, failedText } = getOrderStepState(
    order.status,
  );

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
        p: 3,
        mb: 4,
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          justifyContent: "center",
          alignItems: "center",
          p: 1,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "50%",
            ...statusUI.iconSx,
          }}
        >
          {STATUS_ICONS[statusUI.iconType]}
        </Box>

        <Typography
          variant="h5"
          sx={{ fontSize: "32px", fontWeight: 700, color: "#111827" }}
        >
          {statusUI.title}
        </Typography>

        <Typography
          variant="body2"
          sx={{
            maxWidth: "520px",
            textAlign: "center",
            fontSize: "16px",
            color: "#6B7280",
          }}
        >
          {statusUI.description}
        </Typography>
      </Box>
      <Box
        sx={{
          height: "634px",
          width: "640px",
          backgroundColor: "#fff",
          mt: 2,
          p: 6,
          mb: 4,
        }}
      >
        <Stepper sx={{ mb: 2 }} activeStep={activeStep} alternativeLabel>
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
                      color: "success.main", // Green for active step
                    },
                    "& .MuiStepIcon-root.Mui-completed": {
                      color: "#16A34A", // Green for completed steps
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

        <Divider />

        <Box sx={{ p: 3, gap: 1 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography
              variant="body1"
              sx={{ color: "#6B7280", fontSize: "14px" }}
            >
              Order number
            </Typography>
            <Typography variant="body1" sx={{ fontSize: "14px" }}>
              {order.paymentReference}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography
              variant="body1"
              sx={{ color: "#6B7280", fontSize: "14px" }}
            >
              Date
            </Typography>
            <Typography variant="body1" sx={{ fontSize: "14px" }}>
              {order.createdAt}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography
              variant="body1"
              sx={{ color: "#6B7280", fontSize: "14px" }}
            >
              Payment method
            </Typography>
            <Typography variant="body1" sx={{ fontSize: "14px" }}>
              Card via Paystack
            </Typography>
          </Box>
        </Box>
        <Divider />

        <Box
          sx={{ m: 2, gap: "16px", display: "flex", flexDirection: "column" }}
        >
          {order?.items?.map((item) => (
            <Box key={item._id} sx={{ display: "flex", gap: "13px" }}>
              <Avatar src={item.image} variant="rounded" />
              <Box sx={{ marginRight: "auto" }}>
                <Typography
                  variant="body1"
                  sx={{ fontSize: "14px" }}
                  color="initial"
                >
                  {item.name}
                </Typography>
                <Typography
                  variant="body1"
                  sx={{ fontSize: "13px", color: "#6B7280" }}
                  color="initial"
                >
                  Qty {item.quantity}
                </Typography>
              </Box>
              <Typography
                variant="body1"
                color="initial"
                sx={{ fontSize: "14px" }}
              >
                {" "}
                {changeTolocalCurrency(item.price * item.quantity)}
              </Typography>
            </Box>
          ))}
        </Box>
        <Divider />

        <Box
          sx={{ m: 2, gap: "16px", display: "flex", flexDirection: "column" }}
        >
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography
              variant="body1"
              sx={{ color: "#6B7280", fontSize: "14px" }}
            >
              Subtotal
            </Typography>
            <Typography variant="body1" sx={{ fontSize: "14px" }}>
              {changeTolocalCurrency(totalAmount)}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography
              variant="body1"
              sx={{ color: "#6B7280", fontSize: "14px" }}
            >
              Shipping
            </Typography>
            <Typography variant="body1" sx={{ fontSize: "14px" }}>
              {changeTolocalCurrency(shipping)}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography
              variant="body1"
              sx={{ color: "#6B7280", fontSize: "16px", fontWeight: "700" }}
            >
              Total Paid
            </Typography>
            <Typography
              variant="body1"
              sx={{ fontSize: "20px", fontWeight: "700" }}
            >
              {changeTolocalCurrency(completeTotal)}
            </Typography>
          </Box>
        </Box>

        <Divider />
        <Box
          sx={{
            m: 2,
            gap: "16px",
            display: "flex",
            flexDirection: "column",
            mb: 4,
          }}
        >
          <Typography
            variant="body1"
            sx={{ color: "#6B7280", fontSize: "13px" }}
          >
            Delivering to
          </Typography>

          <Typography
            variant="body1"
            sx={{ color: "#111827", fontSize: "14px" }}
          >
            Home
          </Typography>
          <Typography
            variant="body1"
            sx={{ fontSize: "14px", color: "#111827", fontWeight: "400" }}
          >
            {order?.shippingAddress?.lineOne},{order?.shippingAddress?.lineTwo}
          </Typography>

          <Typography
            variant="body1"
            sx={{ color: "#111827", fontSize: "16px", fontWeight: "400" }}
          >
            {order?.shippingAddress?.city}, {order?.shippingAddress?.city}
          </Typography>
        </Box>

        <Stack direction={"row"} sx={{ justifyContent: "center", gap: 1 }}>
          <Button
            size="large"
            variant="contained"
            component={RouterLink}
            to={`/profile/orders`}
          >
            View my orders
          </Button>
          <Button
            size="large"
            variant="outlined"
            component={RouterLink}
            to={`/products/shop`}
          >
            Continue Shopping
          </Button>
        </Stack>
      </Box>
    </Box>
  );
};

export default PaymentSuccess;
