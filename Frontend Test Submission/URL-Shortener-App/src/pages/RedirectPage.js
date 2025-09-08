import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  Alert,
  Button,
  Card,
  CardContent
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { Log } from "../logger";
import urlService from "../services/urlService";

const RedirectPage = () => {
  const { shortCode } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [originalURL, setOriginalURL] = useState("");

  useEffect(() => {
    handleRedirect();
  }, [shortCode]);

  const handleRedirect = async () => {
    try {
      setLoading(true);
      Log("frontend", "info", "page", `Redirect page accessed for short code: ${shortCode}`);

      if (!shortCode) {
        setError("Invalid short code");
        Log("frontend", "error", "page", "No short code provided");
        return;
      }

      // Get original URL
      const url = await urlService.getOriginalURL(shortCode);
      setOriginalURL(url);

      Log("frontend", "info", "page", `Redirecting to: ${url}`);

      // Redirect after a short delay
      setTimeout(() => {
        window.location.href = url;
      }, 2000);

    } catch (error) {
      setError(error.message);
      Log("frontend", "error", "page", `Redirect failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        minHeight="60vh"
        textAlign="center"
      >
        <CircularProgress size={60} sx={{ mb: 3 }} />
        <Typography variant="h6" gutterBottom>
          Redirecting...
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Please wait while we redirect you to the original URL
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        minHeight="60vh"
        textAlign="center"
        maxWidth="600px"
        mx="auto"
      >
        <Alert severity="error" sx={{ mb: 3, width: "100%" }}>
          <Typography variant="h6" gutterBottom>
            Redirect Failed
          </Typography>
          <Typography variant="body2">
            {error}
          </Typography>
        </Alert>

        <Card sx={{ width: "100%", mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              What happened?
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              The short code "{shortCode}" could not be found or has expired.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              This could happen if:
            </Typography>
            <ul style={{ textAlign: "left", marginTop: "8px" }}>
              <li>The short code was mistyped</li>
              <li>The shortened URL has expired</li>
              <li>The shortened URL was deleted</li>
            </ul>
          </CardContent>
        </Card>

        <Box sx={{ display: "flex", gap: 2 }}>
          <Button
            variant="contained"
            component={RouterLink}
            to="/"
          >
            Create New Short URL
          </Button>
          <Button
            variant="outlined"
            component={RouterLink}
            to="/statistics"
          >
            View Statistics
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      minHeight="60vh"
      textAlign="center"
      maxWidth="600px"
      mx="auto"
    >
      <Paper elevation={3} sx={{ p: 4, width: "100%" }}>
        <Typography variant="h5" gutterBottom color="primary">
          Redirecting to Original URL
        </Typography>
        
        <Typography variant="body1" paragraph>
          You are being redirected to:
        </Typography>
        
        <Typography 
          variant="body1" 
          sx={{ 
            fontFamily: "monospace", 
            backgroundColor: "#f5f5f5", 
            p: 2, 
            borderRadius: 1,
            wordBreak: "break-all",
            mb: 3
          }}
        >
          {originalURL}
        </Typography>

        <Typography variant="body2" color="text.secondary" paragraph>
          If you are not redirected automatically, click the button below:
        </Typography>

        <Button
          variant="contained"
          size="large"
          onClick={() => window.location.href = originalURL}
          sx={{ mb: 2 }}
        >
          Go to Original URL
        </Button>

        <Typography variant="caption" display="block" color="text.secondary">
          Redirect will happen automatically in a few seconds...
        </Typography>
      </Paper>
    </Box>
  );
};

export default RedirectPage;
