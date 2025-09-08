# URL Shortener Web App

A comprehensive React-based URL Shortener application with integrated logging middleware, built for Afford Medical Technologies Private Limited.

## Features

### Core Functionality
-  **URL Shortening**: Shorten up to 5 URLs concurrently
-  **Custom Short Codes**: Optional custom short codes with validation
-  **Validity Periods**: Configurable expiry times (default: 30 minutes)
-  **Client-Side Routing**: Automatic redirection for shortened URLs
-  **Statistics Tracking**: Comprehensive click analytics and reporting

### Technical Features
-  **Material-UI Design**: Modern, responsive UI using Material-UI components
-  **Logging Integration**: Extensive use of custom logging middleware
-  **Client-Side Storage**: LocalStorage for data persistence
-  **Error Handling**: Robust client-side validation and error management
-  **Responsive Design**: Mobile-friendly interface

## Project Structure

```
URL-Shortener-App/
 public/
    index.html              # HTML template
 src/
    logger.js               # Logging middleware
    index.js                # React entry point
    App.js                  # Main application component
    pages/
       URLShortenerPage.js # URL shortening interface
       StatisticsPage.js   # Analytics and statistics
       RedirectPage.js     # URL redirection handler
    services/
        urlService.js       # URL management service
 package.json                # Dependencies and scripts
 README.md                   # This file
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation
```bash
# Install dependencies
npm install

# Start the development server
npm start
```

The application will run on `http://localhost:3000`

## Usage

### URL Shortener Page
- **Shorten URLs**: Enter up to 5 URLs to shorten simultaneously
- **Custom Validity**: Set custom expiry times in minutes (default: 30)
- **Custom Short Codes**: Provide optional custom short codes
- **Validation**: Client-side validation for URLs and parameters
- **Results**: View shortened URLs with expiry information

### Statistics Page
- **Overview**: Total URLs, clicks, active/expired counts
- **Detailed Analytics**: Individual URL statistics and click history
- **Click Tracking**: Timestamp, source, and location data
- **Export**: Copy shortened URLs to clipboard

### URL Redirection
- **Automatic Redirect**: Access shortened URLs via `http://localhost:3000/{shortCode}`
- **Click Tracking**: Automatic recording of access attempts
- **Error Handling**: Graceful handling of expired or invalid URLs

## Logging Integration

The application extensively uses the custom logging middleware:

### Frontend Logging Examples
```javascript
// Page navigation
Log("frontend", "info", "page", "URL Shortener page loaded");

// Component interactions
Log("frontend", "info", "component", "URL input field added");

// API operations
Log("frontend", "info", "utils", "URL shortened successfully");

// Error handling
Log("frontend", "error", "component", "Validation failed");
```

### Log Levels Used
- **debug**: Detailed troubleshooting information
- **info**: Normal operations and user interactions
- **warn**: Potential issues and validation failures
- **error**: Error conditions and failures
- **fatal**: Critical system failures

### Packages Used
- **component**: React component interactions
- **page**: Page navigation and routing
- **api**: Service layer operations
- **state**: Application state management

## API Specification Compliance

### Valid Stacks
- `frontend` (primary)
- `backend` (for logging middleware)

### Valid Levels
- `debug`, `info`, `warn`, `error`, `fatal`

### Valid Packages
- **Frontend**: `component`, `page`, `api`, `state`, `style`, `hook`
- **Shared**: `auth`, `config`, `middleware`, `utils`

## Data Management

### Client-Side Storage
- **LocalStorage**: Persistent storage for URLs and click data
- **Session Management**: Automatic cleanup of expired URLs
- **Data Validation**: Comprehensive input validation

### URL Management
- **Uniqueness**: Automatic short code generation with collision detection
- **Expiry**: Automatic expiration based on validity periods
- **Click Tracking**: Detailed analytics for each shortened URL

## Error Handling

### Client-Side Validation
- URL format validation
- Short code format validation (alphanumeric, 3-20 characters)
- Validity period validation (positive integers)
- Duplicate short code detection

### User Experience
- Clear error messages
- Graceful fallbacks
- Loading states
- Success confirmations

## Design & UI

### Material-UI Components
- **Typography**: Consistent text styling
- **Cards**: Organized content presentation
- **Tables**: Structured data display
- **Alerts**: User feedback and notifications
- **Buttons**: Interactive elements
- **Icons**: Visual indicators

### Responsive Design
- Mobile-first approach
- Flexible grid layouts
- Adaptive typography
- Touch-friendly interactions

## Development

### Available Scripts
```bash
npm start          # Start development server
npm build          # Build for production
npm test           # Run tests
npm eject          # Eject from Create React App
```

### Code Quality
- ES6+ JavaScript
- React Hooks
- Functional components
- Consistent naming conventions
- Comprehensive error handling

## Requirements Compliance

###  Mandatory Requirements
- **Logging Integration**: Extensive use of custom logging middleware
- **React Application**: Built with React and modern hooks
- **No Authentication**: Pre-authorized access assumption
- **Unique Short Links**: Automatic uniqueness management
- **Default Validity**: 30-minute default expiry
- **Custom Shortcodes**: Optional with validation
- **Client-Side Routing**: React Router for redirection
- **Error Handling**: Robust client-side validation
- **Localhost:3000**: Runs on specified port
- **Material-UI**: Exclusive use of Material-UI components

###  Additional Features
- **Concurrent URL Processing**: Up to 5 URLs at once
- **Comprehensive Statistics**: Detailed analytics
- **Click Tracking**: Source and location data
- **Responsive Design**: Mobile-friendly interface
- **Data Persistence**: LocalStorage integration

## Contact

**Afford Medical Technologies Private Limited**
- Address: B 230 2nd Main Road, Sainikpuri, Hyderabad-500094, Telangana, INDIA
- Phone: 91-40-27117068/27116133
- Web: www.affordmed.com
- E-mail: contact@affordmed.com
- CIN: U72200TG2007PTC056067
- URN: UDYAM-TS-20-0013532

---

**Technology, Innovation & Affordability** - AFFORDMED
