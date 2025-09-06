# Booking API Tests

## Prerequisites
- Server running
- Database with test data
- Authentication tokens for different user roles (organizer, DJ)

## Test Cases

### 1. Create Booking (POST /api/bookings)

#### Test 1.1: Successful Booking Creation (Organizer)
- **Request**:
  - Method: POST
  - Endpoint: `/api/bookings`
  - Headers: `Authorization: Bearer {organizer_token}`
  - Body: `{ "eventId": "{valid_event_id}", "djId": "{valid_dj_id}" }`
- **Expected Response**:
  - Status: 201
  - Body contains booking object with status "PENDING"

#### Test 1.2: Unauthorized Booking Creation (DJ)
- **Request**:
  - Method: POST
  - Endpoint: `/api/bookings`
  - Headers: `Authorization: Bearer {dj_token}`
  - Body: `{ "eventId": "{valid_event_id}", "djId": "{valid_dj_id}" }`
- **Expected Response**:
  - Status: 403
  - Error message about insufficient permissions

#### Test 1.3: Invalid Booking Creation (Missing Fields)
- **Request**:
  - Method: POST
  - Endpoint: `/api/bookings`
  - Headers: `Authorization: Bearer {organizer_token}`
  - Body: `{ "eventId": "{valid_event_id}" }` (missing djId)
- **Expected Response**:
  - Status: 400
  - Error message about missing required fields

### 2. Update Booking Status (PUT /api/bookings/:id)

#### Test 2.1: DJ Accepting Booking
- **Request**:
  - Method: PUT
  - Endpoint: `/api/bookings/{booking_id}`
  - Headers: `Authorization: Bearer {dj_token}`
  - Body: `{ "status": "ACCEPTED" }`
- **Expected Response**:
  - Status: 200
  - Body contains updated booking with status "ACCEPTED"

#### Test 2.2: DJ Rejecting Booking
- **Request**:
  - Method: PUT
  - Endpoint: `/api/bookings/{booking_id}`
  - Headers: `Authorization: Bearer {dj_token}`
  - Body: `{ "status": "REJECTED" }`
- **Expected Response**:
  - Status: 200
  - Body contains updated booking with status "REJECTED"

#### Test 2.3: Organizer Confirming Booking
- **Request**:
  - Method: PUT
  - Endpoint: `/api/bookings/{booking_id}`
  - Headers: `Authorization: Bearer {organizer_token}`
  - Body: `{ "status": "CONFIRMED" }`
- **Expected Response**:
  - Status: 200
  - Body contains updated booking with status "CONFIRMED"

#### Test 2.4: Organizer Completing Booking
- **Request**:
  - Method: PUT
  - Endpoint: `/api/bookings/{booking_id}`
  - Headers: `Authorization: Bearer {organizer_token}`
  - Body: `{ "status": "COMPLETED" }`
- **Expected Response**:
  - Status: 200
  - Body contains updated booking with status "COMPLETED"

#### Test 2.5: Invalid Status Transition
- **Request**:
  - Method: PUT
  - Endpoint: `/api/bookings/{booking_id}`
  - Headers: `Authorization: Bearer {dj_token}`
  - Body: `{ "status": "COMPLETED" }` (DJ trying to complete booking)
- **Expected Response**:
  - Status: 403
  - Error message about invalid status transition

#### Test 2.6: Invalid Status Value
- **Request**:
  - Method: PUT
  - Endpoint: `/api/bookings/{booking_id}`
  - Headers: `Authorization: Bearer {dj_token}`
  - Body: `{ "status": "INVALID_STATUS" }`
- **Expected Response**:
  - Status: 400
  - Error message about invalid status value

### 3. Get Bookings (GET /api/bookings)

#### Test 3.1: Get Bookings by DJ ID
- **Request**:
  - Method: GET
  - Endpoint: `/api/bookings?dj_id={dj_id}`
  - Headers: `Authorization: Bearer {token}`
- **Expected Response**:
  - Status: 200
  - Body contains array of bookings for the specified DJ

#### Test 3.2: Get Bookings by Event ID
- **Request**:
  - Method: GET
  - Endpoint: `/api/bookings?event_id={event_id}`
  - Headers: `Authorization: Bearer {token}`
- **Expected Response**:
  - Status: 200
  - Body contains array of bookings for the specified event

#### Test 3.3: Get Bookings with No Query Parameters
- **Request**:
  - Method: GET
  - Endpoint: `/api/bookings`
  - Headers: `Authorization: Bearer {token}`
- **Expected Response**:
  - Status: 400
  - Error message about missing query parameters

## Additional Test Scenarios

### Edge Cases
- Test booking creation for an event that already has a confirmed DJ
- Test booking creation for a past event
- Test booking status updates for non-existent bookings
- Test accessing bookings that don't belong to the authenticated user

### Security Tests
- Test with expired/invalid tokens
- Test with missing Authorization headers
- Test with tokens from users who are neither the event organizer nor the booked DJ

### Performance Tests
- Test retrieving large numbers of bookings
- Test concurrent booking creation/updates