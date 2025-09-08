import React from "react";
import { Routes, Route } from "react-router-dom";
import { Box, AppBar, Toolbar, Typography, Container } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { Link, Button } from "@mui/material";
import { Log } from "./logger";

// Import pages
import URLShortenerPage from "./pages/URLShortenerPage";
import StatisticsPage from "./pages/StatisticsPage";
import RedirectPage from "./pages/RedirectPage";

function App() {
  // Log app initialization
  React.useEffect(() => {
    Log("frontend", "info", "component", "URL Shortener App initialized");
  }, []);

  return (
    <Box sx={{ flexGrow: 1 }}>
      {/* Header */}
      <AppBar position="static" sx={{ backgroundColor: "#1976d2" }}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, color: "white" }}>
            AFFORDMED URL Shortener
          </Typography>
          <Button color="inherit" component={RouterLink} to="/">
            Shorten URLs
          </Button>
          <Button color="inherit" component={RouterLink} to="/statistics">
            Statistics
          </Button>
        </Toolbar>
      </AppBar>

      {/* Main Content */}
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Routes>
          <Route path="/" element={<URLShortenerPage />} />
          <Route path="/statistics" element={<StatisticsPage />} />
          <Route path="/:shortCode" element={<RedirectPage />} />
        </Routes>
      </Container>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          py: 3,
          px: 2,
          mt: "auto",
          backgroundColor: "#f5f5f5",
          borderTop: "1px solid #e0e0e0",
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="body2" color="text.secondary" align="center">
            Technology, Innovation & Affordability
          </Typography>
          <Typography variant="body2" color="text.secondary" align="center">
            Afford Medical Technologies Private Limited
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}

export default App;
