# Ride-Hailing System - Design Patterns

Uber/Grab-like system with call center. Demonstrates **Adapter** and **Decorator** patterns.

## Architecture Overview

![All Design Patterns](digrams_image/image.png)

**System:** 3 subsystems (Call Center, Customer App, Driver App) | 4 roles (Customer, Driver, Agent, Admin)

## Design Patterns

### 1. ADAPTER - Map Services (Google Maps, VietBanDo)
**Why?** Different APIs need unified interface.  
**How?** `IMapService` → `GoogleMapsAdapter`, `VietBanDoAdapter` → External APIs

### 2. ADAPTER - Payment Systems (Momo, VNPay, Stripe)
**Why?** Multiple payment gateways with different interfaces.  
**How?** `IPaymentService` → Adapters → External payment APIs

### 3. DECORATOR - AI Pickup Prediction
**Why?** Add features (AI, cache, notifications) without modifying core.  
**How?** Stack decorators: `NotificationDecorator` → `CacheDecorator` → `PredictionDecorator` → `BasicBookingService`

### 4. DECORATOR - Dynamic Pricing Surcharges
**Why?** Flexible pricing rules (peak, weather, distance, services, promos).  
**How?** Stack decorators: `PromotionDecorator` → `DistanceDecorator` → `WeatherDecorator` → `PeakHourDecorator` → `BasicPricingService`

## Demo Results

### Adapter Patterns
![Adapters Demo](results/image.png)
Google Maps + VietBanDo | Momo + VNPay + Stripe

### AI Prediction Decorator
![AI Prediction](results/image1.png)
60% confidence | Location cache | Notifications

### Dynamic Pricing Decorator
![Dynamic Pricing](results/image2.png)
Base 250k + Surcharges 165k - Promo 41k = **Total 373k VND**

## Quick Start

```bash
npm install && npm run dev
```

## Files

```
src/
├── adapters/           # Map & Payment adapters
├── decorators/         # Booking & Pricing decorators  
└── index.ts           # Demo
diagrams/              # PlantUML (.puml files)
```

**View diagrams:** Copy `.puml` files → [PlantText.com](https://www.planttext.com/) → Alt+Enter

## Implementation Time

15 min × 4 requirements = 1 hour total

## Tech Stack

TypeScript | Node.js | Adapter Pattern | Decorator Pattern | SOLID Principles

