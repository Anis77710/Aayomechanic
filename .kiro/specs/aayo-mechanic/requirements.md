# Requirements Document

## Introduction

Aayo Mechanic is a Vehicle Service Marketplace Platform for the Kathmandu Valley. It connects vehicle owners (bike, scooter, delivery, and ride-sharing riders) with verified mechanics and workshops through a web application. The platform enables customers to book vehicle maintenance and repair services online, track their bookings in real time, request emergency roadside assistance, and rate service quality. Mechanics receive and manage jobs through the platform, while admins oversee users, workshops, bookings, and revenue analytics.

The MVP targets 1,000+ registered users, 30+ partner workshops, and 500+ monthly bookings within six months of launch.

---

## Glossary

- **Customer**: A registered user who owns a vehicle and books services through the platform.
- **Mechanic**: A verified service provider who receives, accepts, and fulfills vehicle service bookings.
- **Admin**: A platform operator who manages users, workshops, bookings, and views analytics.
- **Booking**: A service request created by a Customer that is fulfilled by a Mechanic.
- **System**: The Aayo Mechanic web application and its backend services collectively.
- **Auth_Service**: The component responsible for user registration, login, and password management.
- **Vehicle_Registry**: The component that stores and manages a Customer's vehicle information.
- **Booking_Engine**: The component that creates, assigns, tracks, and updates Bookings.
- **Emergency_Service**: The component that handles real-time emergency breakdown requests.
- **Notification_Service**: The component that delivers in-app notifications to users.
- **Review_Service**: The component that collects and stores ratings and reviews for completed Bookings.
- **Admin_Dashboard**: The component that exposes management and analytics capabilities to Admins.
- **JWT**: JSON Web Token, used for stateless authentication.
- **NPR**: Nepalese Rupee, the currency used for all pricing.
- **Booking Status**: The lifecycle state of a Booking — one of: Pending, Accepted, Mechanic Assigned, On The Way, In Progress, Completed, Cancelled.

---

## Requirements

### Requirement 1: Customer Registration and Login

**User Story:** As a vehicle owner, I want to register and log in to the platform, so that I can book and track vehicle services.

#### Acceptance Criteria

1. WHEN a visitor submits a registration form with a unique email address, a phone number containing 7–15 digits, a non-empty name, and a password of at least 8 characters, THE Auth_Service SHALL create a new Customer account, store the password as a bcrypt hash, and return a signed JWT.
2. WHEN a visitor submits a registration form with an email address that already exists in the system, THE Auth_Service SHALL return a 409 Conflict error indicating the email is already in use.
3. WHEN a registered Customer submits valid login credentials (email and password), THE Auth_Service SHALL return a JWT valid for 24 hours containing the Customer's ID and role.
4. IF a Customer submits an incorrect password or unregistered email during login, THEN THE Auth_Service SHALL return a 401 Unauthorized error without revealing which field is incorrect.
5. WHEN a Customer submits a forgot-password request with a registered email address, THE Auth_Service SHALL generate a single-use password-reset token, store a hashed copy with a 1-hour expiry, and send a reset link to that email address within 60 seconds.
6. WHEN a Customer submits a new password using a valid, unexpired password-reset link, THE Auth_Service SHALL update the Customer's password as a bcrypt hash and immediately invalidate the reset token.
7. IF a Customer submits a forgot-password request with an email address that is not registered, THEN THE Auth_Service SHALL return the same confirmation response as a successful request to avoid user enumeration.

---

### Requirement 2: Mechanic Registration and Profile Verification

**User Story:** As a mechanic, I want to register on the platform and have my profile verified, so that I can receive and fulfill service bookings.

#### Acceptance Criteria

1. WHEN a mechanic submits a registration form with a non-empty name, a phone number containing 7–15 digits, a unique email address, a password of at least 8 characters, a non-negative integer for years of experience, and a non-empty workshop name, THE Auth_Service SHALL create a new Mechanic account with verified set to false and status set to "available".
2. IF a mechanic submits a registration form with any required field missing or invalid (name empty, phone not 7–15 digits, password fewer than 8 characters, experience negative), THEN THE Auth_Service SHALL return a 400 Bad Request error identifying the invalid fields.
3. WHILE a Mechanic account has a verified status of false, THE Booking_Engine SHALL exclude that Mechanic from job assignment and availability searches.
4. WHEN an Admin approves a Mechanic's profile, THE Admin_Dashboard SHALL set the Mechanic's verified status to true.
5. WHEN a verified Mechanic submits valid login credentials, THE Auth_Service SHALL return a JWT valid for 24 hours containing the Mechanic's ID and role.
6. IF the Auth_Service encounters a system error while issuing a JWT after successful credential validation, THEN THE Auth_Service SHALL return a 500 Internal Server Error without creating a partial session.
7. IF an unverified Mechanic submits valid login credentials, THEN THE Auth_Service SHALL return a 403 Forbidden error indicating the account is pending verification.
8. IF a mechanic submits a registration form with an email address that already exists in the system, THEN THE Auth_Service SHALL return a 409 Conflict error indicating the email is already in use.

---

### Requirement 3: Vehicle Management

**User Story:** As a Customer, I want to add and manage my vehicles, so that I can associate them with service bookings.

#### Acceptance Criteria

1. WHEN an authenticated Customer submits a vehicle form with vehicle type, brand, model, registration number, and a year between 1980 and the current year inclusive, THE Vehicle_Registry SHALL save the vehicle and associate it with the Customer's account.
2. IF an authenticated Customer submits a vehicle form with a registration number that already exists among that Customer's vehicles, THEN THE Vehicle_Registry SHALL return a 409 Conflict error indicating the registration number is already in use.
3. IF the Vehicle_Registry encounters a validation or database error while saving a new vehicle, THEN THE Vehicle_Registry SHALL return a 500 Internal Server Error and not persist a partial vehicle record.
4. WHEN an authenticated Customer requests a list of their vehicles, THE Vehicle_Registry SHALL return all vehicles associated with that Customer's account.
5. WHEN an authenticated Customer submits updated details for an existing vehicle, THE Vehicle_Registry SHALL overwrite the vehicle record with the new details.
6. IF an authenticated Customer submits an update for a vehicle and the update fails due to validation or database issues, THEN THE Vehicle_Registry SHALL return a descriptive error and leave the existing vehicle record unchanged.
7. WHEN an authenticated Customer requests deletion of a vehicle that has no active Bookings (no Booking in Pending, Accepted, Mechanic Assigned, On The Way, or In Progress status), THE Vehicle_Registry SHALL remove the vehicle record.
8. IF a Customer requests deletion of a vehicle that has at least one active Booking, THEN THE Vehicle_Registry SHALL return a 409 Conflict error indicating the vehicle cannot be removed while a Booking is active.

---

### Requirement 4: Service Catalogue

**User Story:** As a Customer, I want to view available service types and their prices, so that I can choose the right service when booking.

#### Acceptance Criteria

1. THE System SHALL seed the service catalogue on first deployment with at minimum: Oil Change (NPR 1,000), Brake Service, Chain Adjustment, Battery Replacement, and General Servicing.
2. WHEN any authenticated user requests the service catalogue, THE System SHALL return each service's name, description, and price in NPR, ordered by service name ascending.
3. WHEN an Admin creates a new service entry with a unique name, non-empty description, and a price greater than 0 NPR, THE System SHALL add the entry to the service catalogue and return the created entry.
4. IF an Admin creates a new service entry with a name that already exists in the catalogue, THEN THE System SHALL return a 409 Conflict error and not create a duplicate entry.
5. WHEN an Admin updates the price of an existing service to a value greater than 0 NPR, THE System SHALL store the new price and apply it to all Bookings created after the update, leaving existing Bookings unchanged.

---

### Requirement 5: Service Booking

**User Story:** As a Customer, I want to book a mechanic for a specific service, so that I can get my vehicle repaired or maintained at a chosen time and location.

#### Acceptance Criteria

1. WHEN an authenticated Customer submits a booking request with a registered vehicle ID, a valid service catalogue entry ID, a future date and time, and valid latitude/longitude coordinates, THE Booking_Engine SHALL create a new Booking with a status of Pending.
2. WHEN a Booking is created, THE Booking_Engine SHALL store the provided latitude and longitude as the service location on the Booking record.
3. IF a Customer submits a booking request without selecting a registered vehicle, THEN THE Booking_Engine SHALL return a 400 Bad Request error requiring a vehicle selection.
4. IF a Customer submits a booking request with a date and time in the past, THEN THE Booking_Engine SHALL return a 400 Bad Request error requiring a future date and time.
5. IF a Customer submits a booking request with a service ID that does not exist in the catalogue, THEN THE Booking_Engine SHALL return a 400 Bad Request error indicating the service is invalid.
6. WHEN a new Booking is created, THE Notification_Service SHALL attempt to send a confirmation notification to the Customer displaying the Booking reference; the Booking creation SHALL succeed even if the notification fails.
7. WHEN a Customer requests their booking history, THE Booking_Engine SHALL return all Bookings associated with that Customer, ordered by booking date descending.
8. IF a Customer submits a booking request without valid latitude/longitude coordinates, THEN THE Booking_Engine SHALL return a 400 Bad Request error requiring a valid location.

---

### Requirement 6: Booking Management by Mechanic

**User Story:** As a Mechanic, I want to accept or reject job requests and update service status, so that I can manage my workload and keep Customers informed.

#### Acceptance Criteria

1. WHEN an Admin assigns a Booking in Pending status to a verified Mechanic, THE Booking_Engine SHALL update the Booking status to Mechanic Assigned and attempt to notify the Mechanic via the Notification_Service; the status update SHALL proceed even if the notification fails.
2. WHEN an assigned Mechanic accepts a Booking in Mechanic Assigned status, THE Booking_Engine SHALL update the Booking status to Accepted and attempt to notify the Customer via the Notification_Service; the status update SHALL proceed even if the notification fails.
3. WHEN an assigned Mechanic rejects a Booking in Mechanic Assigned status, THE Booking_Engine SHALL update the Booking status to Pending and attempt to notify the Admin via the Notification_Service; the status update SHALL proceed even if the notification fails.
4. IF a Mechanic attempts to accept or reject a Booking that is not in Mechanic Assigned status, THEN THE Booking_Engine SHALL return a 409 Conflict error and not change the Booking status.
5. WHEN an accepted Mechanic updates their status to travelling, THE Booking_Engine SHALL update the Booking status to On The Way and attempt to notify the Customer via the Notification_Service; the status update SHALL proceed even if the notification fails.
6. WHEN a Mechanic begins work on the vehicle, THE Booking_Engine SHALL update the Booking status to In Progress and attempt to notify the Customer via the Notification_Service; the status update SHALL proceed even if the notification fails.
7. WHEN a Mechanic marks a Booking as complete, THE Booking_Engine SHALL update the Booking status to Completed and attempt to notify the Customer via the Notification_Service; the status update SHALL proceed even if the notification fails.
8. WHEN a Mechanic uploads service photos for a Booking, THE System SHALL accept up to 10 images per Booking, upload each to Cloudinary, and attach the returned image URLs to the Booking record.

---

### Requirement 7: Booking Tracking

**User Story:** As a Customer, I want to track the real-time status of my booking, so that I know when the mechanic will arrive and when my vehicle will be ready.

#### Acceptance Criteria

1. WHEN an authenticated Customer requests the details of one of their Bookings, THE Booking_Engine SHALL return the current Booking Status, the assigned Mechanic's name and phone number (if assigned), the service name and price, the booking date and time, and the service location coordinates.
2. THE Booking_Engine SHALL enforce that Booking Status transitions follow only this sequence: Pending → Accepted → Mechanic Assigned → On The Way → In Progress → Completed.
3. THE Booking_Engine SHALL permit transition from any active status (Pending, Accepted, Mechanic Assigned, On The Way, In Progress) to Cancelled by the Customer or Admin.
4. IF a status transition is requested that does not follow the permitted sequence, THEN THE Booking_Engine SHALL return a 409 Conflict error and leave the Booking Status unchanged.
5. WHEN a Booking Status changes, THE Notification_Service SHALL attempt to deliver an in-app notification to the Customer within 5 seconds; a delivery failure SHALL not revert the status change.
6. IF an authenticated Customer requests details of a Booking that does not belong to their account, THEN THE Booking_Engine SHALL return a 403 Forbidden error.

---

### Requirement 8: Emergency Breakdown Request

**User Story:** As a Customer, I want to request immediate roadside assistance, so that I can get help when my vehicle breaks down unexpectedly.

#### Acceptance Criteria

1. WHEN an authenticated Customer submits an emergency request with a valid vehicle ID, their current latitude and longitude coordinates, THE Emergency_Service SHALL identify all verified Mechanics with a status of "available" within a 10 km radius using Haversine distance calculation.
2. IF at least one available Mechanic is found within the search radius, THEN THE Emergency_Service SHALL create an emergency Booking with status Pending and type "emergency", linked to the Customer's vehicle.
3. WHEN an emergency Booking is created, THE Emergency_Service SHALL send a notification to the single nearest available Mechanic within 10 seconds of the request.
4. WHEN an emergency Booking is created, THE Emergency_Service SHALL attempt to send a confirmation notification to the Customer; the Booking creation SHALL proceed even if this notification fails.
5. IF no available Mechanic is found within the 10 km radius, THEN THE Emergency_Service SHALL return a 404 response informing the Customer that no mechanics are currently available nearby.
6. WHEN a Mechanic accepts an emergency Booking, THE Emergency_Service SHALL update the Mechanic's status to "busy" and attempt to notify the Customer with the Mechanic's name and estimated time of arrival; the status update SHALL proceed even if the notification fails.
7. IF a second Mechanic attempts to accept an emergency Booking that has already been accepted, THEN THE Emergency_Service SHALL return a 409 Conflict error indicating the Booking is no longer available.
8. WHEN an emergency Booking reaches Completed or Cancelled status, THE Emergency_Service SHALL update the assigned Mechanic's status back to "available".
9. WHILE a Mechanic's status is "busy", THE Emergency_Service SHALL exclude that Mechanic from all emergency search results.

---

### Requirement 9: Ratings and Reviews

**User Story:** As a Customer, I want to rate and review a mechanic after a completed service, so that I can share my experience and help others choose reliable mechanics.

#### Acceptance Criteria

1. WHEN a Booking status transitions to Completed, THE Review_Service SHALL mark that Booking as eligible for a Customer review.
2. WHEN an authenticated Customer submits a review with an integer rating between 1 and 5 inclusive and a non-empty comment for a Completed Booking, THE Review_Service SHALL save the review associated with the Booking ID, Customer ID, and Mechanic ID.
3. IF a Customer submits a review with a rating outside the range 1–5 or an empty comment, THEN THE Review_Service SHALL return a 400 Bad Request error identifying the invalid fields.
4. IF a Customer submits a review for a Booking that is not in Completed status, THEN THE Review_Service SHALL return a 422 Unprocessable Entity error indicating the service must be completed before a review can be submitted.
5. IF a Customer attempts to submit more than one review for the same Booking, THEN THE Review_Service SHALL return a 409 Conflict error indicating a review has already been submitted.
6. WHEN a Mechanic's profile is requested, THE Review_Service SHALL return the Mechanic's average rating calculated from all submitted reviews, rounded to one decimal place, and the total review count.

---

### Requirement 10: Notifications

**User Story:** As a user, I want to receive in-app notifications for important events, so that I am informed of updates without having to check the platform manually.

#### Acceptance Criteria

1. WHEN the Notification_Service creates a notification for a user, THE System SHALL store the notification with a read status of false and a creation timestamp.
2. WHEN an authenticated user requests their notifications, THE System SHALL return the 100 most recent notifications for that user ordered by creation date descending.
3. WHEN an authenticated user marks a notification as read, THE System SHALL update that notification's read status to true.
4. IF an authenticated user attempts to mark a notification as read that does not exist or does not belong to their account, THEN THE System SHALL return a 404 Not Found error.
5. WHEN an authenticated user requests their unread notification count, THE System SHALL return the integer count of notifications with a read status of false for that user.

---

### Requirement 11: Admin Dashboard

**User Story:** As an Admin, I want to manage users, workshops, bookings, and mechanics, and view platform analytics, so that I can operate and grow the platform effectively.

#### Acceptance Criteria

1. WHEN an authenticated Admin requests platform statistics, THE Admin_Dashboard SHALL return the total count of registered Customers, verified Mechanics, Bookings grouped by each status, and total commission revenue in NPR.
2. WHEN an authenticated Admin requests the list of all Bookings, THE Admin_Dashboard SHALL return all Bookings with Customer name, Mechanic name (if assigned), service type, booking date, and current status, ordered by booking date descending.
3. WHEN an authenticated Admin assigns a verified Mechanic to a Booking in Pending status, THE Admin_Dashboard SHALL update the Booking status to Mechanic Assigned.
4. IF an authenticated Admin attempts to assign a Mechanic to a Booking that is not in Pending status, THEN THE Admin_Dashboard SHALL return a 409 Conflict error and not change the Booking status.
5. IF an authenticated Admin attempts to assign an unverified Mechanic to a Booking, THEN THE Admin_Dashboard SHALL return a 422 Unprocessable Entity error indicating the Mechanic must be verified first.
6. WHEN an authenticated Admin cancels a Booking in any active status (Pending, Accepted, Mechanic Assigned, On The Way, In Progress), THE Admin_Dashboard SHALL update the Booking status to Cancelled and attempt to notify the Customer and assigned Mechanic (if any) via the Notification_Service; the cancellation SHALL proceed even if one or both notifications fail.
7. IF an authenticated Admin attempts to cancel a Booking that is already in Completed or Cancelled status, THEN THE Admin_Dashboard SHALL return a 409 Conflict error and not change the Booking status.
8. WHEN an authenticated Admin requests the list of Mechanic accounts, THE Admin_Dashboard SHALL return each Mechanic's name, workshop name, verified status, and average rating.
9. WHEN an authenticated Admin verifies a Mechanic whose verified status is false, THE Admin_Dashboard SHALL set that Mechanic's verified status to true and attempt to notify the Mechanic via the Notification_Service; the update SHALL proceed even if the notification fails.
10. IF an authenticated Admin attempts to verify a Mechanic whose verified status is already true, THEN THE Admin_Dashboard SHALL return a 409 Conflict error indicating the Mechanic is already verified.

---

### Requirement 12: Role-Based Access Control

**User Story:** As a platform operator, I want all API endpoints to enforce role-based access, so that Customers, Mechanics, and Admins can only access functionality appropriate to their role.

#### Acceptance Criteria

1. THE System SHALL embed exactly one role claim ("customer", "mechanic", or "admin") in every JWT issued by the Auth_Service.
2. IF a request is received with a JWT that is missing, expired, or cryptographically invalid, THEN THE System SHALL return a 401 Unauthorized response without executing the requested operation.
3. IF a request is received with a valid JWT whose role claim does not have permission for the requested endpoint, THEN THE System SHALL return a 403 Forbidden response without executing the requested operation.
4. IF a Customer attempts to access Mechanic-only endpoints (job accept/reject, status updates, photo upload), THEN THE System SHALL return a 403 Forbidden response.
5. IF a Customer attempts to access Admin-only endpoints (platform statistics, mechanic verification, booking assignment), THEN THE System SHALL return a 403 Forbidden response.
6. IF a Mechanic attempts to access Customer-only endpoints (vehicle management, booking creation, review submission), THEN THE System SHALL return a 403 Forbidden response.
7. IF a Mechanic attempts to access Admin-only endpoints, THEN THE System SHALL return a 403 Forbidden response.
8. IF an Admin attempts to access Customer-only or Mechanic-only endpoints, THEN THE System SHALL return a 403 Forbidden response.
