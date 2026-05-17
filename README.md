# TimeTracker App

## Overview

TimeTracker is a mobile application built with **React Native (Expo SDK 54)** designed to help users log, track, and export their working hours. It provides a simple way to record shifts, calculate total hours worked, and generate exportable reports in PDF or image format.

The app is intended for personal time tracking, internship logs, or basic employee shift recording.

---

## Core Features

### 1. Shift Logging

Users can manually record work shifts including:

* Date of shift
* Time in / Time out
* Optional notes
* Automatically computed total hours worked

All logs are stored locally using persistent storage (Zustand + AsyncStorage).

---

### 2. Shift History

The Logs screen allows users to:

* View all recorded shifts
* Search by date or notes
* Filter by date range (From / To)
* Sort logs (Newest / Oldest)
* See total accumulated hours for filtered results

---

### 3. Time Calculation

The app automatically computes:

* Hours worked per shift
* Total hours across selected filters

Time calculations are handled using `dayjs`.

---

### 4. Export Features

#### PDF Export

* Generates a structured timesheet report
* Includes employee name and filtered shift data
* Can be shared via system share sheet

#### PNG Export

* Renders a visual export card
* Captures a snapshot of shift summary
* Allows preview before saving or sharing
* Can be saved to device gallery

---

### 5. Data Persistence

All data is stored locally using:

* Zustand (state management)
* AsyncStorage (persistent storage)

Data includes:

* Shift logs
* Active shift state
* App settings (if applicable)

---

## Screens Overview

### Logs Screen

Main dashboard where users can:

* View all shift entries
* Filter and sort logs
* Export reports (PDF/PNG)

### Export Preview Modal

* Displays generated PNG before saving or sharing
* Provides options:

  * Save to gallery
  * Share image
  * Save and share

---

## Tech Stack

* React Native (Expo SDK 54)
* TypeScript
* Zustand (state management)
* Dayjs (date handling)
* Expo Print (PDF generation)
* Expo Sharing (file sharing)
* Expo FileSystem (file handling)
* Expo Media Library (saving images)
* React Navigation (navigation)
* React Native Gesture Handler + Reanimated

---

## Project Structure (Simplified)

```
src/
  components/        UI components (ExportCard, modals, etc.)
  screens/           App screens (Logs, Export, etc.)
  navigation/        App navigation setup
  services/          Export, capture, storage logic
  store/             Zustand state management
  types/             TypeScript definitions
```

---

## Known Features / Behavior

* Works fully offline
* All logs stored locally on device
* Export requires permission for storage/photos
* Designed primarily for mobile use (Android + iOS via Expo Go or build)

---

## Notes for Developers

* Ensure Expo SDK versions are aligned across dependencies
* Native modules (AsyncStorage, Media Library, Sharing) must match Expo version
* PNG export uses off-screen rendering via `react-native-view-shot`
* PDF export uses `expo-print`

---

## Future Improvements

* Cloud sync (Google Drive / Firebase)
* Biometric lock for privacy
* Automatic shift detection
* Weekly/monthly analytics dashboard
* Export templates customization
* Undertime tracking