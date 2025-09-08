# Design Document - URL Shortener Web App

## Architectural Overview

### Application Architecture
The URL Shortener application follows a **client-side React architecture** with the following key components:

1. **Frontend Layer**: React-based single-page application
2. **Service Layer**: URL management and data persistence
3. **Logging Layer**: Custom logging middleware integration
4. **Storage Layer**: Browser LocalStorage for data persistence

### Technology Stack

#### Core Technologies
- **React 18.2.0**: Modern React with hooks and functional components
- **Material-UI 5.14.20**: Complete UI component library
- **React Router 6.20.1**: Client-side routing and navigation
- **Axios 1.6.0**: HTTP client for API communications

#### Development Tools
- **Create React App**: Development environment and build tools
- **ES6+ JavaScript**: Modern JavaScript features
- **CSS-in-JS**: Material-UI styling approach

## Data Modeling

### Client-Side Data Structure

#### URL Entity
```javascript
{
  id: string,                    // Unique identifier
  originalURL: string,           // Original long URL
  shortCode: string,             // Generated or custom short code
  shortURL: string,              // Complete short URL
  createdAt: string,             // ISO timestamp
  expiresAt: string,             // ISO timestamp
  validityMinutes: number,       // Validity period in minutes
  clickCount: number,            // Total click count
  isActive: boolean              // Active status
}
```

#### Click Data Entity
```javascript
{
  timestamp: string,             // ISO timestamp
  source: string,                // Click source (direct_access, etc.)
  location: string               // Geographic location
}
```

### Data Persistence Strategy

#### LocalStorage Implementation
- **Key**: `shortenedUrls` - Array of URL entities
- **Key**: `clickData` - Object mapping shortCode to click arrays
- **Serialization**: JSON.stringify/parse for data conversion
- **Error Handling**: Graceful fallback for storage failures

## Component Architecture

### Page Components

#### URLShortenerPage
- **Purpose**: Main URL shortening interface
- **Features**: Multi-URL input, validation, results display
- **State Management**: Local component state with React hooks
- **Validation**: Client-side validation before processing

#### StatisticsPage
- **Purpose**: Analytics and reporting interface
- **Features**: Summary cards, detailed URL statistics, click history
- **Data Display**: Accordion-based expandable sections
- **Real-time Updates**: Dynamic data loading from service

#### RedirectPage
- **Purpose**: URL redirection handler
- **Features**: Automatic redirection, click tracking, error handling
- **Routing**: Dynamic route handling with React Router
- **User Experience**: Loading states and error messages

## Routing Strategy

### Client-Side Routing Implementation

#### Route Structure
```
/ (root)                     URLShortenerPage
/statistics                  StatisticsPage
/:shortCode (dynamic)        RedirectPage
```

#### URL Handling & Redirection
1. **Dynamic Routes**: React Router handles `/:shortCode` patterns
2. **Redirection Logic**: RedirectPage component manages redirection
3. **Click Tracking**: Automatic click recording on access
4. **Error Handling**: Graceful handling of invalid/expired URLs

## Logging Integration

### Logging Middleware Usage

#### Frontend Logging Patterns
```javascript
// Page-level logging
Log("frontend", "info", "page", "Page loaded");

// Component-level logging
Log("frontend", "info", "component", "User interaction");

// API-level logging
Log("frontend", "info", "utils", "Service operation");

// Error logging
Log("frontend", "error", "component", "Error occurred");
```

## Key Design Decisions

### 1. Client-Side Architecture
**Decision**: Pure client-side application with LocalStorage
**Rationale**: 
- Meets requirement for no backend authentication
- Simplifies deployment and development
- Provides immediate data persistence
- Reduces server dependencies

### 2. Material-UI Framework
**Decision**: Exclusive use of Material-UI components
**Rationale**:
- Meets mandatory styling framework requirement
- Provides consistent, professional appearance
- Offers comprehensive component library
- Ensures responsive design out-of-the-box

### 3. React Hooks Pattern
**Decision**: Functional components with hooks
**Rationale**:
- Modern React best practices
- Simplified state management
- Better performance optimization
- Easier testing and maintenance

## Error Handling Strategy

### Client-Side Validation
- **URL Format**: Comprehensive URL validation
- **Short Code Format**: Alphanumeric validation with length limits
- **Validity Period**: Positive integer validation
- **Uniqueness**: Duplicate detection and prevention

### User Experience
- **Clear Error Messages**: User-friendly error descriptions
- **Graceful Degradation**: Fallback behaviors for failures
- **Loading States**: Visual feedback during operations
- **Success Confirmations**: Positive feedback for successful operations

## Assumptions Made

### Technical Assumptions
1. **Browser Compatibility**: Modern browsers with LocalStorage support
2. **JavaScript Enabled**: JavaScript must be enabled
3. **LocalStorage Available**: Browser supports LocalStorage
4. **React Router**: Client-side routing works correctly

### Business Assumptions
1. **No Authentication**: Users are pre-authorized as specified
2. **Client-Side Only**: No backend server requirements
3. **Local Data**: Data persistence only on user device
4. **Single User**: Application designed for single-user scenarios

---

This design document outlines the architectural decisions, technical implementation, and design rationale for the URL Shortener Web App, ensuring compliance with all specified requirements while maintaining high code quality and user experience standards.
