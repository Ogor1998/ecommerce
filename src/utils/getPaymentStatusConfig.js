export const getPaymentStatusConfig = (paymentStatus) => {
  const normalized = (paymentStatus || "").toLowerCase();

  const configs = {
    succeeded: {
      iconSx: {
        width: 56,
        height: 56,
        backgroundColor: "#DCFCE7",
        color: "#16A34A",
      },
      iconType: "done",
      title: "Payment Succeeded",
      description:
        "Thank you for your order. We have sent a receipt to your email and will let you know when it ships.",
    },
    pending: {
      iconSx: {
        width: 56,
        height: 56,
        backgroundColor: "#FEF3C7",
        color: "#B45309",
      },
      iconType: "pending",
      title: "Payment Pending",
      description:
        "We are confirming your transaction with Paystack. Your order will update automatically once verified.",
    },
    cancelled: {
      iconSx: {
        width: 56,
        height: 56,
        backgroundColor: "#F3F4F6",
        color: "#4B5563",
      },
      iconType: "cancelled",
      title: "Payment Cancelled",
      description:
        "This payment was cancelled before completion. No charges were made to your account.",
    },
    failed: {
      iconSx: {
        width: 56,
        height: 56,
        backgroundColor: "#FEE2E2",
        color: "#DC2626",
      },
      iconType: "failed",
      title: "Payment Failed",
      description:
        "We couldn't process your payment. No charges were made—please try again or use another payment method.",
    },
    refunded: {
      iconSx: {
        width: 56,
        height: 56,
        backgroundColor: "#F3F4F6",
        color: "#4B5563",
      },
      iconType: "refunded",
      title: "Payment Refunded",
      description:
        "This payment has been refunded. Funds typically reflect in your account within 3–5 business days.",
    },
  };

  if (normalized === "paid") return configs.succeeded;
  if (normalized === "processing") return configs.pending;

  return configs[normalized] || configs.failed;
};
