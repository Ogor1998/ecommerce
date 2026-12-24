import React, { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  IconButton,
  LinearProgress,
} from "@mui/material";
import ShieldIcon from "@mui/icons-material/Shield";
import PasswordComponent from "./PasswordComponent";
import { changePassword } from "../../api/users";
import { useNotification } from "../../context/NotificationContext";

import { getPasswordStrength } from "../../utils/getPasswordStrength";
import DeleteAccountDialog from "./DeleteAccountDialog";

const SecuritySettings = () => {
  const [open, setOpen] = React.useState(false);
  //   const [password, setPassword] = useState("");
  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const [formData, setFormData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmNewPassword: "",
    password: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    console.log("gets here");
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validation = () => {
    let next = {};
    if (formData.newPassword !== formData.confirmNewPassword)
      next.confirmNewPassword = "passwords do not match";
    if (formData.oldPassword.length < 3)
      next.oldPassword = "password too short";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const { setMessage } = useNotification();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validation()) return;

    try {
      const res = await changePassword(formData);
      setMessage({
        text: res.data.message,
        severity: "success",
      });
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message,
        severity: "error",
      });
    }
  };

  const handleDisabled = () => {
    if (
      (formData.newPassword &&
        formData.oldPassword &&
        formData.confirmNewPassword) === ""
    ) {
      return true;
    }
    return false;
  };

  const strength = getPasswordStrength(formData.newPassword);
  return (
    <Box
      sx={{
        width: "1040px",
        // height: "1432px",
        display: "flex",
        flexDirection: "column",
        gap: "24px",
      }}
    >
      <Box>
        <Typography
          variant="body1"
          sx={{ fontSize: "24px", fontWeight: "700" }}
        >
          Security & Login
        </Typography>
        <Typography variant="body1" sx={{ fontSize: "14px", color: "#6B7280" }}>
          Manage your password, active sessions, and account protection
        </Typography>
        <Box
          sx={{
            width: "760px",
            height: "46px",
            backgroundColor: "#F0FDF4",
            border: "1px solid #BBF7D0",
            display: "flex",
            alignItems: "center",
            mt: 2,
            borderRadius: "12px",
            boxSizing: "border-box",
            padding: "16px 12px",
          }}
        >
          <ShieldIcon sx={{ color: "#16A34A" }} />
          <Typography
            variant="body1"
            sx={{ fontSize: "14px", color: "#166534", padding: "16px 12px" }}
          >
            Password last updated 3 months ago • Verified email active
          </Typography>
        </Box>
      </Box>

      <Paper
        component="form"
        sx={{
          width: "760px",
          minHeight: "417px",
          padding: "24px",
          boxSizing: "border-box",
        }}
        onSubmit={handleSubmit}
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <Typography
            variant="body1"
            sx={{
              fontSize: "16px",
              fontWeight: "600",
            }}
          >
            Change Password
          </Typography>
          <Typography variant="body1" sx={{ fontSize: "13px" }}>
            Use at least 8 characters with a mix of letters, numbers, and
            symbols
          </Typography>
          <Box
            sx={{
              width: "440px",
              minHeight: "249px",
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              mb: 2,
            }}
          >
            <Box sx={{ display: "flex", flexDirection: "column" }}>
              <Typography component="label">Old Password</Typography>
              <PasswordComponent
                value={formData.oldPassword}
                name="oldPassword"
                helperText={errors.oldPassword}
                error={!!errors.oldPassword}
                handleChange={handleChange}
              />
            </Box>
            <Box sx={{ display: "flex", flexDirection: "column" }}>
              <Typography component="label">New Password</Typography>

              <PasswordComponent
                value={formData.newPassword}
                name="newPassword"
                handleChange={handleChange}
              />

              {formData.newPassword.length > 0 && (
                <Box sx={{ mt: 1 }}>
                  <LinearProgress
                    variant="determinate"
                    value={strength.value}
                    color={strength.color}
                    sx={{ height: 6, borderRadius: 3 }}
                  />
                  <Typography
                    variant="caption"
                    color={`${strength.color}.main`}
                    sx={{ mt: 0.5, display: "block" }}
                  >
                    Strength: {strength.label}
                  </Typography>
                </Box>
              )}
            </Box>
            <Box sx={{ display: "flex", flexDirection: "column" }}>
              <Typography component="label">Confirm new Password</Typography>
              <PasswordComponent
                value={formData.confirmNewPassword}
                helperText={errors.confirmNewPassword}
                error={!!errors.confirmNewPassword}
                name="confirmNewPassword"
                handleChange={handleChange}
              />
            </Box>
          </Box>
        </Box>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Button
            type="submit"
            variant="contained"
            disabled={handleDisabled()}
            sx={{ backgroundColor: "#111827" }}
          >
            Update Password
          </Button>
          <Typography sx={{ textDecoration: "underline" }}>
            Forgot current password?
          </Typography>
        </Box>
      </Paper>

      <Paper
        sx={{
          boxSizing: "border-box",
          padding: "24px",
          backgroundColor: "FECACA",
          borderRadius: "12px",
          display: "flex",
          justifyContent: "space-between",
          width: "760px",
        }}
      >
        <Box>
          <Typography variant="body1" sx={{ color: "#991B1B" }}>
            Delete Account
          </Typography>
          <Typography variant="body1" sx={{ fontSize: "13px" }}>
            Permanently remove your account, saved addresses, and order history.
            This cannot be undone.
          </Typography>
        </Box>
        <Button
          sx={{ color: "#DC2626" }}
          onClick={handleClickOpen}
          color="error"
          variant="outlined"
        >
          Delete Account
        </Button>
        <DeleteAccountDialog
          handleChange={handleChange}
          formData={formData}
          open={open}
          errors={errors}
          handleClose={handleClose}
        />
      </Paper>
    </Box>
  );
};

export default SecuritySettings;
