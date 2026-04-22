# Implementation Plan: Restaurant App Upgrade

## Overview

This implementation plan extends the existing Next.js 14 restaurant ordering system with five major enhancements: admin authentication, product CRUD operations, customer order lookup, real-time dashboard updates, and an enhanced home page. The implementation follows the existing architecture patterns (App Router, Prisma, Zustand, TypeScript) and maintains backward compatibility with the current customer ordering flow.

## Tasks

- [x] 1. Set up database schema and authentication foundation
  - [x] 1.1 Add Admin table to Prisma schema
    - Create Admin model with id, username, passwordHash, createdAt, updatedAt fields
    - Run Prisma migration to update database
    - _Requirements: 2.9_
  
  - [x] 1.2 Create session management utilities
    - Implement session creation, validation, and expiration logic
    - Create encrypted cookie handling for session storage
    - _Requirements: 2.2, 2.6, 2.10_
  
  - [x] 1.3 Seed initial admin user
    - Create database seed script with hashed password
    - Document default admin credentials for first login
    - _Requirements: 2.1, 2.9_

- [x] 2. Implement authentication system
  - [x] 2.1 Create login page and form component
    - Build /admin/login route with LoginForm component
    - Implement form state management for username, password, errors
    - Add client-side validation
    - _Requirements: 2.1_
  
  - [x] 2.2 Implement authentication server actions
    - Create login action with credential verification and password hashing
    - Create logout action with session termination
    - Create verifySession action for middleware
    - _Requirements: 2.2, 2.3, 2.7, 2.9_
  
  - [ ]* 2.3 Write property test for authentication
    - **Property 6: Valid Credentials Create Session**
    - **Property 7: Invalid Credentials Rejection**
    - **Property 9: Logout Session Termination**
    - **Validates: Requirements 2.2, 2.3, 2.7, 2.10**
  
  - [x] 2.4 Create AdminRoute middleware component
    - Build server component wrapper that checks session
    - Implement redirect to login for unauthenticated access
    - _Requirements: 2.4, 2.5, 2.6_
  
  - [ ]* 2.5 Write property test for route protection
    - **Property 8: Admin Route Protection**
    - **Property 10: Public Route Accessibility**
    - **Validates: Requirements 2.4, 2.5, 2.6, 2.8**
  
  - [ ]* 2.6 Write unit tests for authentication components
    - Test login form validation and error display
    - Test session expiration handling
    - Test logout functionality
    - _Requirements: 2.1, 2.3, 2.6, 2.7_

- [x] 3. Checkpoint - Verify authentication system
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Implement product CRUD operations
  - [x] 4.1 Create product list page with filtering
    - Build /admin/products route with ProductList component
    - Implement category filter dropdown
    - Display products in grid with edit/delete actions
    - _Requirements: 1.1, 1.2_
  
  - [ ]* 4.2 Write property test for category filtering
    - **Property 1: Category Filtering Correctness**
    - **Validates: Requirements 1.2**
  
  - [x] 4.3 Create product form component
    - Build reusable ProductForm for create and edit modes
    - Implement form fields: name, price, category, image upload
    - Add client-side validation with error display
    - _Requirements: 1.3, 1.6_
  
  - [x] 4.4 Implement image upload handling
    - Create file upload logic with type and size validation
    - Store images in public/products directory with unique filenames
    - Generate and save image path to database
    - _Requirements: 1.11, 1.12_
  
  - [x] 4.5 Create product server actions
    - Implement createProduct action with validation and image upload
    - Implement updateProduct action with optional image replacement
    - Implement deleteProduct action with referential integrity check
    - Add path revalidation after mutations
    - _Requirements: 1.4, 1.5, 1.7, 1.8, 1.9, 1.10_
  
  - [ ]* 4.6 Write property tests for product CRUD
    - **Property 2: Product CRUD Round-Trip**
    - **Property 3: Invalid Product Rejection**
    - **Property 4: Edit Form Pre-Population**
    - **Property 5: Product Deletion Referential Integrity**
    - **Validates: Requirements 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 1.10, 1.12**
  
  - [x] 4.7 Create product create and edit routes
    - Build /admin/products/new route with ProductForm
    - Build /admin/products/[id]/edit route with pre-populated ProductForm
    - Wire up server actions to forms
    - _Requirements: 1.3, 1.6, 1.7_
  
  - [ ]* 4.8 Write unit tests for product components
    - Test form validation and error display
    - Test image upload validation (file type, size)
    - Test delete confirmation and error messages
    - _Requirements: 1.5, 1.9, 1.11_

- [x] 5. Checkpoint - Verify product management
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement order lookup functionality
  - [x] 6.1 Create order search interface
    - Build /orders/lookup route with OrderSearch component
    - Implement search input with type selector (name/ID)
    - Add search results display with order cards
    - _Requirements: 3.1, 3.8_
  
  - [x] 6.2 Create order detail page
    - Build /orders/[id] route with OrderDetail component
    - Display order information: ID, name, date, total, status
    - Display order products table with quantities and prices
    - _Requirements: 3.4, 3.5, 3.6_
  
  - [x] 6.3 Implement order search server action
    - Create searchOrders action with name and ID search logic
    - Implement partial name matching (case-insensitive)
    - Implement exact ID matching
    - Sort results by date descending
    - Include order products and product details in query
    - _Requirements: 3.2, 3.3, 3.9_
  
  - [ ]* 6.4 Write property tests for order lookup
    - **Property 12: Name Search Completeness**
    - **Property 13: ID Search Exactness**
    - **Property 14: Order Display Completeness**
    - **Property 15: Order Sorting Consistency**
    - **Property 16: Order Status Consistency**
    - **Validates: Requirements 3.2, 3.3, 3.4, 3.5, 3.6, 3.9, 3.10**
  
  - [ ]* 6.5 Write unit tests for order lookup
    - Test empty search results message
    - Test search input validation
    - Test order status display (pending/completed)
    - _Requirements: 3.6, 3.7_

- [x] 7. Implement real-time dashboard updates
  - [x] 7.1 Create pending orders dashboard component
    - Build /admin/orders route with PendingOrdersDashboard client component
    - Display pending orders list with order details
    - Show pending order count
    - _Requirements: 4.4_
  
  - [x] 7.2 Implement polling mechanism
    - Create useEffect hook with 30-second interval
    - Call getPendingOrders server action on each interval
    - Update component state with new data
    - Clean up interval on component unmount
    - _Requirements: 4.1, 4.7, 4.8_
  
  - [x] 7.3 Add new order notification system
    - Track previous order count in component state
    - Compare new order count with previous on each refresh
    - Display notification alert when new orders detected
    - _Requirements: 4.5_
  
  - [x] 7.4 Add refresh indicators and error handling
    - Display last refresh timestamp
    - Show loading indicator during refresh
    - Display error message on refresh failure with retry logic
    - Preserve scroll position during refresh
    - _Requirements: 4.6, 4.9, 4.10_
  
  - [x] 7.5 Create getPendingOrders server action
    - Query orders where status = false
    - Include order products and product details
    - Return pending orders array
    - _Requirements: 4.1, 4.2, 4.3_
  
  - [ ]* 7.6 Write property tests for dashboard
    - **Property 17: Dashboard Eventual Consistency**
    - **Property 18: Pending Order Count Accuracy**
    - **Property 19: New Order Notification**
    - **Property 20: Refresh Timestamp Accuracy**
    - **Property 21: Polling Lifecycle Management**
    - **Property 22: Scroll Position Preservation**
    - **Property 23: Refresh Error Recovery**
    - **Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 4.10**
  
  - [ ]* 7.7 Write unit tests for dashboard
    - Test polling interval setup and cleanup
    - Test notification display logic
    - Test error indicator display
    - _Requirements: 4.5, 4.8, 4.10_

- [x] 8. Checkpoint - Verify dashboard functionality
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Implement enhanced home page
  - [x] 9.1 Create Hero component
    - Build Hero component with restaurant name and description
    - Add welcome message and call-to-action
    - _Requirements: 5.1, 5.2_
  
  - [x] 9.2 Create CategoryNav component
    - Build CategoryNav component displaying all categories
    - Add category icons/images for visual navigation
    - Implement navigation links to /order/[category]
    - _Requirements: 5.3, 5.4, 5.9_
  
  - [x] 9.3 Create FeaturedProducts component
    - Build FeaturedProducts component displaying up to 6 products
    - Show product image, name, and price for each
    - Implement click navigation to product's category page
    - _Requirements: 5.6, 5.7, 5.8_
  
  - [x] 9.4 Add order lookup link to home page
    - Add prominent link to /orders/lookup
    - Style as call-to-action button
    - _Requirements: 5.5_
  
  - [x] 9.5 Assemble home page with all components
    - Update / route to include Hero, CategoryNav, FeaturedProducts
    - Ensure responsive layout for mobile and desktop
    - Optimize for performance (image loading, code splitting)
    - _Requirements: 5.10, 5.11_
  
  - [ ]* 9.6 Write property tests for home page
    - **Property 24: Category Navigation Completeness**
    - **Property 25: Featured Products Limit**
    - **Property 26: Featured Product Navigation**
    - **Property 27: Category Link Navigation**
    - **Validates: Requirements 5.3, 5.4, 5.6, 5.7, 5.8, 5.9**
  
  - [ ]* 9.7 Write unit tests for home page components
    - Test Hero displays restaurant name and description
    - Test order lookup link is present
    - Test responsive layout behavior
    - _Requirements: 5.1, 5.2, 5.5, 5.10_

- [x] 10. Final integration and testing
  - [x] 10.1 Wire all routes and navigation
    - Verify all route links work correctly
    - Test navigation flow between pages
    - Ensure protected routes redirect properly
    - _Requirements: All_
  
  - [x] 10.2 Test end-to-end user flows
    - Test admin login → product management → logout flow
    - Test customer order → order lookup flow
    - Test dashboard monitoring flow
    - _Requirements: All_
  
  - [ ]* 10.3 Run full property test suite
    - Execute all 27 property tests with 100 iterations
    - Verify all properties pass
    - _Requirements: All_
  
  - [ ]* 10.4 Run full unit test suite
    - Execute all unit and integration tests
    - Verify minimum 80% code coverage
    - _Requirements: All_

- [x] 11. Final checkpoint - Complete implementation
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at major milestones
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples, edge cases, and error conditions
- The implementation maintains backward compatibility with existing customer ordering functionality
- All admin routes are protected by authentication middleware
- Image uploads are stored in public/products directory with unique filenames
- Dashboard polling uses 30-second intervals with automatic cleanup
- Home page is optimized for performance and responsive design
