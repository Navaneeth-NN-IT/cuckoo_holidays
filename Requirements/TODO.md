🔹 PHASE 1 — DATABASE DESIGN & SETUP
1.1 Core Tables

users

packages

package_media

trips

trip_participants

itinerary

itinerary_places

activities

food_plan

food_preferences

accommodation

transport

expenses

payments

member_payments

complimentary_items

trip_media

trip_notes

trip_reviews

activity_logs

1.2 Vehicle & Transport Management

vehicle_owners (company / vendor)

vehicles (own & rented)

drivers

transport linked to:

trip

vehicle

driver

fuel

mileage

rent cost

1.3 Business Rules

One leader per trip

Same user can join multiple trips with different roles

Food preference editable per day

Food preference cutoff supported

Trip-level and member-level payment tracking

Completed trips stored permanently

🔹 PHASE 2 — AUTHENTICATION & ROLE LOGIC
2.1 Authentication

Login

Logout

Session handling

2.2 Role Resolution

Admin (system-level)

User (role resolved per trip using trip_participants)

🔹 PHASE 3 — NAVIGATION STRUCTURE
3.1 Public Navbar

Home

Packages

Trips

Gallery

About Us

Services

Contact

WhatsApp CTA

3.2 User Navbar (After Login)

Dashboard

My Trip

Group Members

Food Preferences

Payments

Trip Gallery

Logout

3.3 Admin Navbar

Dashboard

Packages

Trips

Completed Trips

Vehicles

Drivers

Reviews

Reports

Logout

🔹 PHASE 4 — PUBLIC WEBSITE PAGES
4.1 Home Page

Hero section

Brand highlights

Featured packages

Featured completed trips

Call-to-action buttons

4.2 Packages Listing Page

List all active packages

Filter by type

Price per head

Duration

CTA for enquiry

4.3 Package Details Page

Package overview

Inclusions & exclusions

Highlights

Photos & videos

Pricing details

Enquiry / WhatsApp CTA

4.4 Trips Page (Completed Trips Listing)

Thumbnail-based grid

Trip name

Destination

Duration

Package type

Year / month filters

4.5 Trip Detail Page (Public)

Trip banner thumbnail

Trip name & destination

Dates & duration

Package used

Day-wise itinerary summary

Places visited

Activities

Photos & videos

Customer reviews

CTA: “Plan a similar trip”

4.6 Gallery Page

Combined media from completed trips

Filter by destination / year

4.7 About Us Page

Company introduction

Vision & mission

Experience

Why Cuckoo Holidays

4.8 Services Page

Domestic tours

International tours

College trips

Corporate trips

Custom itinerary planning

Vehicle services

4.9 Contact Page

Address

Phone

WhatsApp

Email

Google map

Enquiry form

🔹 PHASE 5 — ADMIN PACKAGE MANAGEMENT
5.1 Package Management

Create package

Edit package

Activate / deactivate package

5.2 Package Media

Upload images

Upload videos

Set display order

🔹 PHASE 6 — VEHICLE & DRIVER MANAGEMENT (ADMIN)
6.1 Vehicle Owners

Add company owner

Add transport vendors

6.2 Vehicles

Add own vehicles

Add rented vehicles

Set seating capacity

Track insurance / FC / permit expiry

Activate / deactivate vehicles

6.3 Drivers

Add drivers

License details

Assign to trips

🔹 PHASE 7 — TRIP CREATION & MANAGEMENT (ADMIN)
7.1 Create Trip

Create trip from package

Create custom trip

Assign leader

Generate trip code

7.2 Manage Trip Participants

Add members

Assign role per trip

Prevent duplicate participants

7.3 Trip Planning

Add itinerary (day-wise)

Add places visited

Add activities

Add accommodation

Add food plan

Add complimentary items

Add trip notes

🔹 PHASE 8 — TRANSPORT, FUEL & KM TRACKING

Assign vehicle to trip

Assign driver

Enter start & end KM

Enter fuel litres

Enter fuel price

Auto-calculate:

Total KM

Mileage

Enter vendor rent cost (if applicable)

🔹 PHASE 9 — FINANCE & PAYMENTS
9.1 Trip-Level Finance

Enter total package cost

Track amount received

Track balance

9.2 Member-Level Payments

Set amount per member

Update payment status

Leader can view member payment summary

🔹 PHASE 10 — USER DASHBOARDS
10.1 Leader Dashboard

Trip overview

Group members list

Member payment status

Day-wise food summary

Trip gallery

10.2 Member Dashboard

Trip details

Update food preference per day

View payment status

View trip media

🔹 PHASE 11 — COMPLETED TRIP MANAGEMENT
11.1 Admin Actions

Mark trip as completed

Upload trip photos & videos

Select thumbnail image

Add or approve reviews

Control public visibility

11.2 System Behaviour

Completed trips appear in:

Trips page

Gallery page

Home page (if featured)

🔹 PHASE 12 — REVIEWS MODULE

Admin adds reviews

Optional user-submitted reviews

Rating system

Public visibility control

🔹 PHASE 13 — REPORTS & ANALYTICS (ADMIN)

Profit per trip

Cost per KM

Fuel efficiency

Vehicle performance

Vendor vs own vehicle comparison

Popular destinations

Repeat customers

🔹 PHASE 14 — SECURITY & LOGGING

Role-based access control

Session validation

Input sanitization

Activity logs

Media access control

🔹 PHASE 15 — TESTING

Public site flow

Admin operations

Leader/member permissions

Vehicle & fuel tracking

Completed trip visibility

Mobile responsiveness

🔹 PHASE 16 — DEPLOYMENT & HANDOVER

Build frontend

Deploy backend

Configure database

Setup uploads

Admin training

Final demo