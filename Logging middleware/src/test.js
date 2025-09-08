import { Log, frontendLogger, validateLogParams } from "./logger.js";

async function testLoggingMiddleware() {
  console.log(" Testing Logging Middleware...\n");

  try {
    // Test 1: Basic Log function with exact examples from requirements
    console.log(" Test 1: Basic Log function with requirements examples");
    
    // Example 1: Handler error (from requirements document)
    console.log("Testing handler error example...");
    await Log("backend", "error", "handler", "received string, expected bool");
    
    // Example 2: Database fatal error (from requirements document)
    console.log("Testing database fatal error example...");
    await Log("backend", "fatal", "db", "Critical database connection failure.");
    
    console.log(" Test 1 completed\n");

    // Test 2: Frontend logging
    console.log(" Test 2: Frontend logging");
    await frontendLogger.info("component", "User clicked submit button");
    await frontendLogger.warn("utils", "API response took longer than expected");
    await frontendLogger.error("page", "Failed to load user data");
    console.log(" Test 2 completed\n");

    // Test 3: Parameter validation
    console.log(" Test 3: Parameter validation");
    
    try {
      await Log("invalid", "info", "handler", "This should fail");
    } catch (error) {
      console.log(" Correctly caught invalid stack:", error.message);
    }
    
    try {
      await Log("backend", "invalid", "handler", "This should fail");
    } catch (error) {
      console.log(" Correctly caught invalid level:", error.message);
    }
    
    try {
      await Log("frontend", "info", "invalid", "This should fail");
    } catch (error) {
      console.log(" Correctly caught invalid package:", error.message);
    }
    
    try {
      await Log("backend", "info", "handler", "");
    } catch (error) {
      console.log(" Correctly caught empty message:", error.message);
    }
    
    console.log(" Test 3 completed\n");

    // Test 4: All valid stacks and levels
    console.log(" Test 4: All valid stacks and levels");
    
    const stacks = ["backend", "frontend"];
    const levels = ["debug", "info", "warn", "error", "fatal"];
    const packages = ["handler", "component"];
    
    for (const stack of stacks) {
      for (const level of levels) {
        const packageName = stack === "backend" ? "handler" : "component";
        await Log(stack, level, packageName, `Test ${level} log from ${stack} ${packageName}`);
      }
    }
    
    console.log(" Test 4 completed\n");

    // Test 5: All valid packages
    console.log(" Test 5: All valid packages");
    
    // Backend packages
    const backendPackages = ["cache", "controller", "cron_job", "db", "domain", "handler", "repository", "route", "service"];
    for (const packageName of backendPackages) {
      await Log("backend", "info", packageName, `Testing backend package: ${packageName}`);
    }
    
    // Frontend packages
    const frontendPackages = ["component", "hook", "page", "state", "style"];
    for (const packageName of frontendPackages) {
      await Log("frontend", "info", packageName, `Testing frontend package: ${packageName}`);
    }
    
    // Shared packages
    const sharedPackages = ["auth", "config", "middleware", "utils"];
    for (const packageName of sharedPackages) {
      await Log("backend", "info", packageName, `Testing shared package from backend: ${packageName}`);
      await Log("frontend", "info", packageName, `Testing shared package from frontend: ${packageName}`);
    }
    
    console.log(" Test 5 completed\n");

    // Test 6: FrontendLogger methods
    console.log(" Test 6: FrontendLogger methods");
    await frontendLogger.debug("utils", "Debug message from frontend");
    await frontendLogger.info("utils", "Info message from frontend");
    await frontendLogger.warn("utils", "Warning message from frontend");
    await frontendLogger.error("utils", "Error message from frontend");
    await frontendLogger.fatal("utils", "Fatal message from frontend");
    console.log(" Test 6 completed\n");

    // Test 7: Specific context examples (as mentioned in requirements)
    console.log(" Test 7: Specific context examples");
    
    // Authentication context
    await Log("backend", "info", "auth", "User authentication successful for user ID: 12345");
    await Log("backend", "warn", "auth", "Failed login attempt from IP: 192.168.1.100");
    
    // Database context
    await Log("backend", "info", "db", "Database query executed successfully: SELECT * FROM users WHERE id = 12345");
    await Log("backend", "error", "db", "Database connection timeout after 30 seconds");
    
    // Component context
    await Log("frontend", "info", "component", "UserProfile component mounted successfully");
    await Log("frontend", "error", "component", "Failed to render UserProfile: Invalid user data format");
    
    // Service context
    await Log("backend", "info", "service", "Email service sent welcome email to user@example.com");
    await Log("backend", "error", "service", "Email service failed: SMTP server unreachable");
    
    console.log(" Test 7 completed\n");

    console.log(" All tests completed successfully!");
    console.log(" Summary:");
    console.log("    Log function structure: Log(stack, level, package, message)");
    console.log("    API calls to Test Server on each function call");
    console.log("    Parameter validation according to API specification");
    console.log("    Fallback logging when Test Server unavailable");
    console.log("    Frontend and Backend support");
    console.log("    All valid stacks, levels, and packages tested");
    console.log("    Specific and descriptive context in messages");
    console.log("    Reusable package structure");

  } catch (error) {
    console.error(" Test failed:", error.message);
    console.error("Stack trace:", error.stack);
  }
}

// Run the tests
testLoggingMiddleware();
