import { useEffect, useState } from "react";
import axios from "axios";
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Card,
  CardContent,
  Grid,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  Alert,
  Box,
  Chip
} from "@mui/material";

const API_URL = "http://localhost:3001/notifications/top";

function getChipColor(type) {
  if (type === "Placement") return "success";
  if (type === "Result") return "primary";
  return "warning";
}

function App() {
  const [notifications, setNotifications] = useState([]);
  const [limit, setLimit] = useState(10);
  const [type, setType] = useState("All");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}?limit=${limit}`);
      setNotifications(response.data.notifications || []);
    } catch {
  setError("Unable to fetch notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [limit]);

  const filteredNotifications =
    type === "All"
      ? notifications
      : notifications.filter((item) => item.Type === type);

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6">Campus Notification Dashboard</Typography>
        </Toolbar>
      </AppBar>

      <Container sx={{ mt: 4 }}>
        <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
          <FormControl sx={{ minWidth: 150 }}>
            <InputLabel>Limit</InputLabel>
            <Select
              value={limit}
              label="Limit"
              onChange={(e) => setLimit(e.target.value)}
            >
              <MenuItem value={10}>Top 10</MenuItem>
              <MenuItem value={15}>Top 15</MenuItem>
              <MenuItem value={20}>Top 20</MenuItem>
            </Select>
          </FormControl>

          <FormControl sx={{ minWidth: 180 }}>
            <InputLabel>Type</InputLabel>
            <Select
              value={type}
              label="Type"
              onChange={(e) => setType(e.target.value)}
            >
              <MenuItem value="All">All</MenuItem>
              <MenuItem value="Placement">Placement</MenuItem>
              <MenuItem value="Result">Result</MenuItem>
              <MenuItem value="Event">Event</MenuItem>
            </Select>
          </FormControl>

          <Button variant="contained" onClick={fetchNotifications}>
            Refresh
          </Button>
        </Box>

        {loading && <CircularProgress />}

        {error && <Alert severity="error">{error}</Alert>}

        <Grid container spacing={3}>
          {filteredNotifications.map((notification) => (
            <Grid item xs={12} md={6} lg={4} key={notification.ID}>
              <Card sx={{ height: "100%" }}>
                <CardContent>
                  <Chip
                    label={notification.Type}
                    color={getChipColor(notification.Type)}
                    sx={{ mb: 2 }}
                  />

                  <Typography variant="h6" gutterBottom>
                    {notification.Message}
                  </Typography>

                  <Typography variant="body2" color="text.secondary">
                    {notification.Timestamp}
                  </Typography>

                  <Typography variant="caption" color="text.secondary">
                    Priority Score: {notification.priorityScore}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </>
  );
}

export default App;