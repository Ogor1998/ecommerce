import React from "react";
import { Typography, Box, Avatar, Stack, IconButton } from "@mui/material";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import { Link as RouterLink } from "react-router-dom";

const NeedsAttentionCard = ({
  icon,
  value,
  title,
  subtitle,
  backgroundColor,
  color,
  link,
}) => {
  return (
    <>
      <Stack direction="row" sx={{ gap: "12px" }}>
        <Stack direction="row" sx={{ gap: "10px", marginRight: "auto" }}>
          <Avatar
            sx={{ backgroundColor: backgroundColor, color: color }}
            variant="rounded"
          >
            {icon}
          </Avatar>
          <Box>
            <Typography variant="body1" sx={{ fontSize: "13px" }}>
              {title}
            </Typography>
            <Typography
              variant="body1"
              sx={{ fontSize: "12px", color: "#6B7280" }}
            >
              {subtitle}
            </Typography>
          </Box>
        </Stack>
        <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Typography
            variant="body1"
            sx={{ fontSize: "18px", fontWeight: "700" }}
          >
            {value}
          </Typography>
          <IconButton component={RouterLink} to={link}>
            <ArrowForwardIosIcon
              sx={{ color: "#9CA3AF", width: "12px", height: "12px" }}
            />
          </IconButton>
        </Box>
      </Stack>
    </>
  );
};

export default NeedsAttentionCard;
