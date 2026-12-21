import { Card, CardActions, CardContent, Skeleton, Stack } from "@mui/material";

export function ProductCardSkeleton() {
  return (
    <Card
      sx={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        position: "relative",
      }}
    >
      {/* Top Overlay: Stock Badge & Favorite Button */}
      <Stack
        direction="row"
        sx={{
          position: "absolute",
          top: 8,
          left: 8,
          right: 8,
          zIndex: 1,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Skeleton
          variant="rounded"
          width={80}
          height={24}
          sx={{ borderRadius: "25px", marginLeft: "5px" }}
        />
        <Skeleton variant="circular" width={30} height={30} />
      </Stack>

      {/* Product Image Placeholder */}
      <Skeleton
        variant="rectangular"
        height={180}
        width="100%"
        animation="wave"
      />

      {/* Card Content Placeholder */}
      <CardContent
        sx={{
          display: "flex",
          gap: "6px",
          flexDirection: "column",
          flexGrow: 1,
        }}
      >
        {/* Category (11px) */}
        <Skeleton variant="text" width="35%" sx={{ fontSize: "11px" }} />

        {/* Product Name (14px) */}
        <Skeleton variant="text" width="85%" sx={{ fontSize: "14px" }} />

        {/* Price (15px) */}
        <Skeleton variant="text" width="45%" sx={{ fontSize: "15px" }} />
      </CardContent>

      {/* Add to Cart Button Placeholder */}
      <CardActions>
        <Skeleton
          variant="rounded"
          width="100%"
          height={30.75} // Matches MUI small Button height
        />
      </CardActions>
    </Card>
  );
}
