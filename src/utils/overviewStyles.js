// Shared layout tokens for AdminOverview and AdminOverviewSkeleton.
export const SIDE_W = 360;

export const cardSx = {
  borderRadius: "12px",
  border: "1px solid #E5E7EB",
  backgroundColor: "#FFFFFF",
  boxSizing: "border-box",
  padding: "20px",
};

// Main column + 360px side column. Uses a container query (not a viewport
// breakpoint) so it still works next to the admin sidebar.
export const splitRowSx = (alignItems) => ({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  "@container (min-width: 900px)": {
    gridTemplateColumns: `minmax(0, 1fr) ${SIDE_W}px`,
  },
  gap: 2,
  alignItems,
});

export const cardTitleSx = {
  fontSize: "15px",
  fontWeight: 600,
  color: "#111827",
};

export const cardLinkSx = {
  fontSize: "12px",
  fontWeight: 600,
  color: "#1D4ED8",
  textDecoration: "none",
  "&:hover": { textDecoration: "underline" },
};
