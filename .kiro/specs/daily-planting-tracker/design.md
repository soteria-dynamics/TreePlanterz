# Design Document: Daily Planting Tracker

## Overview

The Daily Planting Tracker is a full-stack web application consisting of a React/Next.js frontend and a RESTful backend API with PostgreSQL database. The system enables tree planters to efficiently log daily planting activities with multiple species, track fertilizer usage, and view performance on a leaderboard. The application emphasizes speed of data entry, clear visual design with nature-themed aesthetics, and motivational elements through inspirational quotes.

### Key Design Principles

1. **Speed First**: Minimize clicks and page loads to enable sub-2-minute data entry
2. **Progressive Disclosure**: Show fertilizer price field only when needed
3. **Immediate Feedback**: Real-time validation and leaderboard updates
4. **Mobile-First**: Responsive design optimized for field use on mobile devices
5. **Separation of Concerns**: Clear boundaries between frontend, backend, and data layers

## Architecture

### System Components

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                             │
│                    (React/Next.js)                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Entry Form   │  │ Leaderboard  │  │ Quote Display│      │
│  │ Component    │  │ Component    │  │ Component    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                    HTTPS/JSON REST API
                            │
┌─────────────────────────────────────────────────────────────┐
│                      Backend API                             │
│                    (Node.js/Express)                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Entry        │  │ Leaderboard  │  │ Quote        │      │
│  │ Controller   │  │ Controller   │  │ Controller   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Auth         │  │ Validation   │  │ Species      │      │
│  │ Middleware   │  │ Service      │  │ Service      │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                      SQL Queries
                            │
┌─────────────────────────────────────────────────────────────┐
│                   PostgreSQL Database                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ planters     │  │ entries      │  │ species      │      │
│  │ table        │  │ table        │  │ table        │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────┐                                           │
│  │ quotes       │                                           │
│  │ table        │                                           │
│  └──────────────┘                                           │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack

- **Frontend**: React 18+ with Next.js 14+ (App Router)
- **Backend**: Node.js with Express.js
- **Database**: PostgreSQL 14+
- **Authentication**: JWT tokens with HTTP-only cookies
- **Deployment**: Vercel (frontend) + Railway/Render (backend + database)
- **SSL**: Automatic HTTPS via deployment platform

## Components and Interfaces

### Frontend Components

#### 1. EntryForm Component

**Purpose**: Main form for logging daily planting activities

**State Management**:
```typescript
// Default species: white pine, black spruce, white spruce, douglas fir, larch
interface SpeciesEntry {
  id: string;  // UUID for React key
  speciesName: string;
  quantity: number;
  bagupNumber: string;
  seedLot?: string;
  useFertilizer: boolean;
  fertilizerPrice?: number;
}

interface FormState {
  blockNumber: string;
  shift: number;
  speciesEntries: SpeciesEntry[];
  errors: Record<string, string>;
}
```

**Key Methods**:
- `addSpeciesEntry()`: Adds new empty species entry to form
- `removeSpeciesEntry(id)`: Removes species entry by ID
- `updateSpeciesEntry(id, field, value)`: Updates specific field in species entry
- `validateForm()`: Validates all required fields before submission
- `submitEntry()`: Sends validated data to backend API

**Validation Rules**:
- Block number: required, non-empty string
- Species name: required for each entry, non-empty string
- Quantity: required, positive integer
- Bagup number: required, non-empty string
- Fertilizer price: required if useFertilizer is true, positive number

#### 2. Leaderboard Component

**Purpose**: Displays ranked planters with filtering options

**State Management**:
```typescript
interface LeaderboardEntry {
  planterName: string;
  totalTrees: number;
  rank: number;
}

interface LeaderboardState {
  entries: LeaderboardEntry[];
  timePeriod: 'daily' | 'weekly' | 'monthly' | 'all-time';
  loading: boolean;
}
```

**Key Methods**:
- `fetchLeaderboard(timePeriod)`: Retrieves leaderboard data from API
- `setTimePeriod(period)`: Updates filter and refreshes data
- `subscribeToUpdates()`: Establishes real-time update connection (polling or WebSocket)

#### 3. QuoteDisplay Component

**Purpose**: Shows random inspirational quote

**State Management**:
```typescript
interface QuoteState {
  text: string;
  author?: string;
}
```

**Key Methods**:
- `fetchRandomQuote()`: Retrieves random quote from API on mount

### Backend API Endpoints

#### POST /api/entries

**Purpose**: Submit new planting entry

**Request Body**:
```typescript
{
  blockNumber: string;
  shift: number;
  speciesEntries: [
    {
      speciesName: string;
      quantity: number;
      bagupNumber: string;
      seedLot?: string;
      useFertilizer: boolean;
      fertilizerPrice?: number;
    }
  ]
}
```

**Response** (201 Created):
```typescript
{
  entryId: string;
  createdAt: string;
  message: "Entry created successfully"
}
```

**Error Response** (400 Bad Request):
```typescript
{
  error: string;
  validationErrors: Record<string, string>;
}
```

#### GET /api/leaderboard

**Purpose**: Retrieve leaderboard rankings

**Query Parameters**:
- `period`: 'daily' | 'weekly' | 'monthly' | 'all-time' (default: 'all-time')

**Response** (200 OK):
```typescript
{
  period: string;
  entries: [
    {
      planterName: string;
      totalTrees: number;
      rank: number;
    }
  ]
}
```

#### GET /api/quotes/random

**Purpose**: Retrieve random inspirational quote

**Response** (200 OK):
```typescript
{
  text: string;
  author?: string;
}
```

#### GET /api/species

**Purpose**: Retrieve list of available species

**Response** (200 OK):
```typescript
{
  species: string[];
}
```

#### POST /api/species

**Purpose**: Add custom species to database

**Request Body**:
```typescript
{
  name: string;
}
```

**Response** (201 Created):
```typescript
{
  id: string;
  name: string;
}
```

### Authentication Middleware

**Purpose**: Verify planter identity before allowing data operations

**Implementation**:
- JWT tokens stored in HTTP-only cookies
- Middleware validates token on protected routes
- Token payload contains planter ID and current shift
- Expired tokens return 401 Unauthorized

**Protected Routes**:
- POST /api/entries
- POST /api/species

**Public Routes**:
- GET /api/leaderboard
- GET /api/quotes/random
- GET /api/species

## Data Models

### Database Schema

#### planters Table

```sql
CREATE TABLE planters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  current_shift INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_planters_email ON planters(email);
```

#### entries Table

```sql
CREATE TABLE entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  planter_id UUID NOT NULL REFERENCES planters(id) ON DELETE CASCADE,
  block_number VARCHAR(100) NOT NULL,
  shift INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_planter FOREIGN KEY (planter_id) REFERENCES planters(id)
);

CREATE INDEX idx_entries_planter ON entries(planter_id);
CREATE INDEX idx_entries_created_at ON entries(created_at);
CREATE INDEX idx_entries_shift ON entries(shift);
```

#### species_entries Table

```sql
CREATE TABLE species_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id UUID NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
  species_name VARCHAR(255) NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  bagup_number VARCHAR(100) NOT NULL,
  seed_lot VARCHAR(100),
  use_fertilizer BOOLEAN NOT NULL DEFAULT FALSE,
  fertilizer_price DECIMAL(10, 2) CHECK (fertilizer_price IS NULL OR fertilizer_price >= 0),
  CONSTRAINT fk_entry FOREIGN KEY (entry_id) REFERENCES entries(id)
);

CREATE INDEX idx_species_entries_entry ON species_entries(entry_id);
CREATE INDEX idx_species_entries_species ON species_entries(species_name);
```

#### species Table

```sql
CREATE TABLE species (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) UNIQUE NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_species_name ON species(name);

-- Insert default species
INSERT INTO species (name, is_default) VALUES 
  ('white pine', TRUE),
  ('black spruce', TRUE),
  ('white spruce', TRUE),
  ('douglas fir', TRUE),
  ('larch', TRUE);
```

#### quotes Table

```sql
CREATE TABLE quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  text TEXT NOT NULL,
  author VARCHAR(255),
  category VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_quotes_category ON quotes(category);
```

### Data Validation Rules

**Entry Validation**:
- Block number: non-empty string, max 100 characters
- Shift: positive integer
- Must have at least one species entry

**Species Entry Validation**:
- Species name: non-empty string, max 255 characters
- Quantity: positive integer
- Bagup number: non-empty string, max 100 characters
- Seed lot: optional, max 100 characters if provided
- Fertilizer price: required if use_fertilizer is true, must be non-negative decimal

**Planter Validation**:
- Name: non-empty string, max 255 characters
- Email: valid email format, unique across system
- Password: minimum 8 characters (hashed before storage)

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property 1: Multiple Species Entry Acceptance

*For any* valid planting entry with 5 or more species entries, where each species entry contains a non-empty species name, positive quantity, and non-empty bagup number, the system should accept and store all species entries.

**Validates: Requirements 1.1, 1.2**

### Property 2: Input Validation Rejects Invalid Data

*For any* planting entry that is missing required fields (block number, species name, quantity, or bagup number) or contains invalid values (empty strings, negative quantities, null required fields), the system should reject the entry and return descriptive validation errors.

**Validates: Requirements 1.5, 3.1, 3.4, 8.3**

### Property 3: Valid Entry Acceptance

*For any* planting entry with all required fields (block number, at least one species with name/quantity/bagup) and optionally including seed lot, the system should accept the entry and store it successfully.

**Validates: Requirements 3.3, 3.5**

### Property 4: Fertilizer Data Persistence

*For any* species entry, if fertilizer is used (useFertilizer is true) then both the boolean and price should be stored, and if fertilizer is not used (useFertilizer is false) then the boolean should be stored as false and price should be null or absent.

**Validates: Requirements 2.4, 2.5**

### Property 5: Complete Data Storage

*For any* valid planting entry that is successfully submitted, the stored database record should contain all submitted fields: timestamp, shift number, block number, and for each species entry: species name, quantity, bagup number, seed lot (if provided), and fertilizer information.

**Validates: Requirements 8.1, 8.2**

### Property 6: Shift Association Integrity

*For any* planting entry submitted with a specific shift number, the stored entry should be associated with that exact shift number.

**Validates: Requirements 4.3**

### Property 7: Quote Random Selection Distribution

*For any* sequence of 1000 quote requests, if there are N quotes in the system, each quote should be selected at least once, demonstrating that the selection is random and not biased toward specific quotes.

**Validates: Requirements 5.5**

### Property 8: Leaderboard Ranking Correctness

*For any* set of planting entries across multiple planters, the leaderboard rankings should be ordered by total trees planted in descending order, where total trees is the sum of all quantities across all species entries for each planter.

**Validates: Requirements 6.4**

### Property 9: API Success Response Format

*For any* valid planting entry that is successfully stored, the API response should have status 201 and contain an entry identifier (UUID format) and success message.

**Validates: Requirements 8.5**

### Property 10: Authentication Requirement

*For any* request to protected endpoints (POST /api/entries, POST /api/species) without valid authentication credentials, the API should return a 401 Unauthorized response and reject the request.

**Validates: Requirements 9.1, 9.2, 9.3**

### Property 11: Entry Ownership Association

*For any* planting entry submitted by an authenticated planter, the stored entry should be associated with that planter's unique identifier, and querying entries for that planter should return the submitted entry.

**Validates: Requirements 9.4**

### Property 12: JSON Response Format

*For any* successful API request to any endpoint, the response should be valid JSON that can be parsed without errors.

**Validates: Requirements 10.5**

### Property 13: Malformed Request Error Handling

*For any* API request with malformed JSON, missing required fields, or invalid data types, the API should return a 400 Bad Request response with a descriptive error message explaining what was invalid.

**Validates: Requirements 10.6**

## Error Handling

### Frontend Error Handling

**Validation Errors**:
- Display inline error messages next to invalid fields
- Prevent form submission until all errors are resolved
- Clear error messages when user corrects the field
- Use red text and border styling for error states

**API Errors**:
- Display toast notifications for server errors
- Show specific error messages from API responses
- Provide retry mechanism for network failures
- Log errors to browser console for debugging

**Network Errors**:
- Detect offline state and display appropriate message
- Queue submissions for retry when connection restored
- Show loading states during API calls
- Timeout requests after 30 seconds

### Backend Error Handling

**Validation Errors** (400 Bad Request):
- Return structured error object with field-level errors
- Include error codes for programmatic handling
- Provide human-readable error messages

**Authentication Errors** (401 Unauthorized):
- Return clear message about authentication failure
- Do not expose sensitive information about why auth failed
- Log authentication attempts for security monitoring

**Database Errors** (500 Internal Server Error):
- Log full error details server-side
- Return generic error message to client
- Implement retry logic for transient database failures
- Use database transactions to maintain data integrity

**Not Found Errors** (404 Not Found):
- Return clear message about missing resource
- Suggest valid alternatives when applicable

### Error Response Format

All error responses follow this structure:

```typescript
{
  error: string;              // Human-readable error message
  code: string;               // Machine-readable error code
  validationErrors?: {        // Field-level validation errors
    [fieldName: string]: string;
  };
  timestamp: string;          // ISO 8601 timestamp
}
```

## Testing Strategy

### Dual Testing Approach

The testing strategy employs both unit tests and property-based tests to ensure comprehensive coverage:

- **Unit tests**: Verify specific examples, edge cases, and error conditions
- **Property tests**: Verify universal properties across all inputs using randomized test data

Both testing approaches are complementary and necessary. Unit tests catch concrete bugs in specific scenarios, while property tests verify general correctness across a wide range of inputs.

### Property-Based Testing Configuration

**Library Selection**:
- **Frontend**: Use `fast-check` library for React/TypeScript property-based testing
- **Backend**: Use `fast-check` library for Node.js/TypeScript property-based testing

**Test Configuration**:
- Each property test must run minimum 100 iterations
- Each test must reference its design document property using a comment tag
- Tag format: `// Feature: daily-planting-tracker, Property {number}: {property_text}`

**Example Property Test Structure**:

```typescript
// Feature: daily-planting-tracker, Property 2: Input Validation Rejects Invalid Data
test('should reject entries with missing required fields', () => {
  fc.assert(
    fc.property(
      fc.record({
        blockNumber: fc.option(fc.string(), { nil: undefined }),
        speciesEntries: fc.array(fc.record({
          speciesName: fc.option(fc.string(), { nil: undefined }),
          quantity: fc.integer(),
          bagupNumber: fc.option(fc.string(), { nil: undefined })
        }))
      }),
      (entry) => {
        const hasInvalidFields = 
          !entry.blockNumber || 
          entry.speciesEntries.some(s => !s.speciesName || !s.bagupNumber);
        
        if (hasInvalidFields) {
          const result = validateEntry(entry);
          expect(result.isValid).toBe(false);
          expect(result.errors).toBeDefined();
        }
      }
    ),
    { numRuns: 100 }
  );
});
```

### Unit Testing Strategy

**Frontend Unit Tests**:
- Test component rendering with specific props
- Test user interactions (button clicks, form inputs)
- Test validation logic with edge cases
- Test API integration with mocked responses
- Use React Testing Library for component tests
- Use Jest for test runner and assertions

**Backend Unit Tests**:
- Test API endpoints with specific request payloads
- Test validation functions with edge cases
- Test database queries with test database
- Test authentication middleware with valid/invalid tokens
- Use Jest for test runner and assertions
- Use Supertest for API endpoint testing

**Edge Cases to Test**:
- Empty species entries array
- Maximum number of species entries (stress test with 100+)
- Very large quantity values
- Special characters in text fields
- Null vs undefined vs empty string handling
- Concurrent submissions from same planter
- Database connection failures
- Expired authentication tokens

### Integration Testing

**End-to-End Tests**:
- Test complete user flows from form submission to leaderboard update
- Test authentication flow from login to data submission
- Test error recovery scenarios
- Use Playwright or Cypress for E2E testing

**Database Integration Tests**:
- Test with real PostgreSQL test database
- Verify data integrity constraints
- Test transaction rollback on errors
- Test concurrent access scenarios

### Test Coverage Goals

- **Unit test coverage**: Minimum 80% code coverage
- **Property test coverage**: All 13 correctness properties implemented
- **Integration test coverage**: All critical user flows covered
- **E2E test coverage**: Happy path and major error scenarios

### Continuous Integration

- Run all tests on every pull request
- Block merges if tests fail
- Run property tests with increased iterations (500+) in CI
- Generate and publish coverage reports
- Run E2E tests against staging environment before production deployment
