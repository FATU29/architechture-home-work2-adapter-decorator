import { MapServiceFactory } from "./adapters/map-service.adapter";
import { PaymentServiceFactory } from "./adapters/payment-service.adapter";
import {
  BasicBookingService,
  PickupPredictionDecorator,
  LocationCacheDecorator,
  NotificationDecorator,
} from "./decorators/booking-service.decorator";
import {
  BasicPricingService,
  PeakHourSurchargeDecorator,
  WeatherSurchargeDecorator,
  ServiceFeeSurchargeDecorator,
  DistanceSurchargeDecorator,
  PromotionDecorator,
} from "./decorators/pricing-service.decorator";

async function demonstrateAdapterPatterns() {
  console.log("\n=== 1) MAP SERVICE ADAPTER PATTERN ===\n");

  const googleMaps = MapServiceFactory.createMapService("google");
  const vietBanDo = MapServiceFactory.createMapService("vietbando");

  const address1 = "123 Nguyen Hue, District 1, HCMC";
  const address2 = "456 Le Loi, District 3, HCMC";

  console.log("Using Google Maps:");
  const loc1 = await googleMaps.geocodeAddress(address1);
  const loc2 = await googleMaps.geocodeAddress(address2);
  const distance1 = await googleMaps.calculateDistance(loc1, loc2);
  console.log(`Distance: ${distance1.toFixed(2)} km\n`);

  console.log("Using VietBanDo:");
  const loc3 = await vietBanDo.geocodeAddress(address1);
  const loc4 = await vietBanDo.geocodeAddress(address2);
  const distance2 = await vietBanDo.calculateDistance(loc3, loc4);
  console.log(`Distance: ${distance2.toFixed(2)} km\n`);

  console.log("\n=== 2) PAYMENT SERVICE ADAPTER PATTERN ===\n");

  const momoPayment = PaymentServiceFactory.createPaymentService("momo");
  const vnpayPayment = PaymentServiceFactory.createPaymentService("vnpay");
  const stripePayment = PaymentServiceFactory.createPaymentService("stripe");

  console.log("Processing payment with Momo:");
  const momoResult = await momoPayment.processPayment(50000, "user123");
  console.log(
    `Success: ${momoResult.success}, TxnID: ${momoResult.transactionId}\n`
  );

  console.log("Processing payment with VNPay:");
  const vnpayResult = await vnpayPayment.processPayment(75000, "user456");
  console.log(
    `Success: ${vnpayResult.success}, TxnID: ${vnpayResult.transactionId}\n`
  );

  console.log("Processing payment with Stripe:");
  const stripeResult = await stripePayment.processPayment(100000, "user789");
  console.log(
    `Success: ${stripeResult.success}, TxnID: ${stripeResult.transactionId}\n`
  );
}

async function demonstrateDecoratorPatterns() {
  console.log("\n=== 3) PICKUP PREDICTION DECORATOR PATTERN ===\n");

  let bookingService: any = new BasicBookingService();
  bookingService = new PickupPredictionDecorator(bookingService);
  bookingService = new LocationCacheDecorator(bookingService);
  bookingService = new NotificationDecorator(bookingService);

  const bookingRequest = {
    userId: "user1",
    pickupLocation: {
      latitude: 10.762622,
      longitude: 106.660172,
      address: "District 1",
    },
    vehicleType: "car4",
  };

  console.log("Creating booking with AI prediction:");
  const booking = await bookingService.createBooking(bookingRequest);
  console.log("\nBooking Response:");
  console.log(`Booking ID: ${booking.bookingId}`);
  console.log(`Estimated Arrival: ${booking.estimatedArrival} minutes`);
  if (booking.predictedPickup) {
    console.log(`\nPredicted Pickup: ${booking.predictedPickup.address}`);
    console.log(`Confidence: ${((booking.confidence || 0) * 100).toFixed(1)}%`);
    console.log(`Suggestions:`);
    booking.suggestions?.forEach((s: string) => console.log(`  - ${s}`));
  }

  console.log("\n\n=== 4) PRICING SURCHARGE DECORATOR PATTERN ===\n");

  let pricingService: any = new BasicPricingService();
  pricingService = new PeakHourSurchargeDecorator(pricingService);
  pricingService = new WeatherSurchargeDecorator(pricingService);

  const serviceDecorator = new ServiceFeeSurchargeDecorator(pricingService);
  serviceDecorator.setServices(["premium", "airCondition"]);
  pricingService = serviceDecorator;

  pricingService = new DistanceSurchargeDecorator(pricingService);

  const promoDecorator = new PromotionDecorator(pricingService);
  promoDecorator.setPromotionCode("WELCOME10");
  pricingService = promoDecorator;

  const priceRequest = {
    distance: 25,
    duration: 45,
    vehicleType: "car4",
    timestamp: new Date(),
  };

  console.log("Calculating price with multiple surcharges:");
  const priceResult = await pricingService.calculatePrice(priceRequest);

  console.log("\nPrice Breakdown:");
  priceResult.breakdown.forEach((item: string) => console.log(`  ${item}`));

  console.log("\nSurcharges Applied:");
  priceResult.surcharges.forEach((surcharge: any) => {
    const sign = surcharge.amount >= 0 ? "+" : "";
    console.log(
      `  ${surcharge.type}: ${sign}${surcharge.amount.toFixed(0)} VND - ${
        surcharge.reason
      }`
    );
  });

  console.log(`\n  Base Price: ${priceResult.basePrice.toFixed(0)} VND`);
  console.log(`  Total Price: ${priceResult.totalPrice.toFixed(0)} VND`);
}

async function runFullDemo() {
  console.log(
    "╔══════════════════════════════════════════════════════════════╗"
  );
  console.log("║  RIDE-HAILING SYSTEM - DESIGN PATTERNS DEMONSTRATION       ║");
  console.log("║  Architecture Course - Final Project                       ║");
  console.log(
    "╚══════════════════════════════════════════════════════════════╝"
  );

  await demonstrateAdapterPatterns();
  await demonstrateDecoratorPatterns();

  console.log(
    "\n╔══════════════════════════════════════════════════════════════╗"
  );
  console.log("║  SUMMARY OF DESIGN PATTERNS IMPLEMENTED                    ║");
  console.log(
    "╚══════════════════════════════════════════════════════════════╝"
  );

  console.log("\n1. ADAPTER PATTERN - Map Services");
  console.log(
    "   Why: Different map APIs (Google Maps, VietBanDo) have different"
  );
  console.log("   interfaces. Adapter pattern provides unified interface.");
  console.log("   Benefits: Easy to add new map providers, loose coupling");

  console.log("\n2. ADAPTER PATTERN - Payment Services");
  console.log("   Why: Multiple payment systems (Momo, VNPay, Stripe) with");
  console.log("   different APIs need to work with same interface.");
  console.log("   Benefits: Flexibility to switch payment providers");

  console.log("\n3. DECORATOR PATTERN - Pickup Prediction");
  console.log("   Why: Add AI prediction, caching, notifications without");
  console.log("   modifying core booking service.");
  console.log("   Benefits: Open/Closed principle, composable features");

  console.log("\n4. DECORATOR PATTERN - Dynamic Pricing");
  console.log(
    "   Why: Multiple surcharges (peak hour, weather, distance, services)"
  );
  console.log("   can be combined dynamically based on conditions.");
  console.log(
    "   Benefits: Flexible pricing rules, easy to add new surcharges\n"
  );
}

runFullDemo().catch(console.error);
