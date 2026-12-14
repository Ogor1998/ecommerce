export const STEPS = ["Order Placed", "Processing", "Shipped", "Delivered"];
export const getOrderStepState = (status) => {
  const normalized = (status || "").toLowerCase();

  if (normalized === "cancelled" || normalized === "refunded") {
    return {
      activeStep: 0,
      failedStep: 0,
      failedText:
        normalized === "refunded" ? "Order refunded" : "Order cancelled",
    };
  }

  switch (normalized) {
    case "pending":
    case "paid":
    case "processing":
      return { activeStep: 1, failedStep: null };
    case "shipped":
      return { activeStep: 2, failedStep: null };
    case "delivered":
      return { activeStep: STEPS.length, failedStep: null };
    default:
      return { activeStep: 0, failedStep: null };
  }
};
