import * as React from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import { useAuth } from "../../../context/AuthContext";

export default function LogoutDialog({ handleClose, openLogout }) {
  const { logout } = useAuth();
  return (
    <React.Fragment>
      <Dialog
        open={openLogout}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        role="alertdialog"
      >
        <DialogTitle id="alert-dialog-title">
          Log out of your account?
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            You'll need to sign back in to view your orders and saved items.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} autoFocus variant="outlined">
            Cancel
          </Button>
          <Button
            onClick={logout}
            variant="contained"
            sx={{ backgroundColor: "#b23b3b" }}
          >
            Logout
          </Button>
        </DialogActions>
      </Dialog>
    </React.Fragment>
  );
}
