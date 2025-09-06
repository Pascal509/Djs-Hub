# Events API Testing Guide

## Prerequisites
- Ensure the server is running
- Have an organizer account created and authenticated
- Have a DJ account created and authenticated

## Testing Endpoints

### 1. Create an Event (POST /api/events)

**Request (as Organizer):**
```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ORGANIZER_TOKEN" \
  -d '{
    "name": "Summer Music Festival",
    "date": "2023-12-31T18:00:00.000Z",
    "budget": 5000,
    "latitude": 40.7128,
    "longitude": -74.0060,
    "location": "Central Park, New York",
    "description": "Annual summer music festival featuring local DJs"
  }'
```

**Expected Response:**
```json
{
  "status": "success",
  "data": {
    "event": {
      "id": "uuid",
      "name": "Summer Music Festival",
      "date": "2023-12-31T18:00:00.000Z",
      "budget": 5000,
      "latitude": 40.7128,
      "longitude": -74.0060,
      "location": "Central Park, New York",
      "description": "Annual summer music festival featuring local DJs",
      "status": "OPEN",
      "organizerId": "organizer-uuid",
      "createdAt": "timestamp",
      "updatedAt": "timestamp"
    }
  }
}
```

**Test as DJ (should fail):**
```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_DJ_TOKEN" \
  -d '{
    "name": "Unauthorized Event",
    "date": "2023-12-31T18:00:00.000Z",
    "budget": 5000,
    "latitude": 40.7128,
    "longitude": -74.0060
  }'
```

**Expected Response:**
```json
{
  "status": "error",
  "message": "Only organizers can create events"
}
```

### 2. Get All Events (GET /api/events)

**Request:**
```bash
curl http://localhost:3000/api/events
```

**Expected Response:**
```json
{
  "status": "success",
  "results": 1,
  "data": {
    "events": [
      {
        "id": "uuid",
        "name": "Summer Music Festival",
        "date": "2023-12-31T18:00:00.000Z",
        "budget": 5000,
        "latitude": 40.7128,
        "longitude": -74.0060,
        "location": "Central Park, New York",
        "description": "Annual summer music festival featuring local DJs",
        "status": "OPEN",
        "organizerId": "organizer-uuid",
        "createdAt": "timestamp",
        "updatedAt": "timestamp",
        "organizer": {
          "id": "organizer-uuid",
          "name": "Organizer Name",
          "email": "organizer@example.com",
          "role": "ORGANIZER"
        }
      }
    ]
  }
}
```

### 3. Get Single Event (GET /api/events/:id)

**Request:**
```bash
curl http://localhost:3000/api/events/EVENT_ID
```

**Expected Response:**
```json
{
  "status": "success",
  "data": {
    "event": {
      "id": "uuid",
      "name": "Summer Music Festival",
      "date": "2023-12-31T18:00:00.000Z",
      "budget": 5000,
      "latitude": 40.7128,
      "longitude": -74.0060,
      "location": "Central Park, New York",
      "description": "Annual summer music festival featuring local DJs",
      "status": "OPEN",
      "organizerId": "organizer-uuid",
      "createdAt": "timestamp",
      "updatedAt": "timestamp",
      "organizer": {
        "id": "organizer-uuid",
        "name": "Organizer Name",
        "email": "organizer@example.com",
        "role": "ORGANIZER"
      }
    }
  }
}
```

### 4. Update Event (PATCH /api/events/:id)

**Request (as Event Organizer):**
```bash
curl -X PATCH http://localhost:3000/api/events/EVENT_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ORGANIZER_TOKEN" \
  -d '{
    "name": "Updated Summer Music Festival",
    "budget": 6000,
    "status": "BOOKED"
  }'
```

**Expected Response:**
```json
{
  "status": "success",
  "data": {
    "event": {
      "id": "uuid",
      "name": "Updated Summer Music Festival",
      "date": "2023-12-31T18:00:00.000Z",
      "budget": 6000,
      "latitude": 40.7128,
      "longitude": -74.0060,
      "location": "Central Park, New York",
      "description": "Annual summer music festival featuring local DJs",
      "status": "BOOKED",
      "organizerId": "organizer-uuid",
      "createdAt": "timestamp",
      "updatedAt": "timestamp"
    }
  }
}
```

**Test as Different Organizer (should fail):**
```bash
curl -X PATCH http://localhost:3000/api/events/EVENT_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer DIFFERENT_ORGANIZER_TOKEN" \
  -d '{
    "name": "Unauthorized Update"
  }'
```

**Expected Response:**
```json
{
  "status": "error",
  "message": "You are not authorized to update this event"
}
```

### 5. Delete Event (DELETE /api/events/:id)

**Request (as Event Organizer):**
```bash
curl -X DELETE http://localhost:3000/api/events/EVENT_ID \
  -H "Authorization: Bearer YOUR_ORGANIZER_TOKEN"
```

**Expected Response:**
```
Status: 204 No Content
```

**Test as Different Organizer (should fail):**
```bash
curl -X DELETE http://localhost:3000/api/events/EVENT_ID \
  -H "Authorization: Bearer DIFFERENT_ORGANIZER_TOKEN"
```

**Expected Response:**
```json
{
  "status": "error",
  "message": "You are not authorized to delete this event"
}
```

## Validation Testing

### Test Invalid Event Creation

**Request (Missing Required Fields):**
```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ORGANIZER_TOKEN" \
  -d '{
    "name": "Invalid Event"
  }'
```

**Expected Response:**
```json
{
  "status": "error",
  "message": "Validation error: Event date is required, Budget is required, Location coordinates (latitude and longitude) are required"
}
```

**Request (Invalid Date - Past Date):**
```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ORGANIZER_TOKEN" \
  -d '{
    "name": "Invalid Date Event",
    "date": "2020-01-01T00:00:00.000Z",
    "budget": 5000,
    "latitude": 40.7128,
    "longitude": -74.0060
  }'
```

**Expected Response:**
```json
{
  "status": "error",
  "message": "Validation error: Event date must be in the future"
}
```