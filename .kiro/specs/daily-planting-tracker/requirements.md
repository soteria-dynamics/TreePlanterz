# Requirements Document: Daily Planting Tracker

## Introduction

The Daily Planting Tracker is a web application designed to help tree planters efficiently log their daily planting activities and view their performance on a leaderboard. The system enables planters to track multiple tree species, fertilizer usage, and other planting details while providing motivational feedback through inspirational quotes and competitive leaderboards.

## Glossary

- **Planter**: A user who plants trees and logs their daily activities in the system
- **Species**: A type of tree being planted (e.g., offering, larch)
- **Bagup**: A numbered container or batch of seedlings for a specific species
- **Seed_Lot**: An optional identifier for the batch of seeds used
- **Block**: A designated area or section where trees are planted
- **Shift**: A work period during which planting activities occur
- **Planting_Entry**: A record of trees planted for a specific species on a given day
- **Leaderboard**: A ranked display of planters based on performance metrics
- **Frontend**: The React/Next.js web application that planters interact with
- **Backend_API**: The server-side application that processes requests and manages data
- **Database**: The PostgreSQL data store for all system information
- **Quote_System**: The component that manages and displays inspirational quotes

## Requirements

### Requirement 1: Track Multiple Species Per Day

**User Story:** As a planter, I want to log multiple tree species in a single day, so that I can accurately record all my planting activities.

#### Acceptance Criteria

1. WHEN a planter submits a daily entry, THE Frontend SHALL accept up to 5 or more different species entries
2. WHEN a planter adds a species entry, THE Frontend SHALL capture species name, quantity planted, and bagup number
3. THE Frontend SHALL provide a dropdown menu containing default species options (white pine, black spruce, white spruce, douglas fir, larch)
4. WHEN a planter clicks "Add Species", THE Frontend SHALL allow manual entry of a custom species name
5. WHEN a planter enters species data, THE Frontend SHALL validate that species name and quantity are non-empty

### Requirement 2: Track Fertilizer Usage

**User Story:** As a planter, I want to record fertilizer usage per species, so that I can track costs and application rates.

#### Acceptance Criteria

1. WHEN a planter views a species entry form, THE Frontend SHALL display a fertilizer checkbox for that species
2. WHEN a planter checks the fertilizer checkbox, THE Frontend SHALL display a fertilizer price input field
3. WHEN a planter unchecks the fertilizer checkbox, THE Frontend SHALL hide the fertilizer price input field
4. WHEN a planter submits an entry with fertilizer checked, THE Backend_API SHALL store both the fertilizer boolean and price value
5. WHEN a planter submits an entry without fertilizer checked, THE Backend_API SHALL store the fertilizer boolean as false

### Requirement 3: Capture Required and Optional Fields

**User Story:** As a planter, I want clear indication of required fields, so that I can quickly complete my daily entry without errors.

#### Acceptance Criteria

1. THE Frontend SHALL require block number for all planting entries
2. THE Frontend SHALL mark block number field as required in the user interface
3. THE Frontend SHALL allow seed lot to be optional (empty or null)
4. WHEN a planter attempts to submit without a block number, THE Frontend SHALL prevent submission and display an error message
5. WHEN a planter submits with all required fields, THE Frontend SHALL accept the submission

### Requirement 4: Display Current Shift Information

**User Story:** As a planter, I want to see my current shift information, so that I know which shift I'm logging data for.

#### Acceptance Criteria

1. WHEN a planter views the tracking form, THE Frontend SHALL display the current shift number
2. THE Frontend SHALL display shift information in a clearly visible location
3. WHEN a planter submits an entry, THE Backend_API SHALL associate the entry with the displayed shift number

### Requirement 5: Provide Motivational Quotes

**User Story:** As a planter, I want to see inspirational quotes, so that I feel motivated and encouraged in my work.

#### Acceptance Criteria

1. WHEN a planter loads the page, THE Frontend SHALL display one randomly selected inspirational quote
2. WHEN a planter refreshes the page, THE Frontend SHALL display a different randomly selected quote
3. THE Quote_System SHALL maintain a collection of approximately 200 inspirational quotes
4. THE Frontend SHALL display the quote under the page title
5. THE Quote_System SHALL select quotes randomly with equal probability

### Requirement 6: Display Performance Leaderboard

**User Story:** As a planter, I want to view a leaderboard of top performers, so that I can see how my performance compares to others.

#### Acceptance Criteria

1. WHEN a planter views the leaderboard, THE Frontend SHALL display ranked planters based on selected metrics
2. THE Frontend SHALL provide filtering options for time periods (daily, weekly, monthly, all-time)
3. WHEN a planter selects a time period filter, THE Frontend SHALL update the leaderboard to show rankings for that period
4. THE Backend_API SHALL calculate rankings based on total trees planted
5. THE Frontend SHALL update leaderboard data in real-time when new entries are submitted

### Requirement 7: Ensure Fast Data Entry

**User Story:** As a planter, I want to log my daily work quickly, so that I can minimize time spent on administrative tasks.

#### Acceptance Criteria

1. THE Frontend SHALL enable a planter to complete a full daily entry in under 2 minutes
2. THE Frontend SHALL not require page reloads when adding multiple species entries
3. WHEN a planter adds a new species entry, THE Frontend SHALL dynamically add the entry form without navigation
4. THE Frontend SHALL provide clear visual feedback for all user actions within 200 milliseconds

### Requirement 8: Persist Planting Data

**User Story:** As a system administrator, I want all planting entries stored reliably, so that data is not lost and can be retrieved for reporting.

#### Acceptance Criteria

1. WHEN a planter submits a valid entry, THE Backend_API SHALL store the entry in the Database
2. WHEN storing an entry, THE Backend_API SHALL include timestamp, shift number, species data, quantities, bagup numbers, seed lots, block numbers, and fertilizer information
3. THE Backend_API SHALL validate all required fields before storing data
4. WHEN validation fails, THE Backend_API SHALL return an error response with descriptive error messages
5. WHEN an entry is successfully stored, THE Backend_API SHALL return a success response with the created entry identifier

### Requirement 9: Authenticate Planters

**User Story:** As a system administrator, I want planters to authenticate before logging data, so that entries are attributed to the correct person.

#### Acceptance Criteria

1. WHEN a planter accesses the application, THE Backend_API SHALL require authentication
2. THE Backend_API SHALL verify planter credentials before allowing data submission
3. WHEN authentication fails, THE Backend_API SHALL return an unauthorized error response
4. WHEN a planter submits an entry, THE Backend_API SHALL associate the entry with the authenticated planter's identifier

### Requirement 10: Provide RESTful API Endpoints

**User Story:** As a frontend developer, I want well-defined API endpoints, so that I can integrate the frontend with the backend efficiently.

#### Acceptance Criteria

1. THE Backend_API SHALL provide an endpoint for submitting planting entries
2. THE Backend_API SHALL provide an endpoint for retrieving leaderboard data with time period filters
3. THE Backend_API SHALL provide an endpoint for retrieving the list of available species
4. THE Backend_API SHALL provide an endpoint for fetching random quotes
5. THE Backend_API SHALL return responses in JSON format
6. WHEN an API request is malformed, THE Backend_API SHALL return a 400 error with descriptive error messages

### Requirement 11: Support Responsive Design

**User Story:** As a planter, I want to use the application on my mobile device, so that I can log data in the field.

#### Acceptance Criteria

1. THE Frontend SHALL render correctly on mobile devices (320px width and above)
2. THE Frontend SHALL render correctly on desktop devices (1024px width and above)
3. WHEN a planter views the application on mobile, THE Frontend SHALL adjust layout for touch-friendly interaction
4. THE Frontend SHALL maintain readability and usability across all supported screen sizes

### Requirement 12: Apply Tree-Friendly Design Aesthetic

**User Story:** As a planter, I want the application to have a welcoming, nature-themed design, so that it feels aligned with my work values.

#### Acceptance Criteria

1. THE Frontend SHALL use a color palette of earth tones, greens, and browns
2. THE Frontend SHALL present a clean, uncluttered interface
3. THE Frontend SHALL use typography and spacing that creates a warm, welcoming feel
4. THE Frontend SHALL incorporate nature-themed visual elements where appropriate

### Requirement 13: Deploy to Production Domain

**User Story:** As a system administrator, I want the application deployed to the production domain, so that planters can access it at the designated URL.

#### Acceptance Criteria

1. THE Frontend SHALL be accessible at treeplanterz.soteriacovenant.org
2. THE Frontend SHALL use HTTPS for all connections
3. WHEN a planter accesses the application via HTTP, THE Frontend SHALL redirect to HTTPS
4. THE Frontend SHALL serve valid SSL certificates without browser warnings
