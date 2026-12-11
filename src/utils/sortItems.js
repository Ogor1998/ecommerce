export const statusTabs = [
  { value: "all", label: "All customers" },
  { value: "repeat_buyers", label: "Repeat Buyers" },
  { value: "highend_spenders", label: "Highend Spender" },
  { value: "no_orders", label: "No orders yet" },
  { value: "suspneded", label: "Suspended" },
];

export const sortOptions = [
  { value: "-totalSpent", label: "Highest Total Spent" },
  { value: "totalSpent", label: "Lowest Total Spent" },
  { value: "-lastOrderAt", label: "Most Recent Order" },
  { value: "-ordersCount", label: "Most Orders" },
  { value: "-createdAt", label: "Newest Signups" },
  { value: "createdAt", label: "Oldest Customers" },
  { value: "name", label: "Name (A–Z)" },
];
