import React from "react";
import {
  Box,
  Button,
  Typography,
  Card,
  CardActionArea,
  CardContent,
} from "@mui/material";

const HeadingCards = ({ title, number, icon }) => {
  return (
    <Card>
      <CardActionArea
        sx={{
          height: "100%",
          "&[data-active]": {
            backgroundColor: "action.selected",
            "&:hover": {
              backgroundColor: "action.selectedHover",
            },
          },
        }}
      >
        <CardContent sx={{ height: "100%", padding: "20px" }}>
          <Typography variant="h5" sx={{ fontSize: "13px" }}>
            {title}
          </Typography>

          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
              fontSize: "28px",
              fontWeight: 700,
            }}
          >
            {number}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
};

export default HeadingCards;
