# Events Screen Testing Guide

## Overview
This document outlines the testing procedures for the Events Screen feature in the DJs Hub mobile application. The Events Screen displays upcoming events with details such as name, date, location, and budget, with role-specific actions for organizers and DJs.

## Prerequisites
- The mobile app is installed and running
- You have user accounts with different roles (ORGANIZER, DJ)
- The backend server is running and accessible
- There are events already created in the database

## Test Cases

### 1. Navigation to Events Screen

**Test Steps:**
1. Log in to the application
2. Navigate to the Home Screen
3. Tap on the "View Events" button

**Expected Results:**
- The Events Screen should load successfully
- The screen title should display "Events"

### 2. Events Display

**Test Steps:**
1. Navigate to the Events Screen
2. Observe the list of events

**Expected Results:**
- Events should be displayed in a scrollable list
- Each event card should show:
  - Event name
  - Date (formatted properly)
  - Location
  - Budget (with currency symbol)
  - Status (if available)
- Loading indicator should appear while events are being fetched
- Pull-to-refresh functionality should work

### 3. Role-Based UI Elements

#### For Organizers

**Test Steps:**
1. Log in as a user with ORGANIZER role
2. Navigate to the Events Screen

**Expected Results:**
- "Create Event" FAB (Floating Action Button) should be visible
- Toggle button to switch between "All Events" and "My Events" should be visible
- Events created by the organizer should have a "Manage" button

#### For DJs

**Test Steps:**
1. Log in as a user with DJ role
2. Navigate to the Events Screen

**Expected Results:**
- "Create Event" FAB should NOT be visible
- Toggle button should NOT be visible
- Events with "OPEN" status should have a "Request to Play" button

### 4. Toggle Functionality (Organizers Only)

**Test Steps:**
1. Log in as an organizer
2. Navigate to the Events Screen
3. Tap the toggle button to switch to "My Events"
4. Tap the toggle button again to switch back to "All Events"

**Expected Results:**
- When "My Events" is selected, only events created by the current user should be displayed
- When "All Events" is selected, all events should be displayed
- The toggle button text and icon should update accordingly
- The header text should update to reflect the current view

### 5. Empty States

**Test Steps:**
1. Log in as a new organizer with no events
2. Navigate to the Events Screen
3. Switch to "My Events" view

**Expected Results:**
- An appropriate message should be displayed: "You haven't created any events yet"

**Alternative Test:**
1. Clear all events from the database
2. Navigate to the Events Screen

**Expected Results:**
- An appropriate message should be displayed: "No events available"

### 6. Error Handling

**Test Steps:**
1. Disconnect from the internet
2. Navigate to the Events Screen

**Expected Results:**
- An error message should be displayed
- The error should be clearly visible to the user

## Additional Tests

### Button Functionality

**Test Steps for Organizers:**
1. Log in as an organizer
2. Navigate to the Events Screen
3. Tap the "Manage" button on one of your events

**Expected Results:**
- Console log should show "Manage event: [eventId]"
- (Future implementation: Should navigate to event management screen)

**Test Steps for DJs:**
1. Log in as a DJ
2. Navigate to the Events Screen
3. Tap the "Request to Play" button on an event with OPEN status

**Expected Results:**
- Console log should show "Request to play at event: [eventId]"
- (Future implementation: Should send a request to play at the event)

### Create Event Button (Organizers Only)

**Test Steps:**
1. Log in as an organizer
2. Navigate to the Events Screen
3. Tap the "Create Event" FAB

**Expected Results:**
- Console log should show "Create new event"
- (Future implementation: Should navigate to create event screen)

## Notes
- Some functionality is currently logging to console as placeholders for future implementation
- The Events Screen is responsive to different device sizes
- The Events Screen supports both light and dark mode (follows system theme)