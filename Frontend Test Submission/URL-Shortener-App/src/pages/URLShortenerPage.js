import React, { useState } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Chip,
  Divider,
  IconButton,
  Tooltip
} from "@mui/material";
import {
  ContentCopy,
  Link as LinkIcon,
  Add,
  Delete
} from "@mui/icons-material";
import { Log } from "../logger";
import urlService from "../services/urlService";

const URLShortenerPage = () => {
  const [urls, setUrls] = useState([
    { id: 1, originalURL: "", validityMinutes: 30, customShortCode: "" }
  ]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  React.useEffect(() => {
    Log("frontend", "info", "page", "URL Shortener page loaded");
  }, []);

  // Add new URL input
  const addUrlInput = () => {
    if (urls.length >= 5) {
      Log("frontend", "warn", "component", "Maximum 5 URLs limit reached");
      setError("Maximum 5 URLs can be shortened at once");
      return;
    }

    const newId = Math.max(...urls.map(u => u.id)) + 1;
    setUrls([...urls, { 
      id: newId, 
      originalURL: "", 
      validityMinutes: 30, 
      customShortCode: "" 
    }]);
    
    Log("frontend", "info", "component", `Added new URL input field (ID: ${newId})`);
  };

  // Remove URL input
  const removeUrlInput = (id) => {
    setUrls(urls.filter(url => url.id !== id));
    Log("frontend", "info", "component", `Removed URL input field (ID: ${id})`);
  };

  // Update URL input
  const updateUrl = (id, field, value) => {
    setUrls(urls.map(url => 
      url.id === id ? { ...url, [field]: value } : url
    ));
  };

  // Validate inputs
  const validateInputs = () => {
    const errors = [];

    urls.forEach((url, index) => {
      if (!url.originalURL.trim()) {
        errors.push(`URL ${index + 1}: Original URL is required`);
      } else {
        try {
          new URL(url.originalURL);
        } catch {
          errors.push(`URL ${index + 1}: Invalid URL format`);
        }
      }

      if (url.validityMinutes && (!Number.isInteger(Number(url.validityMinutes)) || Number(url.validityMinutes) <= 0)) {
        errors.push(`URL ${index + 1}: Validity must be a positive integer`);
      }

      if (url.customShortCode && !/^[a-zA-Z0-9]+$/.test(url.customShortCode)) {
        errors.push(`URL ${index + 1}: Custom short code must be alphanumeric`);
      }
    });

    return errors;
  };

  // Handle form submission
  const handleSubmit = async () => {
    try {
      setError("");
      setSuccess("");
      setLoading(true);

      Log("frontend", "info", "component", "Starting URL shortening process");

      // Validate inputs
      const validationErrors = validateInputs();
      if (validationErrors.length > 0) {
        setError(validationErrors.join(", "));
        Log("frontend", "error", "component", `Validation errors: ${validationErrors.join(", ")}`);
        return;
      }

      // Process each URL
      const newResults = [];
      for (const url of urls) {
        if (url.originalURL.trim()) {
          try {
            const result = await urlService.shortenURL(
              url.originalURL.trim(),
              Number(url.validityMinutes) || 30,
              url.customShortCode.trim() || null
            );
            newResults.push(result);
            Log("frontend", "info", "component", `URL shortened successfully: ${result.shortCode}`);
          } catch (error) {
            Log("frontend", "error", "component", `Failed to shorten URL: ${error.message}`);
            newResults.push({
              error: error.message,
              originalURL: url.originalURL,
              id: url.id
            });
          }
        }
      }

      setResults(newResults);
      setSuccess(`${newResults.filter(r => !r.error).length} URL(s) shortened successfully`);
      
      // Reset form
      setUrls([{ id: 1, originalURL: "", validityMinutes: 30, customShortCode: "" }]);

    } catch (error) {
      setError("An unexpected error occurred");
      Log("frontend", "error", "component", `Unexpected error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Copy to clipboard
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      Log("frontend", "info", "component", "URL copied to clipboard");
      setSuccess("URL copied to clipboard!");
      setTimeout(() => setSuccess(""), 2000);
    }).catch(() => {
      Log("frontend", "error", "component", "Failed to copy to clipboard");
      setError("Failed to copy to clipboard");
    });
  };

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ mb: 4 }}>
        URL Shortener
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess("")}>
          {success}
        </Alert>
      )}

      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Shorten URLs
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          You can shorten up to 5 URLs at once. Each URL can have a custom validity period and optional custom short code.
        </Typography>

        {urls.map((url, index) => (
          <Card key={url.id} sx={{ mb: 2, border: "1px solid #e0e0e0" }}>
            <CardContent>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Original URL"
                    value={url.originalURL}
                    onChange={(e) => updateUrl(url.id, "originalURL", e.target.value)}
                    placeholder="https://example.com"
                    variant="outlined"
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={2}>
                  <TextField
                    fullWidth
                    label="Validity (minutes)"
                    type="number"
                    value={url.validityMinutes}
                    onChange={(e) => updateUrl(url.id, "validityMinutes", e.target.value)}
                    variant="outlined"
                    size="small"
                    inputProps={{ min: 1 }}
                  />
                </Grid>
                <Grid item xs={12} sm={3}>
                  <TextField
                    fullWidth
                    label="Custom Short Code (optional)"
                    value={url.customShortCode}
                    onChange={(e) => updateUrl(url.id, "customShortCode", e.target.value)}
                    placeholder="mycode"
                    variant="outlined"
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={1}>
                  {urls.length > 1 && (
                    <Tooltip title="Remove URL">
                      <IconButton 
                        color="error" 
                        onClick={() => removeUrlInput(url.id)}
                        size="small"
                      >
                        <Delete />
                      </IconButton>
                    </Tooltip>
                  )}
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        ))}

        <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
          <Button
            variant="outlined"
            startIcon={<Add />}
            onClick={addUrlInput}
            disabled={urls.length >= 5}
          >
            Add URL
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={loading || urls.every(url => !url.originalURL.trim())}
            startIcon={loading ? <CircularProgress size={20} /> : <LinkIcon />}
          >
            {loading ? "Shortening..." : "Shorten URLs"}
          </Button>
        </Box>
      </Paper>

      {/* Results */}
      {results.length > 0 && (
        <Paper elevation={3} sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Results
          </Typography>
          <Divider sx={{ mb: 2 }} />
          
          {results.map((result, index) => (
            <Card key={index} sx={{ mb: 2, border: "1px solid #e0e0e0" }}>
              <CardContent>
                {result.error ? (
                  <Alert severity="error">
                    <Typography variant="body2">
                      <strong>Error:</strong> {result.error}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      <strong>URL:</strong> {result.originalURL}
                    </Typography>
                  </Alert>
                ) : (
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Original URL:
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2, wordBreak: "break-all" }}>
                      {result.originalURL}
                    </Typography>
                    
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        Short URL:
                      </Typography>
                      <Typography variant="body1" sx={{ fontFamily: "monospace" }}>
                        {result.shortURL}
                      </Typography>
                      <Tooltip title="Copy to clipboard">
                        <IconButton 
                          size="small" 
                          onClick={() => copyToClipboard(result.shortURL)}
                        >
                          <ContentCopy />
                        </IconButton>
                      </Tooltip>
                    </Box>
                    
                    <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                      <Chip 
                        label={`Expires: ${new Date(result.expiresAt).toLocaleString()}`}
                        color="primary"
                        size="small"
                      />
                      <Chip 
                        label={`Validity: ${result.validityMinutes} minutes`}
                        color="secondary"
                        size="small"
                      />
                      <Chip 
                        label={`Short Code: ${result.shortCode}`}
                        variant="outlined"
                        size="small"
                      />
                    </Box>
                  </Box>
                )}
              </CardContent>
            </Card>
          ))}
        </Paper>
      )}
    </Box>
  );
};

export default URLShortenerPage;
