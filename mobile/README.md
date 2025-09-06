# DJs Hub Mobile App

A React Native mobile application for DJs Hub platform that connects DJs with event organizers.

## Features

- User authentication (Login/Signup)
- Role-based access (DJ/Organizer)
- JWT token authentication with Redux persistence
- DJ Profiles browsing with filtering capabilities
- Filter DJ profiles by price range and genre
- Pull-to-refresh functionality
- Modern UI with React Native Paper
- Type-safe development with TypeScript

## Prerequisites

- Node.js (>= 14.x)
- npm or yarn
- React Native development environment setup
  - For Android: Android Studio and Android SDK
  - For iOS: Xcode (Mac only)

## Installation

1. Install dependencies:

```bash
cd mobile
npm install
# or
yarn install
```

2. Install additional dependencies for DJ Profiles screen:

```bash
npm install @react-native-community/slider
# or
yarn add @react-native-community/slider
```

2. For iOS (Mac only), install pods:

```bash
cd ios && pod install && cd ..
```

## Running the App

### Android

```bash
npm run android
# or
yarn android
```

### iOS (Mac only)

```bash
npm run ios
# or
yarn ios
```

## Project Structure

```
src/
├── config/         # Configuration files
├── hooks/          # Custom React hooks
├── navigation/     # Navigation configuration
├── redux/          # Redux store, slices, and actions
│   └── slices/     # Redux Toolkit slices
├── screens/        # App screens
│   └── onboarding/ # Onboarding flow screens
├── theme/          # Theme configuration
└── utils/          # Utility functions
```

## DJ Profiles Screen

The DJ Profiles screen allows users to:

- View a list of available DJs with their photos, names, genres, hourly rates, and locations
- Filter DJs by price range using a slider
- Filter DJs by genre using chips
- Pull down to refresh the list
- View detailed profiles (coming soon)
- Book DJs (coming soon)

The screen uses a FlatList for efficient rendering and includes pull-to-refresh functionality. The filtering UI allows users to set minimum and maximum price ranges and select specific genres.

## Authentication Flow

1. User starts at the Welcome screen
2. User can navigate to Login or Signup
3. After successful authentication, JWT token is stored in Redux persist
4. User is redirected to the main app flow
5. Token is automatically used for authenticated API requests

## Backend API Integration

The app connects to the DJs Hub backend API. The API URL can be configured in `src/config/index.ts`.

## Dependencies

- React Native
- TypeScript
- React Navigation
- Redux Toolkit
- Redux Persist
- React Native Paper
- Axios