import axios from "axios";


// Authentication credentials
const AUTH_CONFIG = {
  email: "b22ai068@kitsw.ac.in",
  password: "password",
  name: "k.nichyutha",
  rollNo: "B22AI068",
  accessCode: "qqQzZk",
  clientID: "450216d4-bb6b-43f9-bb4d-a77f9136e246",
  clientSecret: "mSqSXyUFXsuhrPGX"
};

// API endpoints
const API_BASE_URL = "http://20.244.56.144/evaluation-service";
const AUTH_ENDPOINT = `${API_BASE_URL}/auth`;
const LOG_ENDPOINT = `${API_BASE_URL}/logs`;

// Valid values as per API specification
const VALID_STACKS = ["backend", "frontend"];
const VALID_LEVELS = ["debug", "info", "warn", "error", "fatal"];
const VALID_BACKEND_PACKAGES = ["cache", "controller", "cron_job", "db", "domain", "handler", "repository", "route", "service"];
const VALID_FRONTEND_PACKAGES = ["component", "hook", "page", "state", "style"];
const VALID_SHARED_PACKAGES = ["auth", "config", "middleware", "utils"];

// Token storage
let accessToken = null;
let tokenExpiry = null;

/**
 * Get authentication token
 */
async function getAuthToken() {
  try {
    // Check if token is still valid
    if (accessToken && tokenExpiry && Date.now() < tokenExpiry) {
      return accessToken;
    }

    console.log(" Getting authentication token...");

    const response = await axios.post(AUTH_ENDPOINT, AUTH_CONFIG, {
      headers: {
        "Content-Type": "application/json"
      },
      timeout: 10000
    });

    if (response.data && response.data.access_token) {
      accessToken = response.data.access_token;
      // Set expiry to 1 hour before actual expiry for safety
      tokenExpiry = Date.now() + (response.data.expires_in - 3600) * 1000;
      
      console.log(" Authentication successful");
      return accessToken;
    } else {
      throw new Error("Invalid authentication response");
    }
  } catch (error) {
    console.error(" Authentication failed:", error.message);
    throw error;
  }
}

/**
 * Validate log parameters according to API specification
 */
function validateLogParams(stack, level, packageName, message) {
  // Validate stack
  if (!VALID_STACKS.includes(stack.toLowerCase())) {
    throw new Error(`Invalid stack: ${stack}. Must be one of: ${VALID_STACKS.join(", ")}`);
  }

  // Validate level
  if (!VALID_LEVELS.includes(level.toLowerCase())) {
    throw new Error(`Invalid level: ${level}. Must be one of: ${VALID_LEVELS.join(", ")}`);
  }

  // Validate package based on stack
  const packageLower = packageName.toLowerCase();
  let validPackages = [...VALID_SHARED_PACKAGES];

  if (stack.toLowerCase() === "backend") {
    validPackages = [...validPackages, ...VALID_BACKEND_PACKAGES];
  } else if (stack.toLowerCase() === "frontend") {
    validPackages = [...validPackages, ...VALID_FRONTEND_PACKAGES];
  }

  if (!validPackages.includes(packageLower)) {
    throw new Error(`Invalid package for ${stack}: ${packageName}. Must be one of: ${validPackages.join(", ")}`);
  }

  // Validate message
  if (!message || typeof message !== "string" || message.trim().length === 0) {
    throw new Error("Message must be a non-empty string");
  }

  return {
    stack: stack.toLowerCase(),
    level: level.toLowerCase(),
    package: packageLower,
    message: message.trim()
  };
}

/**
 * Reusable Log function that makes API calls to Test Server
 * @param {string} stack - The stack where the log originates ("backend" or "frontend")
 * @param {string} level - The log level ("debug", "info", "warn", "error", "fatal")
 * @param {string} package - The package/module where the log originates
 * @param {string} message - The descriptive message about what happened
 */
export async function Log(stack, level, packageName, message) {
  try {
    // Validate parameters
    const validatedParams = validateLogParams(stack, level, packageName, message);

    // Get authentication token
    const token = await getAuthToken();

    // Create the log payload
    const logPayload = {
      stack: validatedParams.stack,
      level: validatedParams.level, 
      package: validatedParams.package,
      message: validatedParams.message
    };

    console.log(` Sending log: [${validatedParams.level.toUpperCase()}] [${validatedParams.stack}/${validatedParams.package}] ${validatedParams.message}`);

    // Make API call to Test Server
    const response = await axios.post(LOG_ENDPOINT, logPayload, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      timeout: 10000
    });

    if (response.status === 200) {
      console.log(` Log sent successfully`);
      return {
        success: true,
        status: response.status,
        data: response.data,
        logPayload
      };
    } else {
      throw new Error(`Unexpected response status: ${response.status}`);
    }

  } catch (error) {
    // Fallback logging if Test Server is unavailable
    const fallbackLog = {
      timestamp: new Date().toISOString(),
      stack: stack?.toLowerCase() || "unknown",
      level: level?.toLowerCase() || "error",
      package: packageName?.toLowerCase() || "unknown",
      message: message || "No message provided",
      error: "Failed to send to Test Server",
      serverError: error.message
    };

    console.error(` [FALLBACK LOG] [${fallbackLog.timestamp}] [${fallbackLog.level.toUpperCase()}] [${fallbackLog.stack}/${fallbackLog.package}] ${fallbackLog.message}`);
    console.error(` Test Server Error: ${error.message}`);

    // Write to local log file as backup
    try {
      const logEntry = JSON.stringify(fallbackLog) + "\n";
      
    } catch (fsError) {
      console.error(" Failed to write fallback log:", fsError.message);
    }

    return {
      success: false,
      error: error.message,
      fallbackLogged: true,
      fallbackLog
    };
  }
}

/**
 * Logging middleware for Express applications (Backend)
 */
export function loggingMiddleware(req, res, next) {
  const startTime = Date.now();
  const requestId = Math.random().toString(36).substr(2, 9);

  // Add request ID to request object
  req.requestId = requestId;

  // Log incoming request
  Log("backend", "info", "middleware", `Incoming ${req.method} request to ${req.url} from ${req.ip || "unknown"}`)
    .catch(err => console.error("Failed to log incoming request:", err.message));

  // Override res.end to log response
  const originalEnd = res.end;
  res.end = function(chunk, encoding) {
    const duration = Date.now() - startTime;

    // Log response
    const logLevel = res.statusCode >= 400 ? "error" : "info";
    Log("backend", logLevel, "middleware", 
      `Response sent: ${res.statusCode} in ${duration}ms for ${req.method} ${req.url}`)
      .catch(err => console.error("Failed to log response:", err.message));

    originalEnd.call(this, chunk, encoding);
  };

  next();
}

/**
 * Frontend logging utility
 */
export class FrontendLogger {
  constructor() {
    this.isBrowser = typeof window !== "undefined";
  }

  async log(level, packageName, message) {
    if (this.isBrowser) {
      // Browser environment
      console.log(`[${level.toUpperCase()}] [frontend/${packageName}] ${message}`);
    }

    // Send to backend logging service
    return await Log("frontend", level, packageName, message);
  }

  async debug(packageName, message) {
    return await this.log("debug", packageName, message);
  }

  async info(packageName, message) {
    return await this.log("info", packageName, message);
  }

  async warn(packageName, message) {
    return await this.log("warn", packageName, message);
  }

  async error(packageName, message) {
    return await this.log("error", packageName, message);
  }

  async fatal(packageName, message) {
    return await this.log("fatal", packageName, message);
  }
}

// Export default logger instance for frontend
export const frontendLogger = new FrontendLogger();

// Export validation functions for external use
export { validateLogParams, VALID_STACKS, VALID_LEVELS, VALID_BACKEND_PACKAGES, VALID_FRONTEND_PACKAGES, VALID_SHARED_PACKAGES };
