# Design Document: Restaurant App Upgrade

## Overview

This design extends the existing restaurant ordering system with five major enhancements: comprehensive product management (CRUD operations), admin authentication and authorization, customer order history lookup, real-time dashboard updates via polling, and an enhanced home page. The design maintains consistency with the existing Next.js 14 App Router architecture, PostgreSQL/Prisma data layer, Zustand state management, and TypeScript/Tailwind CSS implementation patterns.

The system will continue to support unauthenticated customer ordering while adding secure admin-only functionality for product and order management. All new features integrate seamlessly with the existing database schema and component structure.

## Architecture

### High-Level System Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        HP[Home Page]
        OP[Order Page]
        OL[Order Lookup]
        LP[Login Page]
        AP[Admin Products]
        AO[Admin Orders]
    end
    
    subgraph "Authentication Layer"
        AM[Auth Middleware]
        SM[Session Manager]
    end
    
    subgraph "Server Actions Layer"
        PA[Product Actions]
        AA[Auth Actions]
        OA[Order Actions]
    end
    
    subgraph "Data Layer"
        PC[Prisma Client]
        DB[(PostgreSQL)]
    end
    
    subgraph "File System"
        FS[Public/Products]
    end
    
    HP --> OA
    OP --> OA
    OL --> OA
    LP --> AA
    AP --> AM
    AO --> AM
    AM --> SM
    AP --> PA
    AO --> OA
    PA --> PC
    AA --> PC
    OA --> PC
    PA --> FS
    PC --> DB
    
    style AM fill:#f9f,stroke:#333,stroke-width:2px
    style SM fill:#f9f,stroke:#333,stroke-width:2px
```

### Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant LP as Login Page
    participant AA as Auth Action
    participant SM as Session Manager
    participant DB as Database
    participant AR as Admin Route
    
    U->>LP: Enter credentials
    LP->>AA: Submit login
    AA->>DB: Verify credentials
    DB-->>AA: User data
    AA->>SM: Create session
    SM-->>AA: Session token
    AA-->>LP: Redirect to /admin
    LP->>AR: Navigate
    AR->>SM: Verify session
    SM-->>AR: Session valid
    AR-->>U: Display admin page
```

### Real-Time Update Mechanism

```mermaid
sequenceDiagram
    participant C as Client Component
    participant SA as Server Action
    participant DB as Database
    
    loop Every 30 seconds
        C->>SA: Fetch pending orders
        SA->>DB: Query orders
        DB-->>SA: Order data
        SA-->>C: Return orders
        C->>C: Update UI
        C->>C: Show notification if new
    end
```

## Components and Interfaces

### Authentication Components

#### AdminRoute Component (Middleware Pattern)
```typescript
// Server Component wrapper for protected routes
interface AdminRouteProps {
  children: React.ReactNode
}

// Checks session and redirects if unauthorized
// Used to wrap admin pages
```

#### LoginForm Component
```typescript
interface LoginFormProps {
  // No props - handles its own state
}

interface LoginFormState {
  username: string
  password: string
  error: string | null
  isSubmitting: boolean
}
```

### Product Management Components

#### ProductList Component
```typescript
interface ProductListProps {
  products: Product[]
  categories: Category[]
  selectedCategory?: number
}

// Server component that displays products with filtering
// Includes edit/delete actions for each product
```

#### ProductForm Component
```typescript
interface ProductFormProps {
  product?: Product  // undefined for create, defined for edit
  categories: Category[]
}

interface ProductFormState {
  name: string
  price: number
  categoryId: number
  image: File | null
  errors: Record<string, string>
}
```

### Order Lookup Components

#### OrderSearch Component
```typescript
interface OrderSearchProps {
  // No props - handles its own state
}

interface OrderSearchState {
  searchTerm: string
  searchType: 'name' | 'id'
  results: Order[]
  isLoading: boolean
}
```

#### OrderDetail Component
```typescript
interface OrderDetailProps {
  order: OrderWithProducts
}

// Displays full order information including products
```

### Dashboard Components

#### PendingOrdersDashboard Component (Client Component)
```typescript
interface PendingOrdersDashboardProps {
  initialOrders: OrderWithProducts[]
}

interface DashboardState {
  orders: OrderWithProducts[]
  lastRefresh: Date
  isRefreshing: boolean
  error: string | null
  newOrderCount: number
}

// Client component that polls for updates every 30 seconds
// Manages its own refresh cycle and notifications
```

### Home Page Components

#### Hero Component
```typescript
interface HeroProps {
  restaurantName: string
  description: string
}
```

#### CategoryNav Component
```typescript
interface CategoryNavProps {
  categories: Category[]
}

// Displays category cards with icons and navigation
```

#### FeaturedProducts Component
```typescript
interface FeaturedProductsProps {
  products: Product[]  // Max 6 products
}
```

## Data Models

### Database Schema Changes

The existing schema requires minimal changes. We need to add an Admin user table for authentication:

```prisma
model Admin {
  id Int @id @default(autoincrement())
  username String @unique
  passwordHash String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

All other existing models (Category, Product, Order, OrderProducts) remain unchanged.

### Session Management

Sessions will be managed using Next.js middleware and cookies:

```typescript
interface SessionData {
  adminId: number
  username: string
  expiresAt: Date
}

// Stored in encrypted HTTP-only cookie
// 24-hour expiration
```

### File Upload Structure

Product images will be stored in the file system:

```
public/
  products/
    {productId}-{timestamp}.{ext}
```

The database stores the relative path: `/products/{productId}-{timestamp}.{ext}`

## Server Actions

### Product Actions

#### createProduct
```typescript
async function createProduct(formData: FormData): Promise<ActionResult>

// Validates input
// Uploads image to public/products
// Creates product record with image path
// Revalidates /admin/products path
```

#### updateProduct
```typescript
async function updateProduct(
  productId: number, 
  formData: FormData
): Promise<ActionResult>

// Validates input
// Optionally uploads new image
// Updates product record
// Revalidates /admin/products path
```

#### deleteProduct
```typescript
async function deleteProduct(productId: number): Promise<ActionResult>

// Checks if product exists in any orders
// If yes: returns error
// If no: deletes product and image file
// Revalidates /admin/products path
```

### Authentication Actions

#### login
```typescript
async function login(
  username: string, 
  password: string
): Promise<ActionResult>

// Validates credentials against Admin table
// Verifies password hash
// Creates session cookie
// Returns success/error
```

#### logout
```typescript
async function logout(): Promise<void>

// Clears session cookie
// Redirects to login page
```

#### verifySession
```typescript
async function verifySession(): Promise<SessionData | null>

// Reads session cookie
// Validates expiration
// Returns session data or null
```

### Order Lookup Actions

#### searchOrders
```typescript
async function searchOrders(
  searchTerm: string,
  searchType: 'name' | 'id'
): Promise<Order[]>

// Queries orders by name (partial match) or exact ID
// Includes order products and product details
// Sorts by date descending
// Returns matching orders
```

### Dashboard Actions

#### getPendingOrders
```typescript
async function getPendingOrders(): Promise<OrderWithProducts[]>

// Queries orders where status = false
// Includes order products and product details
// Returns pending orders
// Used by polling mechanism
```

## Routing Structure

```
/                           # Enhanced home page (public)
/order                      # Existing order page (public)
/order/[category]           # Category-filtered order page (public)
/orders/lookup              # Order history search (public)
/orders/[id]                # Order detail page (public)
/admin/login                # Admin login page (public)
/admin/products             # Product list with CRUD (protected)
/admin/products/new         # Create product form (protected)
/admin/products/[id]/edit   # Edit product form (protected)
/admin/orders               # Real-time dashboard (protected)
```

All routes under `/admin/*` (except `/admin/login`) require authentication and will be protected by middleware.


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing all acceptance criteria, I identified several areas where properties could be consolidated:

- Product CRUD operations (1.4, 1.7, 1.12) all involve round-trip data persistence and can be tested with a single comprehensive property
- Authentication redirect behaviors (2.5, 2.6) both test redirect-on-unauthorized and can be combined
- Order lookup display requirements (3.4, 3.5, 3.6) all verify that order information is complete and can be tested together
- Dashboard refresh behaviors (4.1, 4.2, 4.3) all test eventual consistency within the polling window and can be unified

### Product Management Properties

#### Property 1: Category Filtering Correctness
*For any* category filter applied to a product list, all displayed products must belong to the selected category and no products from other categories should appear.

**Validates: Requirements 1.2**

#### Property 2: Product CRUD Round-Trip
*For any* valid product data (create or update), submitting the data should result in the product being persistently stored such that querying for that product returns the same data.

**Validates: Requirements 1.4, 1.7, 1.12**

#### Property 3: Invalid Product Rejection
*For any* invalid product data (missing required fields, invalid types, or constraint violations), the system should reject the submission and return validation errors indicating which fields are incorrect.

**Validates: Requirements 1.5**

#### Property 4: Edit Form Pre-Population
*For any* existing product, requesting to edit that product should populate the form with the product's current data such that all fields match the stored values.

**Validates: Requirements 1.6**

#### Property 5: Product Deletion Referential Integrity
*For any* product that exists in at least one order, attempting to delete that product should fail and return a warning message, while products not referenced in any orders should be successfully deleted.

**Validates: Requirements 1.8, 1.9, 1.10**

### Authentication Properties

#### Property 6: Valid Credentials Create Session
*For any* valid admin credentials, submitting them through the login form should create an authenticated session that persists across page navigations.

**Validates: Requirements 2.2, 2.10**

#### Property 7: Invalid Credentials Rejection
*For any* invalid credentials (wrong username, wrong password, or non-existent user), the login attempt should fail and display an error message without creating a session.

**Validates: Requirements 2.3**

#### Property 8: Admin Route Protection
*For any* route under /admin/* (excluding /admin/login), accessing the route without a valid authenticated session should redirect to the login page.

**Validates: Requirements 2.4, 2.5, 2.6**

#### Property 9: Logout Session Termination
*For any* authenticated session, invoking the logout function should terminate the session such that subsequent requests to protected routes require re-authentication.

**Validates: Requirements 2.7**

#### Property 10: Public Route Accessibility
*For any* customer-facing route (order pages, order lookup), the route should be accessible without authentication and function correctly for unauthenticated users.

**Validates: Requirements 2.8**

#### Property 11: Password Hashing Security
*For any* admin password stored in the database, the stored value must be a hash (not plain text) such that the original password cannot be recovered from the stored value.

**Validates: Requirements 2.9**

### Order Lookup Properties

#### Property 12: Name Search Completeness
*For any* customer name used as a search term, the search results should include all orders where the order name matches (case-insensitive partial match) and no orders that don't match.

**Validates: Requirements 3.2**

#### Property 13: ID Search Exactness
*For any* valid order ID used as a search term, the search should return exactly that order with all its details, or return empty results if the ID doesn't exist.

**Validates: Requirements 3.3**

#### Property 14: Order Display Completeness
*For any* order displayed in search results or detail view, the rendered output must contain order ID, customer name, order date, total amount, status, and all associated products with their quantities and prices.

**Validates: Requirements 3.4, 3.5, 3.6**

#### Property 15: Order Sorting Consistency
*For any* set of orders returned by search, the orders must be sorted by date in descending order (most recent first).

**Validates: Requirements 3.9**

#### Property 16: Order Status Consistency
*For any* order whose status changes from pending to completed, querying that order should reflect the updated status immediately after the change.

**Validates: Requirements 3.10**

### Real-Time Dashboard Properties

#### Property 17: Dashboard Eventual Consistency
*For any* change to pending orders (new order created or status changed to completed), the dashboard should reflect the change within 30 seconds without manual refresh.

**Validates: Requirements 4.1, 4.2, 4.3**

#### Property 18: Pending Order Count Accuracy
*For any* state of the pending orders list, the displayed count must equal the actual number of pending orders in the list.

**Validates: Requirements 4.4**

#### Property 19: New Order Notification
*For any* new order that appears in the dashboard during a refresh cycle, a notification alert should be displayed to the admin user.

**Validates: Requirements 4.5**

#### Property 20: Refresh Timestamp Accuracy
*For any* automatic refresh that occurs, the last refresh timestamp indicator should be updated to reflect the actual time of the refresh.

**Validates: Requirements 4.6**

#### Property 21: Polling Lifecycle Management
*For any* dashboard page, automatic refresh should continue while the page is active and stop when the user navigates away, preventing memory leaks.

**Validates: Requirements 4.7, 4.8**

#### Property 22: Scroll Position Preservation
*For any* automatic refresh that occurs while the user has scrolled the page, the scroll position should remain unchanged after the refresh completes.

**Validates: Requirements 4.9**

#### Property 23: Refresh Error Recovery
*For any* failed refresh attempt, an error indicator should be displayed and the system should retry after 30 seconds.

**Validates: Requirements 4.10**

### Home Page Properties

#### Property 24: Category Navigation Completeness
*For any* set of categories in the system, the home page should display navigation links for all categories with their associated icons or images.

**Validates: Requirements 5.3, 5.4**

#### Property 25: Featured Products Limit
*For any* set of featured products configured in the system, the home page should display at most 6 products, each showing image, name, and price.

**Validates: Requirements 5.6, 5.7**

#### Property 26: Featured Product Navigation
*For any* featured product displayed on the home page, clicking that product should navigate to the order page filtered by that product's category.

**Validates: Requirements 5.8**

#### Property 27: Category Link Navigation
*For any* category navigation link on the home page, clicking that link should navigate to the order page with the category filter applied.

**Validates: Requirements 5.9**


## Error Handling

### Validation Errors

All form submissions will use Zod schemas for validation. Validation errors will be returned to the client with field-specific error messages:

```typescript
interface ActionResult {
  success: boolean
  errors?: Record<string, string[]>
  data?: any
}
```

**Product Form Validation:**
- Name: Required, min 3 characters, max 100 characters
- Price: Required, positive number, max 2 decimal places
- Category: Required, must exist in database
- Image: Required for create, optional for update, must be JPEG/PNG/WebP, max 5MB

**Login Form Validation:**
- Username: Required, min 3 characters
- Password: Required, min 8 characters

**Order Search Validation:**
- Search term: Required, min 1 character
- Order ID: Must be valid integer when search type is 'id'

### Authentication Errors

**Session Errors:**
- Expired session: Redirect to login with message "Session expired, please login again"
- Invalid session: Redirect to login with message "Please login to continue"
- Missing session: Redirect to login with message "Authentication required"

**Login Errors:**
- Invalid credentials: Display "Invalid username or password"
- Account locked: Display "Account temporarily locked, try again later"
- Server error: Display "Login failed, please try again"

### File Upload Errors

**Image Upload Errors:**
- Invalid file type: "Please upload a JPEG, PNG, or WebP image"
- File too large: "Image must be less than 5MB"
- Upload failed: "Failed to upload image, please try again"
- Disk space error: "Server storage full, contact administrator"

### Database Errors

**Product Deletion Errors:**
- Product in orders: "Cannot delete product that exists in orders"
- Product not found: "Product not found"
- Database error: "Failed to delete product, please try again"

**Order Query Errors:**
- Database connection error: "Failed to load orders, please try again"
- Timeout: "Request timed out, please try again"

### Dashboard Polling Errors

**Refresh Errors:**
- Network error: Display error indicator, retry after 30 seconds
- Server error: Display error indicator, retry after 30 seconds
- Timeout: Display error indicator, retry after 30 seconds

Error indicator will show: "Failed to refresh orders. Retrying in 30 seconds..."

### Error Logging

All server-side errors will be logged with:
- Timestamp
- Error type
- Error message
- Stack trace
- User context (admin ID if authenticated)
- Request details (route, method, params)

Client-side errors will be logged to console in development and sent to error tracking service in production.

## Testing Strategy

### Dual Testing Approach

This feature will employ both unit testing and property-based testing to ensure comprehensive coverage:

- **Unit tests** will verify specific examples, edge cases, and error conditions
- **Property tests** will verify universal properties across all inputs using randomized test data
- Together, these approaches provide comprehensive coverage where unit tests catch concrete bugs and property tests verify general correctness

### Property-Based Testing

We will use **fast-check** (JavaScript/TypeScript property-based testing library) to implement all correctness properties defined in this document.

**Configuration:**
- Minimum 100 iterations per property test
- Each test will be tagged with a comment referencing its design property
- Tag format: `// Feature: restaurant-app-upgrade, Property {number}: {property_text}`

**Example Property Test Structure:**
```typescript
import fc from 'fast-check'

// Feature: restaurant-app-upgrade, Property 2: Product CRUD Round-Trip
test('product creation and retrieval preserves data', async () => {
  await fc.assert(
    fc.asyncProperty(
      productArbitrary(),
      async (productData) => {
        const created = await createProduct(productData)
        const retrieved = await getProduct(created.id)
        expect(retrieved).toMatchObject(productData)
      }
    ),
    { numRuns: 100 }
  )
})
```

**Generators (Arbitraries) Needed:**
- `productArbitrary()`: Generates valid product data
- `invalidProductArbitrary()`: Generates invalid product data
- `adminCredentialsArbitrary()`: Generates admin credentials
- `orderArbitrary()`: Generates order data
- `searchTermArbitrary()`: Generates search terms

### Unit Testing

Unit tests will focus on:

**Specific Examples:**
- Login page displays username and password fields (Requirement 2.1)
- Product form displays all required fields (Requirement 1.3)
- Order search interface displays search input (Requirement 3.1)
- Home page displays restaurant name and description (Requirements 5.1, 5.2)
- Home page displays order lookup link (Requirement 5.5)
- Empty search results display "no results" message (Requirement 3.7)

**Edge Cases:**
- Empty image upload
- Very long product names
- Special characters in search terms
- Concurrent order updates
- Session expiration during form submission
- Image file type validation (JPEG, PNG, WebP acceptance)

**Integration Points:**
- Server actions properly revalidate paths
- Middleware correctly intercepts protected routes
- File uploads correctly save to public directory
- Database transactions properly rollback on error

**Error Conditions:**
- Network failures during polling
- Database connection errors
- Invalid file uploads
- Malformed form data
- SQL injection attempts in search

### Testing Tools

- **Test Framework:** Jest or Vitest
- **Property Testing:** fast-check
- **React Testing:** React Testing Library
- **E2E Testing:** Playwright (for critical user flows)
- **Database Testing:** In-memory PostgreSQL or test database

### Test Organization

```
__tests__/
  actions/
    product-actions.test.ts
    auth-actions.test.ts
    order-actions.test.ts
  components/
    ProductForm.test.tsx
    LoginForm.test.tsx
    OrderSearch.test.tsx
    PendingOrdersDashboard.test.tsx
  properties/
    product-properties.test.ts
    auth-properties.test.ts
    order-properties.test.ts
    dashboard-properties.test.ts
    home-properties.test.ts
  integration/
    auth-flow.test.ts
    product-crud-flow.test.ts
    order-lookup-flow.test.ts
```

### Coverage Goals

- Unit test coverage: Minimum 80% line coverage
- Property test coverage: All 27 properties implemented
- Integration test coverage: All critical user flows
- E2E test coverage: Happy paths for each major feature

### Continuous Integration

All tests will run on:
- Pre-commit hooks (unit tests only)
- Pull request creation (all tests)
- Main branch merge (all tests + E2E)
- Nightly builds (extended property test runs with 1000 iterations)

