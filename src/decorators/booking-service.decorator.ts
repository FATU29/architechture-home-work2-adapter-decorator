import { Location } from "../adapters/map-service.adapter";

export interface BookingRequest {
  userId: string;
  pickupLocation: Location;
  destinationLocation?: Location;
  vehicleType: string;
}

export interface BookingResponse {
  bookingId: string;
  estimatedArrival: number;
  predictedPickup?: Location;
  confidence?: number;
  suggestions?: string[];
}

export interface IBookingService {
  createBooking(request: BookingRequest): Promise<BookingResponse>;
}

export class BasicBookingService implements IBookingService {
  async createBooking(request: BookingRequest): Promise<BookingResponse> {
    console.log(`Creating booking for user ${request.userId}`);
    return {
      bookingId: `BOOK-${Date.now()}`,
      estimatedArrival: Math.floor(Math.random() * 10) + 5,
    };
  }
}

abstract class BookingServiceDecorator implements IBookingService {
  protected wrappedService: IBookingService;

  constructor(service: IBookingService) {
    this.wrappedService = service;
  }

  async createBooking(request: BookingRequest): Promise<BookingResponse> {
    return this.wrappedService.createBooking(request);
  }
}

interface BookingHistory {
  userId: string;
  pickupLocation: Location;
  timestamp: Date;
  dayOfWeek: number;
  hour: number;
}

export class PickupPredictionDecorator extends BookingServiceDecorator {
  private bookingHistory: BookingHistory[] = [];

  constructor(service: IBookingService) {
    super(service);
    this.initializeMockHistory();
  }

  private initializeMockHistory() {
    const mockLocations = [
      { latitude: 10.762622, longitude: 106.660172, address: "District 1" },
      { latitude: 10.772622, longitude: 106.670172, address: "District 3" },
      { latitude: 10.752622, longitude: 106.680172, address: "Binh Thanh" },
    ];

    for (let i = 0; i < 50; i++) {
      this.bookingHistory.push({
        userId: `user${Math.floor(i / 10)}`,
        pickupLocation: mockLocations[i % mockLocations.length],
        timestamp: new Date(
          Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000
        ),
        dayOfWeek: Math.floor(Math.random() * 7),
        hour: Math.floor(Math.random() * 24),
      });
    }
  }

  private async predictPickupLocation(userId: string): Promise<{
    location: Location;
    confidence: number;
    suggestions: string[];
  }> {
    const now = new Date();
    const currentHour = now.getHours();
    const currentDay = now.getDay();

    const userHistory = this.bookingHistory.filter(
      (booking) => booking.userId === userId
    );

    const similarTimeBookings = userHistory.filter(
      (booking) =>
        Math.abs(booking.hour - currentHour) <= 2 &&
        booking.dayOfWeek === currentDay
    );

    if (similarTimeBookings.length > 0) {
      const mostFrequent = similarTimeBookings[0];
      return {
        location: mostFrequent.pickupLocation,
        confidence: Math.min(
          0.95,
          similarTimeBookings.length / userHistory.length
        ),
        suggestions: [
          `Based on ${similarTimeBookings.length} similar bookings`,
          `Usual pickup time: ${currentHour}:00`,
          `High confidence prediction`,
        ],
      };
    }

    if (userHistory.length > 0) {
      const recentBooking = userHistory[userHistory.length - 1];
      return {
        location: recentBooking.pickupLocation,
        confidence: 0.6,
        suggestions: [
          "Based on recent booking history",
          "Medium confidence prediction",
        ],
      };
    }

    return {
      location: {
        latitude: 10.762622,
        longitude: 106.660172,
        address: "Default",
      },
      confidence: 0.3,
      suggestions: ["No history available", "Using default location"],
    };
  }

  async createBooking(request: BookingRequest): Promise<BookingResponse> {
    const baseResponse = await this.wrappedService.createBooking(request);

    const prediction = await this.predictPickupLocation(request.userId);

    console.log(`AI Prediction: ${prediction.confidence * 100}% confidence`);
    console.log(`Predicted location: ${prediction.location.address}`);

    this.bookingHistory.push({
      userId: request.userId,
      pickupLocation: request.pickupLocation,
      timestamp: new Date(),
      dayOfWeek: new Date().getDay(),
      hour: new Date().getHours(),
    });

    return {
      ...baseResponse,
      predictedPickup: prediction.location,
      confidence: prediction.confidence,
      suggestions: prediction.suggestions,
    };
  }
}

export class LocationCacheDecorator extends BookingServiceDecorator {
  private locationCache: Map<string, Location> = new Map();

  async createBooking(request: BookingRequest): Promise<BookingResponse> {
    const cacheKey = request.pickupLocation.address;

    if (this.locationCache.has(cacheKey)) {
      console.log(`Cache hit for location: ${cacheKey}`);
      request.pickupLocation = this.locationCache.get(cacheKey)!;
    } else {
      console.log(`Cache miss for location: ${cacheKey}`);
      this.locationCache.set(cacheKey, request.pickupLocation);
    }

    return this.wrappedService.createBooking(request);
  }
}

export class NotificationDecorator extends BookingServiceDecorator {
  async createBooking(request: BookingRequest): Promise<BookingResponse> {
    console.log(`📱 Sending booking notification to user ${request.userId}`);

    const response = await this.wrappedService.createBooking(request);

    console.log(`✅ Booking confirmed: ${response.bookingId}`);
    console.log(
      `🚗 Driver will arrive in ${response.estimatedArrival} minutes`
    );

    return response;
  }
}
