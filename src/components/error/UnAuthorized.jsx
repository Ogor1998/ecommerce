import { Paper, Box, Typography, Button, Stack } from "@mui/material";
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Link as RouterLink } from "react-router-dom";
import LockOutlined from "@mui/icons-material/LockOutlined";
import { useAuth } from "../../context/AuthContext";
import { useProfile } from "../../context/ProfileContext";

export default function UnAuthorized() {
  //   const { profile } = useProfile();
  const { currentUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  // Fallback values ensure the page won't crash if someone visits /error directly
  const statusCode = location.state?.statusCode || 401;
  const message = location.state?.message || "Unauthorized";

  const handleGoBack = () => {
    // Check if the user has navigated within your app before hitting this page
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate("/", { replace: true }); // Fallback to home page
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "600px",
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      <Paper
        sx={{
          width: "480px",
          height: "301px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "48px 32px",
          gap: 2,
        }}
      >
        <Box
          sx={{
            backgroundColor: "#F3F4F6",
            height: "48px",
            width: "48px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "12px",
          }}
        >
          <LockOutlined />
        </Box>
        <Typography
          variant="body1"
          sx={{
            fontSize: "11px",
            fontWeight: 700,
            backgroundColor: "#F3F4F6",
            borderRadius: "999px",
            padding: "4px 12px",
          }}
        >
          {statusCode} ERROR
        </Typography>
        <Typography variant="body1" sx={{ fontSize: "32px", fontWeight: 700 }}>
          {message}
        </Typography>
        <Typography variant="body1" sx={{ fontSize: "15px", color: "#6B7280" }}>
          You don't have permission to view this page. Contact an administrator
          if you think this is a mistake.
        </Typography>
        <Stack direction="row" sx={{ gap: 1 }}>
          <Button component={RouterLink} to={`/shop`} variant="contained">
            Back to Store
          </Button>
          <Button onClick={handleGoBack} variant="outlined">
            Go Back
          </Button>
        </Stack>
        <Stack
          sx={{
            display: "flex",
            gap: "10px",
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Typography variant="body1" sx={{ color: "#6B7280" }}>
            Signed In as {currentUser?.email}
          </Typography>
          <Button
            component={RouterLink}
            to={`/login`}
            variant="text"
            sx={{
              borderBottom: "1px solid #000",
              borderRadius: "0",
              padding: 0,
            }}
          >
            Switch Accounts
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}
