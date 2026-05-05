const LOG_API_URL = "http://20.207.122.201/evaluation-service/logs";

async function Log(stack, level, packageName, message) {
  try {
    const token = process.env.ACCESS_TOKEN;

    if (!token) {
      console.error("Access token missing");
      return;
    }

    const response = await fetch(LOG_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        stack,
        level,
        package: packageName,
        message
      })
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Logging failed:", error.message);
  }
}

module.exports = Log;