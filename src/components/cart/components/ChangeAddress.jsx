import { Box, Button, Paper } from "@mui/material";
import { useEffect, useState } from "react";
import {
  Card,
  CardActionArea,
  CardContent,
  CircularProgress,
  IconButton,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from "@mui/material";
import { useProfile } from "../../../context/ProfileContext";
import { changeDefaultAddress } from "../../../api/addresses";
import { useNotification } from "../../../context/NotificationContext";
import DeleteIcon from "@mui/icons-material/Delete";
import LocationPinIcon from "@mui/icons-material/LocationPin";
import AddIcon from "@mui/icons-material/Add";
import { Link as RouterLink } from "react-router-dom";

const ChangeAddress = ({ handleToggle }) => {
  const { profile, loading, setProfile } = useProfile();
  const [selected, setSelected] = useState("");
  const { setMessage } = useNotification();
  const [updatingId, setUpdatingId] = useState(null);

  const addresses = Array.isArray(profile?.shippingAddress)
    ? profile.shippingAddress
    : [];

  const defaultAddress =
    addresses.find((addr) => addr.main === true) || addresses[0];
  const activeId = defaultAddress?._id || "";
  console.log("this is selected", selected);

  const handleSelectDefault = async (addressId) => {
    if (addressId === activeId || updatingId) return;
    setUpdatingId(addressId);
    try {
      const res = await changeDefaultAddress(addressId);
      setProfile(res.data?.user || res.data);
      setMessage({
        text: res.data?.message || "Default address updated",
        severity: "success",
      });
    } catch (err) {
      setMessage({
        text:
          err?.response?.data?.message || "Failed to update default address",
        severity: "error",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const formatShippingAddress = (addr) => {
    const lines = [
      addr.lineOne,
      addr.lineTwo,
      [addr.city, addr.state].filter(Boolean).join(", "),
    ].filter(Boolean);

    return lines.join("\n");
  };

  return (
    <Paper sx={{ maxHeight: "260px", overflow: "auto", padding: "12px" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
        <LocationPinIcon
          sx={{ color: "#6B7280", height: "14px", width: "14px" }}
        />
        <Typography
          variant="body1"
          sx={{ marginRight: "auto", fontSize: "12px" }}
        >
          Deliver To
        </Typography>
        <Button
          variant="text"
          sx={{ color: "#1D4ED8", fontSize: "12px" }}
          onClick={handleToggle}
        >
          Done
        </Button>
      </Box>
      <RadioGroup
        value={activeId}
        onChange={(e) => setSelected(e.target.value)}
      >
        <Stack spacing={2}>
          {addresses.map((address) => {
            const isSelected = activeId === address._id;
            return (
              <Card
                key={address._id}
                variant="outlined"
                sx={{
                  borderColor: isSelected ? "primary.main" : "divider",
                  borderWidth: isSelected ? 2 : 1,
                }}
              >
                <CardActionArea
                  onClick={() => handleSelectDefault(address._id)}
                  sx={{ p: 2 }}
                >
                  <CardContent sx={{ p: 0, "&:last-child": { pb: 0 } }}>
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                    >
                      <div style={{ marginRight: "auto" }}>
                        <Stack
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            flexDirection: "row",
                            gap: 1,
                          }}
                        >
                          <Typography variant="subtitle1" fontWeight={600}>
                            {address.title}
                          </Typography>
                          {address.main && (
                            <Typography
                              variant="subtitle1"
                              sx={{
                                color: "#16A34A",
                                backgroundColor: "#DCFCE7",
                                borderRadius: "999px",
                                padding: "2px 8px",
                                fontSize: "11px",
                              }}
                            >
                              Default
                            </Typography>
                          )}
                        </Stack>
                        <Typography variant="body2" color="text.secondary">
                          {formatShippingAddress(address)}
                        </Typography>
                      </div>
                      <Radio
                        checked={isSelected}
                        value={address._id}
                        slotProps={{ input: { "aria-label": address.title } }}
                      />
                    </Stack>
                  </CardContent>
                </CardActionArea>
              </Card>
            );
          })}
        </Stack>
      </RadioGroup>

      <Button
        variant="text"
        sx={{ color: "#1D4ED8", fontSize: "12px", mt: 1 }}
        startIcon={<AddIcon />}
        component={RouterLink}
        to="/profile/addresses"
      >
        Add a new address
      </Button>
    </Paper>
  );
};

export default ChangeAddress;
