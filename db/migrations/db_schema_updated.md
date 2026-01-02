# Database Schema - Complete Reference

**Last Updated:** December 16, 2025  
**Total Tables:** 27  
**Database:** cuckoo (utf8mb4_general_ci / utf8mb4_unicode_ci)

---

## `accommodation`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| trip_id | int | NO | MUL | NULL |  |
| hotel_name | varchar(255) | YES |  | NULL |  |
| room_type | varchar(120) | YES |  | NULL |  |
| rooms_count | int | YES |  | NULL |  |
| charge_amount | decimal(10,2) | YES |  | 0.00 |  |
| check_in | date | YES |  | NULL |  |
| check_out | date | YES |  | NULL |  |
| notes | text | YES |  | NULL |  |
| created_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

---

## `accommodation_charges`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| trip_id | int | NO | MUL | NULL |  |
| accommodation_id | int | NO | MUL | NULL |  |
| amount | decimal(10,2) | NO |  | 0.00 |  |
| description | varchar(255) | YES |  | NULL |  |
| charge_date | date | YES |  | NULL |  |
| created_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

---

## `acting_drivers` ⭐ NEW

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| name | varchar(255) | NO | MUL | NULL |  |
| phone | varchar(20) | NO | MUL | NULL |  |
| license_number | varchar(50) | YES |  | NULL |  |
| license_expiry | date | YES |  | NULL |  |
| address | text | YES |  | NULL |  |
| emergency_contact | varchar(20) | YES |  | NULL |  |
| notes | text | YES |  | NULL |  |
| created_at | timestamp | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |
| updated_at | timestamp | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED on update CURRENT_TIMESTAMP |

---

## `activities`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| trip_id | int | NO | MUL | NULL |  |
| day_number | int | YES |  | NULL |  |
| time_slot | enum('morning','afternoon','evening') | YES |  | morning |  |
| activity_name | varchar(255) | YES |  | NULL |  |
| start_time | time | YES |  | NULL |  |
| end_time | time | YES |  | NULL |  |
| location | varchar(255) | YES |  | NULL |  |
| included | tinyint(1) | YES |  | 0 |  |
| extra_pay | decimal(10,2) | YES |  | 0.00 |  |
| notes | text | YES |  | NULL |  |
| cost | decimal(10,2) | YES |  | 0.00 |  |
| display_order | int | YES |  | 0 |  |

---

## `activity_logs`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| user_id | int | YES | MUL | NULL |  |
| trip_id | int | YES | MUL | NULL |  |
| action | varchar(255) | YES |  | NULL |  |
| module | varchar(120) | YES |  | NULL |  |
| created_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

---

## `contacts`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| name | varchar(255) | NO |  | NULL |  |
| phone | varchar(50) | NO |  | NULL |  |
| destination | varchar(255) | YES |  | NULL |  |
| travel_date | date | YES |  | NULL |  |
| message | text | YES |  | NULL |  |
| created_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

---

## `drivers`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| name | varchar(255) | NO |  | NULL |  |
| phone | varchar(50) | YES |  | NULL |  |
| license_number | varchar(255) | YES |  | NULL |  |
| license_expiry | date | YES |  | NULL |  |
| created_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

---

## `expenses`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| trip_id | int | NO | MUL | NULL |  |
| hotel_cost | decimal(10,2) | YES |  | 0.00 |  |
| fuel_cost | decimal(10,2) | YES |  | 0.00 |  |
| driver_allowance | decimal(10,2) | YES |  | 0.00 |  |
| food_cost | decimal(10,2) | YES |  | 0.00 |  |
| entry_ticket_cost | decimal(10,2) | YES |  | 0.00 |  |
| misc_cost | decimal(10,2) | YES |  | 0.00 |  |
| toll_fee | decimal(10,2) | YES |  | 0.00 |  |
| permit_charges | decimal(10,2) | YES |  | 0.00 |  |
| interstate_tax | decimal(10,2) | YES |  | 0.00 |  |
| acting_driver_allowance | decimal(10,2) | YES |  | 0.00 |  |
| parking_charges | decimal(10,2) | YES |  | 0.00 |  |
| police_checkpost_fee | decimal(10,2) | YES |  | 0.00 |  |
| total_expense | decimal(12,2) | YES |  | NULL | VIRTUAL GENERATED |
| created_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

---

## `food_plan`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| trip_id | int | NO | MUL | NULL |  |
| day_number | int | YES |  | NULL |  |
| meal_type | varchar(50) | YES |  | NULL |  |
| notes | text | YES |  | NULL |  |

---

## `food_plans`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| trip_id | int | NO | MUL | NULL |  |
| day_number | int | NO |  | NULL |  |
| meal_type | enum('breakfast','lunch','dinner','snacks') | NO | MUL | NULL |  |
| meal_description | text | YES |  | NULL |  |
| expense_amount | decimal(10,2) | YES |  | 0.00 |  |
| location | varchar(255) | YES |  | NULL |  |
| time | time | YES |  | NULL |  |
| notes | text | YES |  | NULL |  |
| created_at | timestamp | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |
| updated_at | timestamp | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED on update CURRENT_TIMESTAMP |

---

## `food_preferences` ⭐ UPDATED

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| food_plan_id | int | NO | MUL | NULL |  |
| user_id | int | NO | MUL | NULL |  |
| preference | enum('veg','non-veg') | NO |  | NULL |  |
| created_at | timestamp | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |
| updated_at | timestamp | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED on update CURRENT_TIMESTAMP |

---

## `itinerary`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| trip_id | int | NO | MUL | NULL |  |
| day_number | int | YES |  | NULL |  |
| date | date | YES |  | NULL |  |
| morning_plan | text | YES |  | NULL |  |
| afternoon_plan | text | YES |  | NULL |  |
| evening_plan | text | YES |  | NULL |  |
| notes | text | YES |  | NULL |  |
| created_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

---

## `itinerary_activities` ⭐ NEW

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| trip_id | int | NO | MUL | NULL |  |
| day_number | int | NO |  | NULL |  |
| time_slot | enum('morning','afternoon','evening') | NO |  | NULL |  |
| activity_name | varchar(255) | NO |  | NULL |  |
| start_time | time | YES |  | NULL |  |
| end_time | time | YES |  | NULL |  |
| location | varchar(255) | YES |  | NULL |  |
| cost | decimal(10,2) | YES |  | 0.00 |  |
| notes | text | YES |  | NULL |  |
| display_order | int | YES |  | 0 |  |
| created_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

---

## `itinerary_places`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| trip_id | int | NO | MUL | NULL |  |
| day_number | int | YES |  | NULL |  |
| place_name | varchar(255) | YES |  | NULL |  |
| entry_ticket_required | tinyint(1) | YES |  | 0 |  |
| entry_ticket_cost | decimal(10,2) | YES |  | 0.00 |  |
| notes | text | YES |  | NULL |  |
| created_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

---

## `member_payments`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| trip_id | int | NO | MUL | NULL |  |
| user_id | int | NO | MUL | NULL |  |
| amount_to_pay | decimal(12,2) | YES |  | NULL |  |
| amount_paid | decimal(12,2) | YES |  | NULL |  |
| payment_status | enum('Pending','Partial','Paid') | YES |  | Pending |  |
| updated_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED on update CURRENT_TIMESTAMP |

---

## `package_media`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| package_id | int | NO | MUL | NULL |  |
| media_type | enum('image','video') | YES |  | image |  |
| file_path | varchar(1024) | NO |  | NULL |  |
| caption | varchar(512) | YES |  | NULL |  |
| display_order | int | YES |  | 0 |  |
| created_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

---

## `packages`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| package_name | varchar(255) | NO |  | NULL |  |
| slug | varchar(255) | NO | UNI | NULL |  |
| package_type | varchar(80) | YES |  | NULL |  |
| source_city | varchar(120) | YES |  | NULL |  |
| destination | varchar(255) | YES |  | NULL |  |
| duration_days | int | YES |  | 0 |  |
| duration_nights | int | YES |  | 0 |  |
| price_per_head | decimal(10,2) | YES |  | 0.00 |  |
| minimum_pax | int | YES |  | 1 |  |
| inclusions | text | YES |  | NULL |  |
| exclusions | text | YES |  | NULL |  |
| highlights | text | YES |  | NULL |  |
| status | enum('active','inactive') | YES |  | active |  |
| created_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |
| updated_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED on update CURRENT_TIMESTAMP |

---

## `payments`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| trip_id | int | NO | MUL | NULL |  |
| total_package_cost | decimal(12,2) | YES |  | NULL |  |
| amount_received | decimal(12,2) | YES |  | NULL |  |
| balance_amount | decimal(12,2) | YES |  | NULL | VIRTUAL GENERATED |
| payment_status | enum('pending','partial','paid') | YES |  | pending |  |
| created_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

---

## `place_expenses`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| trip_id | int | NO | MUL | NULL |  |
| place_id | int | NO | MUL | NULL |  |
| amount | decimal(10,2) | NO |  | 0.00 |  |
| description | varchar(255) | YES |  | NULL |  |
| expense_date | date | YES |  | NULL |  |
| created_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

---

## `transport` ⭐ UPDATED

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| trip_id | int | NO | MUL | NULL |  |
| vehicle_id | int | YES | MUL | NULL |  |
| driver_id | int | YES | MUL | NULL |  |
| acting_driver_id | int | YES | MUL | NULL |  |
| start_km | int | YES |  | NULL |  |
| end_km | int | YES |  | NULL |  |
| total_km | int | YES |  | NULL | VIRTUAL GENERATED |
| fuel_litres | decimal(10,2) | YES |  | NULL |  |
| fuel_price_per_litre | decimal(10,2) | YES |  | NULL |  |
| mileage | decimal(10,2) | YES |  | NULL | VIRTUAL GENERATED |
| rent_cost | decimal(10,2) | YES |  | 0.00 |  |
| created_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

---

## `trip_media`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| trip_id | int | NO | MUL | NULL |  |
| media_type | enum('image','video') | YES |  | NULL |  |
| file_path | varchar(1024) | YES |  | NULL |  |
| is_thumbnail | tinyint(1) | YES |  | 0 |  |
| visible_to_public | tinyint(1) | YES |  | 1 |  |
| uploaded_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

---

## `trip_participants`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| trip_id | int | NO | MUL | NULL |  |
| user_id | int | NO | MUL | NULL |  |
| role_in_trip | enum('leader','member') | YES |  | member |  |
| room_sharing | varchar(120) | YES |  | NULL |  |
| joined_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

---

## `trip_reviews`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| trip_id | int | NO | MUL | NULL |  |
| user_id | int | YES | MUL | NULL |  |
| rating | tinyint | YES |  | 5 |  |
| review | text | YES |  | NULL |  |
| created_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

---

## `trips`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| trip_code | varchar(120) | YES | UNI | NULL |  |
| trip_name | varchar(255) | YES |  | NULL |  |
| package_id | int | YES | MUL | NULL |  |
| start_date | date | YES |  | NULL |  |
| end_date | date | YES |  | NULL |  |
| total_days | int | YES |  | NULL |  |
| total_nights | int | YES |  | NULL |  |
| group_size | int | YES |  | NULL |  |
| status | enum('scheduled','ongoing','completed','cancelled') | YES |  | scheduled |  |
| pickup_point | varchar(255) | YES |  | NULL |  |
| drop_point | varchar(255) | YES |  | NULL |  |
| emergency_contact | varchar(255) | YES |  | NULL |  |
| food_edit_cutoff | datetime | YES |  | NULL |  |
| notes | text | YES |  | NULL |  |
| created_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

---

## `users`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| name | varchar(255) | NO |  | NULL |  |
| phone | varchar(50) | YES |  | NULL |  |
| email | varchar(255) | YES | UNI | NULL |  |
| password | varchar(255) | YES |  | NULL |  |
| role | enum('admin','user') | YES |  | user |  |
| status | enum('active','inactive') | YES |  | active |  |
| created_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |
| updated_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED on update CURRENT_TIMESTAMP |

---

## `vehicle_owners`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| name | varchar(255) | NO |  | NULL |  |
| contact | varchar(255) | YES |  | NULL |  |
| owner_type | enum('company','vendor') | YES |  | company |  |
| created_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

---

## `vehicles`

| Column | Type | Null | Key | Default | Extra |
|--------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| owner_id | int | YES | MUL | NULL |  |
| vehicle_number | varchar(100) | NO | UNI | NULL |  |
| vehicle_type | varchar(120) | YES |  | NULL |  |
| seating_capacity | int | YES |  | 0 |  |
| fuel_type | enum('Petrol','Diesel','CNG','Electric') | YES |  | Diesel |  |
| insurance_expiry | date | YES |  | NULL |  |
| fc_expiry | date | YES |  | NULL |  |
| permit_expiry | date | YES |  | NULL |  |
| is_active | tinyint(1) | YES |  | 1 |  |
| created_at | datetime | YES |  | CURRENT_TIMESTAMP | DEFAULT_GENERATED |

---

## Key Notes

- ⭐ **NEW**: Tables/columns added in latest updates
- **All tables use UTF-8 MB4 encoding** for full Unicode support
- **Foreign keys** use CASCADE on DELETE for data integrity
- **Virtual columns** used for calculated fields (total_km, mileage, total_expense, balance_amount)
- **Timestamps** use DEFAULT CURRENT_TIMESTAMP for automatic tracking
- **Unique constraints** prevent duplicate entries (email, trip_code, slug, vehicle_number, food_plan_id+user_id)
