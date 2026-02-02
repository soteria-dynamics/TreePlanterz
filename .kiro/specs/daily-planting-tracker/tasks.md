# Implementation Plan: Daily Planting Tracker

## Overview

This implementation plan breaks down the Daily Planting Tracker into discrete coding tasks. The system consists of a React/Next.js frontend and a Node.js/Express backend with PostgreSQL database. Tasks are organized to build incrementally, with testing integrated throughout to catch errors early.

## Tasks

- [ ] 1. Set up project structure and database schema
  - Create Next.js project with TypeScript and required dependencies (React, fast-check, Jest, React Testing Library)
  - Create Express.js backend project with TypeScript and required dependencies (Express, pg, jsonwebtoken, fast-check, Jest, Supertest)
  - Set up PostgreSQL database and create schema (planters, entries, species_entries, species, quotes tables)
  - Configure database connection and environment variables
  - Set up testing frameworks for both frontend and backend
  - _Requirements: 8.1, 8.2, 10.1_

- [ ] 2. Implement backend data validation and core models
  - [ ] 2.1 Create validation service for planting entries
    - Implement validation functions for block number, species entries, quantities, bagup numbers
    - Implement validation for fertilizer data (price required when useFertilizer is true)
    - Implement validation for required vs optional fields (seed lot is optional)
    - _Requirements: 1.5, 3.1, 3.3, 3.4, 8.3_
  
  - [ ]* 2.2 Write property test for input validation
    - **Property 2: Input Validation Rejects Invalid Data**
    - **Validates: Requirements 1.5, 3.1, 3.4, 8.3**
  
  - [ ]* 2.3 Write property test for valid entry acceptance
    - **Property 3: Valid Entry Acceptance**
    - **Validates: Requirements 3.3, 3.5**
  
  - [ ]* 2.4 Write unit tests for validation edge cases
    - Test empty strings, null values, undefined values
    - Test boundary conditions (zero quantity, negative numbers)
    - Test special characters in text fields
    - _Requirements: 1.5, 3.1, 3.4_

- [ ] 3. Implement authentication middleware
  - [ ] 3.1 Create JWT authentication middleware
    - Implement token generation and verification
    - Implement middleware to protect routes
    - Extract planter ID and shift from token payload
    - _Requirements: 9.1, 9.2, 9.3_
  
  - [ ]* 3.2 Write property test for authentication requirement
    - **Property 10: Authentication Requirement**
    - **Validates: Requirements 9.1, 9.2, 9.3**
  
  - [ ]* 3.3 Write unit tests for authentication edge cases
    - Test expired tokens
    - Test malformed tokens
    - Test missing tokens
    - _Requirements: 9.1, 9.2, 9.3_

- [ ] 4. Implement planting entry submission endpoint
  - [ ] 4.1 Create POST /api/entries endpoint
    - Implement request handler with authentication
    - Validate request body using validation service
    - Store entry and species entries in database using transaction
    - Associate entry with authenticated planter ID
    - Return success response with entry ID
    - _Requirements: 1.1, 1.2, 2.4, 2.5, 4.3, 8.1, 8.2, 8.5, 9.4, 10.1_
  
  - [ ]* 4.2 Write property test for multiple species entry acceptance
    - **Property 1: Multiple Species Entry Acceptance**
    - **Validates: Requirements 1.1, 1.2**
  
  - [ ]* 4.3 Write property test for fertilizer data persistence
    - **Property 4: Fertilizer Data Persistence**
    - **Validates: Requirements 2.4, 2.5**
  
  - [ ]* 4.4 Write property test for complete data storage
    - **Property 5: Complete Data Storage**
    - **Validates: Requirements 8.1, 8.2**
  
  - [ ]* 4.5 Write property test for shift association integrity
    - **Property 6: Shift Association Integrity**
    - **Validates: Requirements 4.3**
  
  - [ ]* 4.6 Write property test for entry ownership association
    - **Property 11: Entry Ownership Association**
    - **Validates: Requirements 9.4**
  
  - [ ]* 4.7 Write property test for API success response format
    - **Property 9: API Success Response Format**
    - **Validates: Requirements 8.5**
  
  - [ ]* 4.8 Write unit tests for entry submission edge cases
    - Test concurrent submissions from same planter
    - Test database transaction rollback on error
    - Test maximum number of species entries (100+)
    - _Requirements: 1.1, 8.1, 8.2_

- [ ] 5. Checkpoint - Ensure entry submission tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Implement error handling for backend
  - [ ] 6.1 Create error handling middleware
    - Implement validation error responses (400)
    - Implement authentication error responses (401)
    - Implement server error responses (500)
    - Implement structured error response format
    - _Requirements: 8.4, 9.3, 10.6_
  
  - [ ]* 6.2 Write property test for malformed request error handling
    - **Property 13: Malformed Request Error Handling**
    - **Validates: Requirements 10.6**
  
  - [ ]* 6.3 Write unit tests for error response formats
    - Test validation error structure
    - Test authentication error structure
    - Test server error structure
    - _Requirements: 8.4, 9.3, 10.6_

- [ ] 7. Implement leaderboard endpoint
  - [ ] 7.1 Create GET /api/leaderboard endpoint
    - Implement query to calculate total trees per planter
    - Implement time period filtering (daily, weekly, monthly, all-time)
    - Implement ranking logic (order by total trees descending)
    - Return JSON response with ranked planters
    - _Requirements: 6.4, 10.2_
  
  - [ ]* 7.2 Write property test for leaderboard ranking correctness
    - **Property 8: Leaderboard Ranking Correctness**
    - **Validates: Requirements 6.4**
  
  - [ ]* 7.3 Write unit tests for leaderboard filtering
    - Test daily filter with entries from multiple days
    - Test weekly filter with entries from multiple weeks
    - Test monthly filter with entries from multiple months
    - Test all-time filter
    - _Requirements: 6.4, 10.2_

- [ ] 8. Implement quote system
  - [ ] 8.1 Create quotes seed data
    - Create SQL script or JSON file with 200 inspirational quotes
    - Include environmental, motivational, and nature-themed quotes
    - Populate quotes table with seed data
    - _Requirements: 5.3_
  
  - [ ] 8.2 Create GET /api/quotes/random endpoint
    - Implement random quote selection from database
    - Return JSON response with quote text and optional author
    - _Requirements: 5.5, 10.4_
  
  - [ ]* 8.3 Write property test for quote random selection distribution
    - **Property 7: Quote Random Selection Distribution**
    - **Validates: Requirements 5.5**
  
  - [ ]* 8.4 Write unit tests for quote endpoint
    - Test response format
    - Test that quote is from database
    - _Requirements: 5.5, 10.4_

- [ ] 9. Implement species management endpoints
  - [ ] 9.1 Create GET /api/species endpoint
    - Query species table for all species
    - Return JSON array of species names
    - _Requirements: 10.3_
  
  - [ ] 9.2 Create POST /api/species endpoint
    - Validate species name is non-empty
    - Insert new species into database
    - Return created species with ID
    - Require authentication
    - _Requirements: 10.3_
  
  - [ ]* 9.3 Write unit tests for species endpoints
    - Test GET returns default species (white pine, black spruce, white spruce, douglas fir, larch)
    - Test POST creates new species
    - Test POST requires authentication
    - Test POST rejects empty species name
    - _Requirements: 10.3_

- [ ] 10. Write property test for JSON response format
  - [ ]* 10.1 Write property test for JSON response format
    - **Property 12: JSON Response Format**
    - **Validates: Requirements 10.5**

- [ ] 11. Checkpoint - Ensure all backend tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 12. Implement frontend entry form component
  - [ ] 12.1 Create EntryForm component with state management
    - Implement form state for block number, shift, and species entries array
    - Implement addSpeciesEntry function to add new entry to array
    - Implement removeSpeciesEntry function to remove entry by ID
    - Implement updateSpeciesEntry function to update specific fields
    - Implement form validation logic
    - _Requirements: 1.1, 1.2, 1.5, 3.1, 3.4, 3.5_
  
  - [ ] 12.2 Create species entry form fields
    - Implement dropdown for species selection with default options (white pine, black spruce, white spruce, douglas fir, larch)
    - Implement "Add Species" button for custom species entry
    - Implement quantity input field
    - Implement bagup number input field
    - Implement optional seed lot input field
    - Implement fertilizer checkbox
    - Implement conditional fertilizer price field (shown when checkbox checked)
    - _Requirements: 1.2, 1.3, 1.4, 2.1, 2.2, 2.3, 3.2, 3.3_
  
  - [ ] 12.3 Implement form submission
    - Implement submitEntry function to POST to /api/entries
    - Display loading state during submission
    - Handle success response (show toast, clear form)
    - Handle error response (display validation errors inline)
    - _Requirements: 3.4, 3.5, 7.2, 7.3_
  
  - [ ]* 12.4 Write unit tests for EntryForm component
    - Test adding species entry updates state
    - Test removing species entry updates state
    - Test updating species entry updates state
    - Test validation prevents submission with missing required fields
    - Test fertilizer checkbox shows/hides price field
    - Test form submission calls API with correct data
    - _Requirements: 1.1, 1.2, 1.5, 2.2, 2.3, 3.4, 7.2, 7.3_

- [ ] 13. Implement frontend shift display
  - [ ] 13.1 Create ShiftDisplay component
    - Fetch current shift from authentication context or API
    - Display shift number prominently
    - _Requirements: 4.1, 4.2_
  
  - [ ]* 13.2 Write unit tests for ShiftDisplay component
    - Test component renders shift number
    - Test component fetches shift from context
    - _Requirements: 4.1_

- [ ] 14. Implement frontend quote display
  - [ ] 14.1 Create QuoteDisplay component
    - Fetch random quote from /api/quotes/random on component mount
    - Display quote text and optional author
    - Position quote under page title
    - _Requirements: 5.1, 5.4_
  
  - [ ]* 14.2 Write unit tests for QuoteDisplay component
    - Test component fetches quote on mount
    - Test component displays quote text
    - Test component displays author when present
    - _Requirements: 5.1, 5.4_

- [ ] 15. Implement frontend leaderboard component
  - [ ] 15.1 Create Leaderboard component
    - Implement state for leaderboard entries and time period filter
    - Fetch leaderboard data from /api/leaderboard on mount and filter change
    - Implement time period filter buttons (daily, weekly, monthly, all-time)
    - Display ranked planters with names and total trees
    - _Requirements: 6.1, 6.2, 6.3_
  
  - [ ]* 15.2 Write unit tests for Leaderboard component
    - Test component fetches leaderboard on mount
    - Test filter buttons update time period and refetch data
    - Test component displays ranked planters
    - _Requirements: 6.1, 6.2, 6.3_

- [ ] 16. Implement frontend styling and responsive design
  - [ ] 16.1 Create global styles with nature theme
    - Define color palette (earth tones, greens, browns)
    - Create CSS variables for consistent theming
    - Implement typography styles for warm, welcoming feel
    - _Requirements: 12.1, 12.2, 12.3_
  
  - [ ] 16.2 Implement responsive layouts
    - Create mobile-first CSS with breakpoints
    - Ensure touch-friendly button sizes and spacing on mobile
    - Test layouts at 320px, 768px, and 1024px+ widths
    - _Requirements: 11.1, 11.2, 11.3, 11.4_
  
  - [ ]* 16.3 Write visual regression tests
    - Capture screenshots at different viewport sizes
    - Test component rendering on mobile and desktop
    - _Requirements: 11.1, 11.2_

- [ ] 17. Implement frontend error handling
  - [ ] 17.1 Create error handling utilities
    - Implement toast notification component for API errors
    - Implement inline error display for validation errors
    - Implement network error detection and retry logic
    - Implement loading states for all async operations
    - _Requirements: 7.4_
  
  - [ ]* 17.2 Write unit tests for error handling
    - Test toast displays on API error
    - Test inline errors display on validation failure
    - Test retry logic on network failure
    - _Requirements: 7.4_

- [ ] 18. Wire frontend and backend together
  - [ ] 18.1 Create main page component
    - Compose EntryForm, ShiftDisplay, QuoteDisplay, and Leaderboard components
    - Implement authentication context provider
    - Set up API client with base URL and authentication headers
    - _Requirements: 1.1, 4.1, 5.1, 6.1_
  
  - [ ] 18.2 Configure environment variables
    - Set up .env files for frontend and backend
    - Configure API URL, database connection, JWT secret
    - Configure HTTPS redirect and SSL certificates
    - _Requirements: 13.1, 13.2, 13.3, 13.4_
  
  - [ ]* 18.3 Write integration tests
    - Test complete flow: submit entry → verify in database → see on leaderboard
    - Test authentication flow: login → submit entry → verify ownership
    - Test error recovery: network failure → retry → success
    - _Requirements: 1.1, 4.3, 6.1, 8.1, 9.4_

- [ ] 19. Final checkpoint - Ensure all tests pass
  - Run all unit tests, property tests, and integration tests
  - Verify test coverage meets 80% minimum
  - Ensure all 13 correctness properties are implemented and passing
  - Ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Property tests validate universal correctness properties with 100+ iterations
- Unit tests validate specific examples and edge cases
- Integration tests verify end-to-end functionality
- The implementation uses TypeScript for both frontend and backend
- Testing uses fast-check for property-based testing and Jest for unit testing
