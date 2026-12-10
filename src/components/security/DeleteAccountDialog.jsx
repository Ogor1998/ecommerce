import React from "react";
import { useState } from "react";

import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import PasswordComponent from "./PasswordComponent";
import { IconButton, Typography, Button } from "@mui/material";
import { deleteAccount } from "../../api/users";
import { useNotification } from "../../context/NotificationContext";
import { useNavigate } from "react-router-dom";

const DeleteAccountDialog = ({
  handleClose,
  handleChange,
  open,
  formData,
  errors,
}) => {
  const { setMessage } = useNotification();
  const navigate = useNavigate();
  const userAccountDelete = async (e) => {
    e.preventDefault();
    try {
      const res = await deleteAccount({ password: formData.password });
      setMessage({
        text: res.data.message,
        severity: "error",
      });
      navigate("/products");
    } catch (err) {
      setMessage({
        text: err?.response?.data?.message,
        severity: "error",
      });
    }
    {
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      role="alertdialog"
      sx={{
        padding: "28px",
        borderRadius: "16px",
        gap: "20px",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <DialogTitle
        id="alert-dialog-title"
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
        }}
      >
        <IconButton color="error" sx={{ backgroundColor: "#FEE2E2", p: 1 }}>
          <WarningAmberIcon />
        </IconButton>
        Delete your account?
      </DialogTitle>
      <DialogContent sx={{ display: "flex", flexDirection: "column" }}>
        <Typography variant="body1" color="initial"></Typography>
        <DialogContentText id="alert-dialog-description">
          This permanently removes your account, saved addresses, and order
          history. This cannot be undone.
        </DialogContentText>
        <Typography variant="body1" component="label" sx={{ mt: 2, mb: 1 }}>
          Enter your Password
        </Typography>
        <PasswordComponent
          value={formData.password}
          helperText={errors.password}
          //   error={!!errors.password}
          error
          name="password"
          handleChange={handleChange}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} autoFocus variant="outlined">
          Cancel
        </Button>
        <Button onClick={userAccountDelete} variant="contained" color="error">
          Delete Account
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteAccountDialog;
