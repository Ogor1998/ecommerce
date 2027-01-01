export const statusTabs = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid/Unfulfilled" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "processing", label: "Processing" },
  { value: "unpaid", label: "Unpaid/Failed" },
];

export const sortOptions = [
  { value: "-createdAt", label: "Newest" },
  { value: "price", label: "Price: low to high" },
  { value: "-price", label: "Price: high to low" },
  { value: "stock", label: "Stock: low to high" },
  { value: "name", label: "Name: A to Z" },
];

export const iconChip = (color, backgroundColor) => ({
  color,
  backgroundColor,
  fontSize: 22,
  borderRadius: "8px",
  padding: "8px",
});
