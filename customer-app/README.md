# CraveBite — Boutique Food Delivery (React Native / Expo)

A calm, editorial luxury customer-facing mobile application built with **React Native**, **Expo SDK 52**, **Expo Router**, **NativeWind v4**, **Reanimated 3**, **Moti**, **`@gorhom/bottom-sheet`**, and **Zustand**.

## Highlights
- **Light Mode Luxury Design System** (`src/theme/tokens.ts`): Warm alabaster (`#FAF8F5`), crisp white cards (`#FFFFFF`), rich espresso charcoal (`#1C1917`), muted champagne bronze (`#B4845C`), muted sage (`#3F624D`), hairline dividers (`#E7E5E4`), `Cormorant Garamond` serif headings paired with `Plus Jakarta Sans` UI copy.
- **Top Header**: Location selector pill opening an `@gorhom/bottom-sheet` address picker (with ability to add new addresses), circular Veg Mode toggle, and Bag icon with animated item-count dot.
- **Instant Discovery & Filtering**: Hairline-bordered search bar with instant dish & venue suggestions, horizontal champagne-bronze cuisine pills, filter chips (`Under 30 min`, `4.5+ Rated`, `Pure Veg`, `Curated Picks`), and a full Refine bottom sheet.
- **Curated Restaurant Feed**: 7 boutique kitchens and 32 curated dishes with high-res `expo-image` photography, top-right favorite hearts with haptic spring animation, shimmer skeleton loaders, and pull-to-refresh.
- **Editorial Menu & Dish Customization**: Sticky category tabs, Veg/Non-Veg sage/crimson dots, morphing `ADD` ↔ `- 1 +` stepper, and a `@gorhom/bottom-sheet` customization modal for portion size, artisanal add-ons, and chef's notes with live price updates.
- **Floating Glassmorphic Cart Bar & Checkout**: Hovering above a translucent `expo-blur` bottom tab bar (`Explore`, `Search`, `Orders`, `Profile`) with full order summary, delivery instructions, courier appreciation, and one-tap checkout confirmation.

## Getting Started

```bash
npm install --legacy-peer-deps
npx expo start
```

Scan the QR code with **Expo Go** (iOS/Android), or press `i` / `a` to launch a simulator.

## Scripts
- `npm start` — Start Expo dev server
- `npm run android` — Launch on Android
- `npm run ios` — Launch on iOS
- `npm run web` — Launch web preview
- `npm run typecheck` — Run TypeScript type check
