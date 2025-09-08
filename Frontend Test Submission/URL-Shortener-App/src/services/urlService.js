import { Log } from "../logger";

// Mock API service for URL shortening
// In a real application, this would make actual API calls

class URLService {
  constructor() {
    this.shortenedUrls = this.loadFromStorage();
    this.clickData = this.loadClickDataFromStorage();
  }

  // Load data from localStorage
  loadFromStorage() {
    try {
      const stored = localStorage.getItem("shortenedUrls");
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      Log("frontend", "error", "utils", `Failed to load URLs from storage: ${error.message}`);
      return [];
    }
  }

  loadClickDataFromStorage() {
    try {
      const stored = localStorage.getItem("clickData");
      return stored ? JSON.parse(stored) : {};
    } catch (error) {
      Log("frontend", "error", "utils", `Failed to load click data from storage: ${error.message}`);
      return {};
    }
  }

  // Save data to localStorage
  saveToStorage() {
    try {
      localStorage.setItem("shortenedUrls", JSON.stringify(this.shortenedUrls));
      localStorage.setItem("clickData", JSON.stringify(this.clickData));
      Log("frontend", "info", "utils", "Data saved to localStorage successfully");
    } catch (error) {
      Log("frontend", "error", "utils", `Failed to save to storage: ${error.message}`);
    }
  }

  // Generate unique short code
  generateShortCode() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let result = "";
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  // Validate URL
  validateURL(url) {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  // Validate short code
  validateShortCode(shortCode) {
    return /^[a-zA-Z0-9]+$/.test(shortCode) && shortCode.length >= 3 && shortCode.length <= 20;
  }

  // Check if short code is unique
  isShortCodeUnique(shortCode) {
    return !this.shortenedUrls.some(url => url.shortCode === shortCode);
  }

  // Shorten URL
  async shortenURL(originalURL, validityMinutes = 30, customShortCode = null) {
    try {
      Log("frontend", "info", "utils", `Starting URL shortening process for: ${originalURL}`);

      // Validate original URL
      if (!this.validateURL(originalURL)) {
        Log("frontend", "error", "utils", `Invalid URL format: ${originalURL}`);
        throw new Error("Invalid URL format");
      }

      // Validate validity period
      if (!Number.isInteger(validityMinutes) || validityMinutes <= 0) {
        Log("frontend", "error", "utils", `Invalid validity period: ${validityMinutes}`);
        throw new Error("Validity period must be a positive integer");
      }

      let shortCode = customShortCode;

      // Handle custom short code
      if (customShortCode) {
        if (!this.validateShortCode(customShortCode)) {
          Log("frontend", "error", "utils", `Invalid custom short code format: ${customShortCode}`);
          throw new Error("Custom short code must be alphanumeric and 3-20 characters long");
        }

        if (!this.isShortCodeUnique(customShortCode)) {
          Log("frontend", "error", "utils", `Custom short code already exists: ${customShortCode}`);
          throw new Error("Custom short code already exists");
        }
      } else {
        // Generate unique short code
        do {
          shortCode = this.generateShortCode();
        } while (!this.isShortCodeUnique(shortCode));
        
        Log("frontend", "info", "utils", `Generated unique short code: ${shortCode}`);
      }

      // Create shortened URL entry
      const now = new Date();
      const expiryTime = new Date(now.getTime() + validityMinutes * 60 * 1000);

      const shortenedURL = {
        id: Date.now().toString(),
        originalURL,
        shortCode,
        shortURL: `${window.location.origin}/${shortCode}`,
        createdAt: now.toISOString(),
        expiresAt: expiryTime.toISOString(),
        validityMinutes,
        clickCount: 0,
        isActive: true
      };

      // Add to storage
      this.shortenedUrls.push(shortenedURL);
      this.clickData[shortCode] = [];
      this.saveToStorage();

      Log("frontend", "info", "utils", `URL shortened successfully: ${shortCode}`);
      return shortenedURL;

    } catch (error) {
      Log("frontend", "error", "utils", `URL shortening failed: ${error.message}`);
      throw error;
    }
  }

  // Get original URL by short code
  async getOriginalURL(shortCode) {
    try {
      Log("frontend", "info", "utils", `Looking up original URL for short code: ${shortCode}`);

      const shortenedURL = this.shortenedUrls.find(url => 
        url.shortCode === shortCode && url.isActive
      );

      if (!shortenedURL) {
        Log("frontend", "warn", "utils", `Short code not found: ${shortCode}`);
        throw new Error("Short code not found");
      }

      // Check if expired
      const now = new Date();
      const expiryTime = new Date(shortenedURL.expiresAt);
      
      if (now > expiryTime) {
        Log("frontend", "warn", "utils", `Short code expired: ${shortCode}`);
        shortenedURL.isActive = false;
        this.saveToStorage();
        throw new Error("Short code has expired");
      }

      // Record click
      this.recordClick(shortCode, "direct_access", "Unknown");

      Log("frontend", "info", "utils", `Original URL found: ${shortenedURL.originalURL}`);
      return shortenedURL.originalURL;

    } catch (error) {
      Log("frontend", "error", "utils", `Failed to get original URL: ${error.message}`);
      throw error;
    }
  }

  // Record click
  recordClick(shortCode, source = "direct_access", location = "Unknown") {
    try {
      const clickRecord = {
        timestamp: new Date().toISOString(),
        source,
        location
      };

      if (!this.clickData[shortCode]) {
        this.clickData[shortCode] = [];
      }

      this.clickData[shortCode].push(clickRecord);

      // Update click count
      const shortenedURL = this.shortenedUrls.find(url => url.shortCode === shortCode);
      if (shortenedURL) {
        shortenedURL.clickCount++;
        this.saveToStorage();
      }

      Log("frontend", "info", "utils", `Click recorded for ${shortCode} from ${source}`);
    } catch (error) {
      Log("frontend", "error", "utils", `Failed to record click: ${error.message}`);
    }
  }

  // Get all shortened URLs (active and expired)
  getAllShortenedURLs() {
    Log("frontend", "info", "utils", "Retrieving all shortened URLs");
    return [...this.shortenedUrls];
  }

  // Get click data for a short code
  getClickData(shortCode) {
    Log("frontend", "info", "utils", `Retrieving click data for: ${shortCode}`);
    return this.clickData[shortCode] || [];
  }

  // Get statistics (includes active and expired URLs)
  getStatistics() {
    const allUrls = [...this.shortenedUrls];
    const totalClicks = allUrls.reduce((sum, url) => sum + url.clickCount, 0);
    
    Log("frontend", "info", "utils", `Statistics retrieved: ${allUrls.length} total URLs, ${totalClicks} total clicks`);
    
    return {
      totalUrls: allUrls.length,
      totalClicks,
      urls: allUrls.map(url => ({
        ...url,
        clickData: this.getClickData(url.shortCode)
      }))
    };
  }
}

export default new URLService();
