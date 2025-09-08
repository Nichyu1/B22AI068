import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  Divider,
  Alert
} from "@mui/material";
import {
  ContentCopy,
  ExpandMore,
  Link as LinkIcon,
  Visibility,
  AccessTime,
  LocationOn
} from "@mui/icons-material";
import { Log } from "../logger";
import urlService from "../services/urlService";

const StatisticsPage = () => {
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadStatistics();
    Log("frontend", "info", "page", "Statistics page loaded");
  }, []);

  const loadStatistics = () => {
    try {
      setLoading(true);
      const stats = urlService.getStatistics();
      setStatistics(stats);
      Log("frontend", "info", "component", `Statistics loaded: ${stats.totalUrls} URLs, ${stats.totalClicks} clicks`);
    } catch (error) {
      setError("Failed to load statistics");
      Log("frontend", "error", "component", `Failed to load statistics: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const isExpired = (expiresAt) => {
    return new Date() > new Date(expiresAt);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Loading statistics...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ mb: 4 }}>
        URL Statistics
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

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <LinkIcon color="primary" sx={{ mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Total URLs
                  </Typography>
                  <Typography variant="h4">
                    {statistics?.totalUrls || 0}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <Visibility color="secondary" sx={{ mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Total Clicks
                  </Typography>
                  <Typography variant="h4">
                    {statistics?.totalClicks || 0}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <AccessTime color="success" sx={{ mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Active URLs
                  </Typography>
                  <Typography variant="h4">
                    {statistics?.urls?.filter(url => !isExpired(url.expiresAt)).length || 0}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <LocationOn color="warning" sx={{ mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Expired URLs
                  </Typography>
                  <Typography variant="h4">
                    {statistics?.urls?.filter(url => isExpired(url.expiresAt)).length || 0}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* URLs List */}
      <Paper elevation={3} sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          All Shortened URLs
        </Typography>
        
        {!statistics?.urls?.length ? (
          <Alert severity="info">
            No shortened URLs found. Create some URLs to see statistics here.
          </Alert>
        ) : (
          <Box>
            {statistics.urls.map((url, index) => (
              <Accordion key={url.id} sx={{ mb: 2 }}>
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Box sx={{ display: "flex", alignItems: "center", width: "100%" }}>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                        {url.shortURL}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ wordBreak: "break-all" }}>
                        {url.originalURL}
                      </Typography>
                    </Box>
                    <Box sx={{ display: "flex", gap: 1, mr: 2 }}>
                      <Chip 
                        label={`${url.clickCount} clicks`}
                        color="primary"
                        size="small"
                      />
                      <Chip 
                        label={isExpired(url.expiresAt) ? "Expired" : "Active"}
                        color={isExpired(url.expiresAt) ? "error" : "success"}
                        size="small"
                      />
                    </Box>
                    <Tooltip title="Copy short URL">
                      <IconButton 
                        size="small" 
                        onClick={(e) => {
                          e.stopPropagation();
                          copyToClipboard(url.shortURL);
                        }}
                      >
                        <ContentCopy />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </AccordionSummary>
                
                <AccordionDetails>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" gutterBottom>
                        URL Details
                      </Typography>
                      <TableContainer>
                        <Table size="small">
                          <TableBody>
                            <TableRow>
                              <TableCell><strong>Short Code:</strong></TableCell>
                              <TableCell>{url.shortCode}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell><strong>Created:</strong></TableCell>
                              <TableCell>{formatDate(url.createdAt)}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell><strong>Expires:</strong></TableCell>
                              <TableCell>{formatDate(url.expiresAt)}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell><strong>Validity:</strong></TableCell>
                              <TableCell>{url.validityMinutes} minutes</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell><strong>Total Clicks:</strong></TableCell>
                              <TableCell>{url.clickCount}</TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" gutterBottom>
                        Click History
                      </Typography>
                      {url.clickData?.length > 0 ? (
                        <List dense>
                          {url.clickData.slice(-10).reverse().map((click, clickIndex) => (
                            <React.Fragment key={clickIndex}>
                              <ListItem>
                                <ListItemText
                                  primary={formatDate(click.timestamp)}
                                  secondary={
                                    <Box>
                                      <Typography variant="body2" color="text.secondary">
                                        Source: {click.source}
                                      </Typography>
                                      <Typography variant="body2" color="text.secondary">
                                        Location: {click.location}
                                      </Typography>
                                    </Box>
                                  }
                                />
                              </ListItem>
                              {clickIndex < url.clickData.slice(-10).length - 1 && <Divider />}
                            </React.Fragment>
                          ))}
                          {url.clickData.length > 10 && (
                            <ListItem>
                              <ListItemText
                                primary={`... and ${url.clickData.length - 10} more clicks`}
                                primaryTypographyProps={{ color: "text.secondary", fontStyle: "italic" }}
                              />
                            </ListItem>
                          )}
                        </List>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          No clicks recorded yet
                        </Typography>
                      )}
                    </Grid>
                  </Grid>
                </AccordionDetails>
              </Accordion>
            ))}
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default StatisticsPage;
