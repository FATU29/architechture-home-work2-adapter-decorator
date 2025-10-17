export enum UserRole {
  CUSTOMER = "CUSTOMER",
  DRIVER = "DRIVER",
  CALL_CENTER_S1 = "CALL_CENTER_S1",
  CALL_CENTER_S2 = "CALL_CENTER_S2",
  ADMIN = "ADMIN",
}

export enum BookingStatus {
  PENDING = "PENDING",
  DRIVER_ASSIGNED = "DRIVER_ASSIGNED",
  IN_PROGRESS = "IN_PROGRESS",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
}

export enum VehicleType {
  BIKE = "bike",
  CAR_4_SEAT = "car4",
  CAR_7_SEAT = "car7",
}

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: UserRole;
  createdAt: Date;
}

export interface Customer extends User {
  bookingHistory: string[];
  rating: number;
}

export interface Driver extends User {
  vehicleType: VehicleType;
  licensePlate: string;
  isAvailable: boolean;
  currentLocation: {
    latitude: number;
    longitude: number;
  };
  rating: number;
  totalTrips: number;
}

export interface CallCenterAgent extends User {
  level: "S1" | "S2";
  currentCalls: number;
  totalCallsHandled: number;
}

export interface Booking {
  id: string;
  customerId: string;
  driverId?: string;
  pickupLocation: {
    latitude: number;
    longitude: number;
    address: string;
  };
  dropoffLocation?: {
    latitude: number;
    longitude: number;
    address: string;
  };
  vehicleType: VehicleType;
  status: BookingStatus;
  price?: number;
  createdAt: Date;
  createdBy: "APP" | "CALL_CENTER";
  callCenterAgentId?: string;
}

export interface Trip {
  id: string;
  bookingId: string;
  startTime: Date;
  endTime?: Date;
  distance: number;
  duration: number;
  finalPrice: number;
  paymentMethod: string;
  paymentStatus: "PENDING" | "COMPLETED" | "FAILED";
}
