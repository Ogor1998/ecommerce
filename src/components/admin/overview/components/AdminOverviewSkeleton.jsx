import { Box, Divider, Paper, Skeleton, Stack } from "@mui/material";
import { cardSx, splitRowSx } from "../../../../utils/overviewStyles";

// Mirrors AdminOverview block-for-block so nothing jumps when data arrives.
const Bone = (props) => (
  <Skeleton
    variant="rounded"
    animation="wave"
    sx={{ bgcolor: "#F3F4F6" }}
    {...props}
  />
);

const BAR_HEIGHTS = [
  62, 80, 54, 92, 70, 110, 96, 58, 84, 120, 104, 76, 66, 98, 132, 114, 90, 72,
  106, 128, 118, 86, 100, 142, 124, 96, 112, 150, 136, 172,
];

function KpiSkeleton() {
  return (
    <Paper
      elevation={0}
      sx={{ ...cardSx, display: "flex", flexDirection: "column", gap: 1.25 }}
    >
      <Stack
        direction="row"
        sx={{ justifyContent: "space-between", alignItems: "center" }}
      >
        <Bone width={90} height={16} />
        <Bone width={32} height={32} />
      </Stack>
      <Bone width={150} height={36} />
      <Stack
        direction="row"
        sx={{ justifyContent: "space-between", alignItems: "center" }}
      >
        <Bone
          width={72}
          height={22}
          sx={{ borderRadius: 999, bgcolor: "#F3F4F6" }}
        />
        <Bone width={88} height={28} />
      </Stack>
    </Paper>
  );
}

function AttentionRowSkeleton() {
  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", py: 1.5 }}>
      <Bone width={36} height={36} />
      <Box sx={{ flex: 1 }}>
        <Bone width="55%" height={14} />
        <Bone width="75%" height={12} sx={{ mt: 0.75 }} />
      </Box>
      <Bone width={24} height={22} />
    </Stack>
  );
}

function OrderRowSkeleton() {
  return (
    <Stack
      direction="row"
      spacing={1.5}
      sx={{ alignItems: "center", py: 1.5, borderBottom: "1px solid #F3F4F6" }}
    >
      <Box sx={{ width: 170 }}>
        <Bone width={120} height={14} />
        <Bone width={90} height={12} sx={{ mt: 0.75 }} />
      </Box>
      <Bone width={110} height={14} sx={{ flexShrink: 0 }} />
      <Bone width={80} height={14} sx={{ flexShrink: 0 }} />
      <Bone width={86} height={24} sx={{ borderRadius: 999, flexShrink: 0 }} />
      <Bone width={64} height={24} sx={{ borderRadius: 999, flexShrink: 0 }} />
    </Stack>
  );
}

function LowStockRowSkeleton() {
  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
      <Bone width={40} height={40} />
      <Box sx={{ flex: 1 }}>
        <Bone width="60%" height={14} />
        <Bone width="40%" height={12} sx={{ mt: 0.75 }} />
      </Box>
      <Bone width={48} height={24} sx={{ borderRadius: 999 }} />
    </Stack>
  );
}

export default function AdminOverviewSkeleton() {
  return (
    <Box
      aria-busy="true"
      aria-label="Loading overview"
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 3,
        p: { xs: 2, md: 4 },
        width: "100%",
        maxWidth: 1200,
        mx: "auto",
        boxSizing: "border-box",
      }}
    >
      {/* Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        sx={{ alignItems: { xs: "flex-start", sm: "center" }, gap: 1.5 }}
      >
        <Box sx={{ mr: "auto" }}>
          <Bone width={150} height={32} />
          <Bone width={260} height={16} sx={{ mt: 1 }} />
        </Box>
        <Bone width={140} height={36} />
        <Bone width={130} height={36} />
      </Stack>

      {/* KPI strip */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            md: "repeat(4, 1fr)",
          },
          gap: 2,
        }}
      >
        {[0, 1, 2, 3].map((i) => (
          <KpiSkeleton key={i} />
        ))}
      </Box>

      {/* Row 2: chart + needs attention */}
      <Box sx={splitRowSx("stretch")}>
        <Paper
          elevation={0}
          sx={{ ...cardSx, display: "flex", flexDirection: "column", gap: 2 }}
        >
          <Stack
            direction="row"
            sx={{ justifyContent: "space-between", alignItems: "center" }}
          >
            <Box>
              <Bone width={80} height={18} />
              <Bone width={190} height={12} sx={{ mt: 0.75 }} />
            </Box>
            <Bone width={120} height={32} />
          </Stack>
          <Stack
            direction="row"
            spacing={0.75}
            sx={{
              alignItems: "flex-end",
              height: 180,
              borderBottom: "1px solid #E5E7EB",
            }}
          >
            {BAR_HEIGHTS.map((h, i) => (
              <Bone
                key={i}
                width="100%"
                height={h}
                sx={{ borderRadius: "4px 4px 0 0", flex: 1 }}
              />
            ))}
          </Stack>
          <Stack direction="row" sx={{ justifyContent: "space-between" }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Bone key={i} width={36} height={11} />
            ))}
          </Stack>
        </Paper>

        <Paper
          elevation={0}
          sx={{ ...cardSx, display: "flex", flexDirection: "column" }}
        >
          <Bone width={120} height={18} sx={{ mb: 1 }} />
          {[0, 1, 2, 3].map((i) => (
            <Box key={i}>
              <AttentionRowSkeleton />
              {i < 3 && <Divider />}
            </Box>
          ))}
        </Paper>
      </Box>

      {/* Row 3: recent orders + low stock */}
      <Box sx={splitRowSx("start")}>
        <Paper elevation={0} sx={{ ...cardSx, minWidth: 0 }}>
          <Stack
            direction="row"
            sx={{
              justifyContent: "space-between",
              alignItems: "center",
              mb: 1.5,
            }}
          >
            <Bone width={120} height={18} />
            <Bone width={100} height={14} />
          </Stack>
          <Bone width="100%" height={14} sx={{ mb: 0.5 }} />
          {[0, 1, 2, 3, 4].map((i) => (
            <OrderRowSkeleton key={i} />
          ))}
        </Paper>

        <Paper elevation={0} sx={cardSx}>
          <Stack
            direction="row"
            sx={{
              justifyContent: "space-between",
              alignItems: "center",
              mb: 1.5,
            }}
          >
            <Bone width={90} height={18} />
            <Bone width={110} height={14} />
          </Stack>
          <Stack divider={<Divider flexItem />} spacing={1.5}>
            {[0, 1, 2, 3].map((i) => (
              <LowStockRowSkeleton key={i} />
            ))}
          </Stack>
        </Paper>
      </Box>
    </Box>
  );
}
