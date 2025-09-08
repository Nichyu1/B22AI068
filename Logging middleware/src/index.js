import express from "express";
import { Log, loggingMiddleware } from "./logger.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(loggingMiddleware);

// Health check endpoint
app.get("/health", (req, res) => {
  Log("backend", "info", "middleware", "Health check endpoint accessed");
  res.json({ 
    status: "OK", 
    timestamp: new Date().toISOString(),
    requestId: req.requestId
  });
});

// Example endpoint that demonstrates data type mismatch error (from requirements)
app.post("/users", (req, res) => {
  try {
    const { name, age, isActive } = req.body;
    
    Log("backend", "info", "handler", `Processing user creation request for: ${name}`);
    
    // Simulate data type validation
    if (typeof isActive !== "boolean") {
      // Example from the requirements: data type mismatch error
      Log("backend", "error", "handler", "received string, expected bool");
      return res.status(400).json({ 
        error: "Data type mismatch", 
        message: "isActive must be a boolean value" 
      });
    }
    
    // Simulate user creation
    const user = {
      id: Math.floor(Math.random() * 1000),
      name,
      age,
      isActive,
      createdAt: new Date().toISOString()
    };
    
    Log("backend", "info", "handler", `User created successfully with ID: ${user.id}`);
    res.status(201).json(user);
    
  } catch (error) {
    Log("backend", "error", "handler", `Unexpected error in user creation: ${error.message}`);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Example endpoint that demonstrates database connection failure (from requirements)
app.get("/data", async (req, res) => {
  try {
    Log("backend", "info", "db", "Attempting to connect to database");
    
    // Simulate database connection failure
    const connectionFailed = Math.random() > 0.7; // 30% chance of failure
    
    if (connectionFailed) {
      // Example from the requirements: critical database connection failure
      Log("backend", "fatal", "db", "Critical database connection failure.");
      return res.status(500).json({ 
        error: "Database connection failed",
        message: "Unable to establish connection to the database"
      });
    }
    
    // Simulate successful data retrieval
    const data = [
      { id: 1, name: "Sample Data 1" },
      { id: 2, name: "Sample Data 2" }
    ];
    
    Log("backend", "info", "db", `Successfully retrieved ${data.length} records from database`);
    res.json(data);
    
  } catch (error) {
    Log("backend", "error", "db", `Database operation failed: ${error.message}`);
    res.status(500).json({ error: "Database error" });
  }
});

// Example endpoint with different log levels
app.get("/logs/demo", (req, res) => {
  // Demonstrate different log levels
  Log("backend", "debug", "controller", "This is a debug message for detailed troubleshooting");
  Log("backend", "info", "controller", "This is an informational message about normal operation");
  Log("backend", "warn", "controller", "This is a warning message about potential issues");
  Log("backend", "error", "controller", "This is an error message about a problem that occurred");
  Log("backend", "fatal", "controller", "This is a fatal message about critical system failure");
  
  res.json({ 
    message: "Check the logs for different log levels demonstration",
    timestamp: new Date().toISOString()
  });
});

// Authentication example
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  
  Log("backend", "info", "auth", `Login attempt for username: ${username}`);
  
  // Simulate authentication
  if (username === "admin" && password === "password") {
    Log("backend", "info", "auth", `Successful login for user: ${username}`);
    res.json({ 
      message: "Login successful",
      token: "fake-jwt-token",
      user: { username, role: "admin" }
    });
  } else {
    Log("backend", "warn", "auth", `Failed login attempt for username: ${username}`);
    res.status(401).json({ error: "Invalid credentials" });
  }
});

// Cache example
app.get("/cache/demo", (req, res) => {
  Log("backend", "info", "cache", "Checking cache for user data");
  
  // Simulate cache miss
  Log("backend", "warn", "cache", "Cache miss - fetching from database");
  
  // Simulate cache hit
  Log("backend", "info", "cache", "Cache hit - returning cached data");
  
  res.json({ 
    message: "Cache operations logged",
    timestamp: new Date().toISOString()
  });
});

// Service example
app.get("/service/demo", (req, res) => {
  Log("backend", "info", "service", "Processing business logic in service layer");
  
  // Simulate service operation
  Log("backend", "info", "service", "Service operation completed successfully");
  
  res.json({ 
    message: "Service operations logged",
    timestamp: new Date().toISOString()
  });
});

// Repository example
app.get("/repository/demo", (req, res) => {
  Log("backend", "info", "repository", "Executing database query in repository");
  
  // Simulate repository operation
  Log("backend", "info", "repository", "Repository query executed successfully");
  
  res.json({ 
    message: "Repository operations logged",
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  Log("backend", "error", "middleware", `Unhandled error: ${err.message}`);
  res.status(500).json({ 
    error: "Internal server error",
    message: process.env.NODE_ENV === "development" ? err.message : "Something went wrong"
  });
});

// 404 handler
app.use("*", (req, res) => {
  Log("backend", "warn", "middleware", `404 - Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ 
    error: "Route not found",
    method: req.method,
    url: req.originalUrl
  });
});

// Start server
app.listen(PORT, () => {
  Log("backend", "info", "middleware", `Server started successfully on port ${PORT}`);
  console.log(` Server running on http://localhost:${PORT}`);
  console.log(` Health check: http://localhost:${PORT}/health`);
  console.log(` Log demo: http://localhost:${PORT}/logs/demo`);
  console.log(` User creation: POST http://localhost:${PORT}/users`);
  console.log(`  Data endpoint: http://localhost:${PORT}/data`);
  console.log(` Login: POST http://localhost:${PORT}/login`);
  console.log(` Cache demo: http://localhost:${PORT}/cache/demo`);
  console.log(`  Service demo: http://localhost:${PORT}/service/demo`);
  console.log(` Repository demo: http://localhost:${PORT}/repository/demo`);
});

export default app;
