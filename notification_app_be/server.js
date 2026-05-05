require("dotenv").config();

const express = require("express");
const cors = require("cors");
const Log = require("../logging_middleware/logger");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

const priorityWeight = {
  Placement: 3,
  Result: 2,
  Event: 1
};

function calculatePriority(notification) {
  const weight = priorityWeight[notification.Type] || 0;
  const timeScore = new Date(notification.Timestamp).getTime();

  return weight * 10000000000000 + timeScore;
}

function getTopNotifications(notifications, limit = 10) {
  return notifications
    .map((notification) => ({
      ...notification,
      priorityScore: calculatePriority(notification)
    }))
    .sort((a, b) => b.priorityScore - a.priorityScore)
    .slice(0, limit);
}

app.get("/", async (req, res) => {
  await Log("backend", "info", "route", "Health route accessed");

  res.json({
    message: "Notification backend is running"
  });
});

app.get("/notifications/top", async (req, res) => {
  try {
    await Log("backend", "info", "controller", "Fetching notifications from test API");

    const limit = Number(req.query.limit) || 10;

    const response = await fetch(
      "http://20.207.122.201/evaluation-service/notifications",
      {
        headers: {
          Authorization: `Bearer ${process.env.ACCESS_TOKEN}`
        }
      }
    );

    if (!response.ok) {
      await Log("backend", "error", "api", "Failed to fetch notifications from test API");

      return res.status(response.status).json({
        message: "Failed to fetch notifications"
      });
    }

    const data = await response.json();

    const topNotifications = getTopNotifications(data.notifications || [], limit);

    await Log("backend", "info", "service", "Top priority notifications calculated successfully");

    res.json({
      count: topNotifications.length,
      notifications: topNotifications
    });
  } catch (error) {
    await Log("backend", "fatal", "handler", error.message);

    res.status(500).json({
      message: "Internal server error"
    });
  }
});

app.listen(PORT, async () => {
  await Log("backend", "info", "config", `Server running on port ${PORT}`);

  console.log(`Server running on port ${PORT}`);
});