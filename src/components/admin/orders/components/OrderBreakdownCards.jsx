import React from "react";
import { Box, Grid, Paper, Typography } from "@mui/material";

const OrderBreakdownCards = ({ topItems }) => {
  return (
    <Grid container spacing={2}>
      {topItems.map((item, index) => {
        const IconComponent = item.icon;
        return (
          <Grid
            key={item.id ?? item.title ?? index}
            size={{ xs: 12, sm: 6, md: 3 }}
          >
            <Paper
              elevation={0}
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: "16px",
                padding: "20px",
                borderRadius: "12px",
                border: "1px solid #E5E7EB",
                backgroundColor: "#FFFFFF",
                height: "100%",
                boxSizing: "border-box",
                backgroundColor: item.backgroundColor,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Typography
                  sx={{
                    fontWeight: 400,
                    fontSize: { xs: "0.75rem", md: "0.9rem" },
                    color: "#6B7280",
                  }}
                >
                  {item.title}
                </Typography>
                {IconComponent && <IconComponent style={item.style} />}
              </Box>

              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: { xs: "1.25rem", md: "1.75rem" },
                  color: item.color || "#111827",
                }}
              >
                {item.value}
              </Typography>
              <Typography
                sx={{
                  // fontWeight: 700,
                  fontSize: { xs: "0.5rem", md: "0.75rem" },
                  color: item.subtitle.color || "#111827",
                  backgroundColor: item.subtitle.backgroundColor || "",
                  padding: item.subtitle.padding,
                  borderRadius: item.subtitle.borderRadius,
                  textAlign: "left",
                }}
              >
                {item.subtitle.text}
              </Typography>
            </Paper>
          </Grid>
        );
      })}
    </Grid>
  );
};

export default OrderBreakdownCards;
