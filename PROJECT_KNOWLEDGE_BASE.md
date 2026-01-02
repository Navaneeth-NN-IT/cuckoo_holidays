# 🎯 CUCKOO HOLIDAYS - PROJECT KNOWLEDGE BASE

**Last Updated:** December 16, 2025  
**Admin Functionality Status:** 70% Completed  
**Overall System Status:** Advanced Implementation Phase

---

## 📋 PROJECT OVERVIEW

### What is Cuckoo Holidays?
A custom-built **travel website and internal trip management system** for managing:
- Post-booking digital management (offline bookings)
- Trip data, costs, vehicles, food planning, and media
- Customer access (leaders & members) to trip information
- Admin oversight of expenses, profit, distance, fuel usage, vehicle performance

### Key Focus Areas
- ✅ **Operational Efficiency** - Streamlined trip and cost management
- ✅ **Customer Transparency** - Clear cost breakdowns and payment tracking
- ✅ **Brand Credibility** - Showcase completed trips, gallery, testimonials

---

## 🗄️ DATABASE ARCHITECTURE

### Core Tables (from init.sql)

#### **User Management**
- `users` - System-level roles (admin, user)
- `trip_participants` - Per-trip roles (leader, member)

#### **Package & Trip Management**
- `packages` - Tour packages with pricing
- `package_media` - Images/videos for packages
- `trips` - Trip instances with status tracking
- `trip_participants` - Participant list per trip

#### **Trip Planning**
- `itinerary` - Day-wise plans
- `itinerary_places` - Places to visit with costs
- `activities` - Scheduled activities
- `accommodation` - Hotel/room details
- `accommodation_charges` - Additional accommodation costs
- `food_plans` - Daily meal planning
- `food_preferences` - User food preferences (veg/non-veg)

#### **Vehicle & Transport**
- `vehicle_owners` - Company/vendor management
- `vehicles` - Fleet inventory with status tracking
- `drivers` - Driver information
- `acting_drivers` - Temporary/relief drivers
- `transport` - Trip-specific transport assignments

#### **Financial Management**
- `expenses` - Trip-level expenses (hotel, fuel, driver, food, etc.)
- `member_payments` - Individual payment tracking per participant
- `activity_logs` - System activity tracking

#### **Content Management**
- `contacts` - Enquiries from public site
- `trip_media` - Trip photos/videos
- `trip_reviews` - Customer reviews

### Key Fields & Relationships
- **Trip Cost Calculation:** Sum of all expense categories
- **Member Payment Tracking:** Amount payable, amount paid, balance, status
- **Transport Tracking:** Vehicle, driver, KM, fuel consumption, mileage
- **Food Preferences:** Per-meal preference per participant

---

## 👥 USER ROLES & ACCESS CONTROL

### Admin (Super User)
**Full control over the platform**

Manages:
- ✅ Packages (create, edit, delete, media)
- ✅ Trips (create, manage, status updates)
- ✅ Users (create, manage roles)
- ✅ Vehicles & drivers (fleet management)
- ✅ Expenses & payments (tracking)
- ✅ Completed trips (marking, analyzing)
- ✅ Media (uploads, gallery)
- ✅ Reports & analytics

### Team Leader (Per-Trip Role)
**Primary customer for a specific trip**

Can:
- View full trip details
- See group members and their info
- View payment status and balances
- View day-wise food summary
- Update food preferences
- Access trip gallery

### Trip Members
**Friends/family on a trip**

Can:
- View shared trip details
- Update own food preference per day
- View payment status
- View trip gallery

---

## 🏗️ SYSTEM ARCHITECTURE

### Frontend Stack
- **Framework:** React (with Vite)
- **Styling:** Tailwind CSS
- **Routing:** React Router
- **State Management:** React hooks

### Backend Stack
- **Language:** PHP
- **Architecture:** MVC with Controllers
- **Database:** MySQL/MariaDB
- **API:** RESTful endpoints

### Frontend Components Structure
```
src/pages/
├── Admin Pages
│   ├── AdminDashboard.jsx - Main admin menu
│   ├── AdminPackages.jsx - Package listing & management
│   ├── AdminTrips.jsx - Trip listing with filters
│   ├── AdminTripDetails.jsx - Detailed trip management
│   ├── AdminVehicleOwners.jsx - Vehicle owner management
│   ├── AdminVehicles.jsx - Fleet management
│   ├── AdminDrivers.jsx - Driver management
│   └── AdminActingDrivers.jsx - Acting driver management
├── User Pages
│   ├── UserDashboard.jsx - Leader/member dashboard
│   └── TripDetails.jsx - User trip view
├── Public Pages
│   ├── Home.jsx
│   ├── PackagesPage.jsx
│   ├── PackageDetails.jsx
│   ├── TripsPage.jsx
│   ├── Gallery.jsx
│   ├── Services.jsx
│   ├── AboutPage.jsx
│   └── ContactPage.jsx
└── Forms
    ├── PackageForm.jsx - Create/edit packages
    └── PackageMedia.jsx - Manage package media
```

### Backend Controllers
- `Database.php` - Connection management
- `UserController.php` - User operations
- `PackageController.php` - Package management
- `TripController.php` - Trip operations
- `VehicleOwnerController.php` - Owner management
- `VehicleController.php` - Fleet management
- `DriverController.php` - Driver operations
- `ActingDriverController.php` - Acting driver management
- `TransportController.php` - Transport tracking
- `ExpenseController.php` - Expense management
- `TripPlanningController.php` - Itinerary planning
- `FoodPlanController.php` - Food planning
- `ContactController.php` - Enquiry management

---

## ✅ COMPLETED PHASES

### Phase 5 - Admin Package Management ✅
**Status:** 100% Complete

**Completed:**
- Package CRUD operations
- Package media management (upload, reorder, delete)
- Package listing with filters (active/inactive)
- Create, edit, delete packages
- Drag-and-drop media ordering

**Backend APIs:**
- GET/POST/PUT/DELETE `/api/packages`
- GET/POST/DELETE `/api/packages/{id}/media`
- PATCH `/api/packages/{id}` (status)

---

### Phase 6 - Vehicle & Driver Management ✅
**Status:** 100% Complete

**Completed:**
- Vehicle owner management
- Vehicle CRUD operations
- Driver management
- Acting driver management
- Fleet tracking and status management

**Backend APIs:**
- Vehicle owners: GET, POST, PUT, DELETE
- Vehicles: Full CRUD with status
- Drivers: Full CRUD operations
- Acting drivers: Full CRUD operations

---

### Phase 7 - Trip Creation & Management ✅
**Status:** 100% Complete (85% of detailed planning)

**Completed:**
- Trip creation (from package or custom)
- Team leader assignment
- Participant management (add/remove)
- Trip status management (scheduled → ongoing → completed)
- Cost and payment tracking
- Trip code generation (automatic)
- Financial tracking per trip and per member

**Features:**
- ✅ Trip creation and management
- ✅ Participant role management
- ✅ Cost tracking per trip
- ✅ Payment tracking per member
- ✅ Status lifecycle
- ⏳ Detailed itinerary (15% remaining)

**Backend APIs:**
- GET/POST/PUT/DELETE `/api/trips`
- GET/POST/DELETE `/api/trips/{id}/participants`
- GET/PUT `/api/trips/{id}/status`

---

### Phase 8 - Transport, Fuel & KM Tracking ✅
**Status:** 100% Complete

**Completed:**
- Trip-specific transport assignment
- Vehicle and driver assignment per trip
- KM tracking (start KM, end KM, auto-calculated)
- Fuel tracking (litres consumed, price per litre)
- Mileage calculation (KM/litre)
- Transport cost calculation
- Vendor rent cost tracking
- Transport data integration with expenses

**Features:**
- Trip-level transport summary
- Real-time KM and fuel calculations
- Transport cost integration with total expenses
- Vehicle performance analytics

**Backend APIs:**
- GET/POST/PUT `/api/trips/{id}/transport`
- GET `/api/trips/{id}/transport/summary`

---

### Phase 9 - Finance & Payments ✅
**Status:** 100% Complete

**Completed:**
- Trip-level expense tracking
- Member-level payment tracking
- Expense categories (hotel, fuel, driver, food, etc.)
- Auto-calculation of total expenses
- Financial summary with profit calculations
- Payment status tracking (pending, partial, paid)
- Comprehensive financial analytics

**Features:**
- ExpenseTab for active trip management
- TripSummary for completed trip analysis
- Real-time expense calculation
- Member payment grid editing
- Profit margin calculations
- Cost per person analysis

**Backend APIs:**
- GET `/api/trips/{id}/expenses`
- PUT `/api/trips/{id}/expenses`
- GET `/api/trips/{id}/expenses/summary`
- GET `/api/trips/{id}/member-payments`
- PUT `/api/trips/{id}/member-payments`

---

## 🚀 ADMIN FUNCTIONALITY STATUS: 70% COMPLETE

### ✅ COMPLETED (70%)

#### 1. Dashboard & Navigation
- ✅ Admin Dashboard with card-based navigation
- ✅ Links to all admin sections
- ✅ Clean, organized interface

#### 2. Package Management (100%)
- ✅ Package listing with active/inactive filter
- ✅ Create new packages
- ✅ Edit package details
- ✅ Delete packages
- ✅ Media management (upload, reorder, delete)
- ✅ Package status toggle

#### 3. Vehicle & Driver Management (100%)
- ✅ Vehicle owner management
- ✅ Vehicle fleet management with status
- ✅ Driver information tracking
- ✅ Acting driver (backup driver) management
- ✅ License expiry tracking
- ✅ Insurance & FC tracking

#### 4. Trip Management (85%)
- ✅ Trip creation and listing
- ✅ Participant management
- ✅ Trip status management
- ✅ Cost tracking per trip
- ✅ Payment tracking per member
- ✅ Trip code generation
- ✅ Trip filtering (scheduled, ongoing, completed)
- ✅ Trip details page with tabs:
  - Overview (basic info, dates, status)
  - Participants (member list, roles, payments)
  - Itinerary (day plans, places, activities)
  - Accommodation (hotel details)
  - Transport (vehicle, driver, KM, fuel)
  - Expenses (all expense categories)
  - Food Plan (day-wise meals)

#### 5. Expense & Finance Management (100%)
- ✅ Trip-level expense tracking
- ✅ Expense categories (hotel, fuel, driver, food, entry tickets, misc, toll, permit, tax, parking, etc.)
- ✅ Real-time expense calculation
- ✅ Member payment tracking per trip
- ✅ Payment status indicators
- ✅ Profit calculations
- ✅ Financial summaries

#### 6. Transport Tracking (100%)
- ✅ Vehicle and driver assignment per trip
- ✅ KM tracking and calculation
- ✅ Fuel tracking and mileage
- ✅ Transport cost management
- ✅ Transport summary reporting

#### 7. User Interface
- ✅ Mobile-responsive design
- ✅ Tailwind CSS styling
- ✅ Professional look and feel
- ✅ Tab-based organization
- ✅ Collapsible sections
- ✅ Responsive tables/grids

---

### ⏳ REMAINING (30%)

#### 1. Itinerary Details (15%)
- ⏳ Detailed day-wise itinerary editing
- ⏳ Place-specific cost management
- ⏳ Activity scheduling with times
- ⏳ Itinerary item CRUD operations
- ⏳ Visual itinerary timeline

#### 2. Food Planning (10%)
- ⏳ Day-wise meal planning interface
- ⏳ Meal type management (breakfast, lunch, dinner, snacks)
- ⏳ Member preference management per meal
- ⏳ Food cutoff time management
- ⏳ Veg/non-veg preference tracking per member

#### 3. Trip Media & Gallery (5%)
- ⏳ Trip photo/video upload interface
- ⏳ Media gallery management
- ⏳ Thumbnail selection
- ⏳ Display order management
- ⏳ Media visibility controls (during/after trip)

#### 4. Reviews Management (Optional)
- ⏳ Admin review creation/editing
- ⏳ Review approval workflow
- ⏳ Rating system
- ⏳ Public visibility controls

#### 5. Reports & Analytics (Optional)
- ⏳ Profit per trip analysis
- ⏳ Cost per KM analysis
- ⏳ Vehicle performance metrics
- ⏳ Driver performance tracking
- ⏳ Popular destinations reporting

---

## 📊 REQUIREMENTS MAPPING

### Authentication & Authorization
- ✅ Login system (session-based)
- ✅ Role-based access (admin, leader, member)
- ✅ Per-trip role resolution
- ⏳ Account creation flows (admin/self-registration)

### User Dashboards
- ✅ Trip overview display
- ✅ Financial summary (read-only)
- ⏳ Day-wise itinerary
- ⏳ Food preference management
- ⏳ Payment status tracking

### Admin Panel
- ✅ Package management (create, edit, delete, media)
- ✅ Vehicle management (own & rented)
- ✅ Driver management
- ✅ Trip management (create, status, participants)
- ✅ Expense tracking and profit calculation
- ⏳ Review management
- ⏳ Analytics and reporting

---

## 🔑 KEY DATABASE FEATURES

### Trip Cost Management
```
Total Trip Cost = Sum of all expenses:
- Hotel cost
- Fuel cost
- Driver allowance
- Food cost
- Entry ticket cost
- Miscellaneous cost
- Toll fee
- Permit charges
- Interstate tax
- Acting driver allowance
- Parking charges
- Police checkpost fee
```

### Member Payment Tracking
```
Per Member:
- Amount to pay (total cost ÷ group size)
- Amount paid (tracked per member)
- Balance (amount to pay - amount paid)
- Payment status (pending/partial/paid)
```

### Transport Calculations
```
Per Trip:
- Start KM + End KM = Total KM
- Fuel litres consumed
- Mileage = Total KM ÷ Fuel litres
- Fuel cost = Litres × Price per litre
- Vendor rent cost (if rented)
```

### Financial Analysis
```
Per Completed Trip:
- Revenue = Sum of member payments
- Total Expenses = All expense categories
- Profit = Revenue - Expenses
- Profit Margin = (Profit ÷ Revenue) × 100
- Cost per person = Total Expenses ÷ Group size
```

---

## 🔌 API ENDPOINTS (Key ones)

### Trips
- `GET /api/trips` - List all trips
- `POST /api/trips` - Create trip
- `GET /api/trips/:id` - Get trip details
- `PUT /api/trips/:id` - Update trip
- `PATCH /api/trips/:id` - Update status

### Trip Participants
- `GET /api/trips/:id/participants` - Get participants
- `POST /api/trips/:id/participants` - Add participant
- `DELETE /api/trips/:id/participants/:participantId` - Remove

### Expenses
- `GET /api/trips/:id/expenses` - Get trip expenses
- `PUT /api/trips/:id/expenses` - Update expenses
- `GET /api/trips/:id/expenses/summary` - Financial summary

### Member Payments
- `GET /api/trips/:id/member-payments` - Get payments
- `PUT /api/trips/:id/member-payments` - Update payments

### Transport
- `GET /api/trips/:id/transport` - Get transport data
- `POST /api/trips/:id/transport` - Create transport
- `PUT /api/trips/:id/transport` - Update transport

### Packages
- `GET /api/packages` - List packages
- `POST /api/packages` - Create package
- `GET/PUT/DELETE /api/packages/:id` - CRUD operations
- `GET/POST/DELETE /api/packages/:id/media` - Media management

### Vehicles & Drivers
- `GET/POST/PUT/DELETE /api/vehicles` - Fleet management
- `GET/POST/PUT/DELETE /api/drivers` - Driver management
- `GET/POST/PUT/DELETE /api/acting-drivers` - Acting drivers

---

## 💾 DATABASE CONNECTION

**Configuration:** `backend/src/Database.php`
- Host: 127.0.0.1 (configurable via env)
- Port: 3307 (configurable via env)
- Database: cuckoo
- Charset: utf8mb4
- Connection: PDO with exception error mode

---

## 📁 PROJECT STRUCTURE

```
cuckoo/
├── backend/
│   ├── public/
│   │   ├── index.php - Main entry point
│   │   ├── setup.php - Database setup
│   │   └── uploads/ - Media storage
│   └── src/
│       ├── Database.php
│       ├── Controllers/
│       └── Middleware/
├── frontend/
│   ├── src/
│   │   ├── pages/ - React page components
│   │   ├── components/ - Reusable components
│   │   ├── App.jsx - Main router
│   │   └── main.jsx - Entry point
│   ├── public/ - Static assets
│   └── package.json
├── db/
│   └── migrations/
│       ├── init.sql - Database setup
│       └── 2025_*.sql - Schema updates
├── css/ - Global styles
├── js/ - Legacy scripts
└── Documentation files (.md)
```

---

## 🎯 NEXT STEPS TO COMPLETE ADMIN (30%)

### Priority 1: Itinerary Management (15%)
- Implement detailed itinerary editing interface
- Add place management per day
- Implement activity scheduling
- Add cost breakdown per day

### Priority 2: Food Planning (10%)
- Create food plan interface
- Implement meal type management
- Add member preference tracking
- Set food cutoff time

### Priority 3: Trip Media & Gallery (5%)
- Create media upload interface for trips
- Implement gallery management
- Add thumbnail selection
- Control visibility based on trip status

---

## 📝 IMPORTANT NOTES

1. **Trip Roles:** Users have different roles PER trip (not system-wide)
2. **Payment Tracking:** Tracked at both trip level and member level
3. **Expense Categories:** Comprehensive list to cover all trip costs
4. **Transport Integration:** Fuel costs directly integrated with transport data
5. **Completed Trips:** Read-only view for historical data
6. **Status-Based Logic:** Different UI elements shown based on trip status
7. **Mobile Responsive:** All admin pages designed for mobile/tablet access

---

## 🔗 RELATED FILES TO REVIEW

- `init.sql` - Database schema
- `db_schema.md` - Database documentation
- `requirements.txt` - Complete project requirements
- `TODO.md` - Phased implementation plan
- `PHASE_*.md` - Completion reports for each phase
- `ADMIN_TRIP_*.md` - Admin trip fixes and improvements

---

**Generated:** December 16, 2025  
**Purpose:** Comprehensive knowledge base for project understanding and admin development  
**Status:** Ready for Phase 10 - User Dashboards

