export interface PriceRequest {
  distance: number;
  duration: number;
  vehicleType: string;
  timestamp: Date;
}

export interface PriceResponse {
  basePrice: number;
  totalPrice: number;
  surcharges: Array<{
    type: string;
    amount: number;
    reason: string;
  }>;
  breakdown: string[];
}

export interface IPricingService {
  calculatePrice(request: PriceRequest): Promise<PriceResponse>;
}

export class BasicPricingService implements IPricingService {
  private basePrices = {
    bike: 5000,
    car4: 10000,
    car7: 15000,
  };

  async calculatePrice(request: PriceRequest): Promise<PriceResponse> {
    const pricePerKm =
      this.basePrices[request.vehicleType as keyof typeof this.basePrices] ||
      10000;
    const basePrice = pricePerKm * request.distance;

    return {
      basePrice,
      totalPrice: basePrice,
      surcharges: [],
      breakdown: [`Base price: ${basePrice} VND (${request.distance} km)`],
    };
  }
}

abstract class PricingServiceDecorator implements IPricingService {
  protected wrappedService: IPricingService;

  constructor(service: IPricingService) {
    this.wrappedService = service;
  }

  async calculatePrice(request: PriceRequest): Promise<PriceResponse> {
    return this.wrappedService.calculatePrice(request);
  }
}

export class PeakHourSurchargeDecorator extends PricingServiceDecorator {
  private peakHours = [
    { start: 7, end: 9, multiplier: 1.5, name: "Morning peak" },
    { start: 17, end: 20, multiplier: 1.8, name: "Evening peak" },
  ];

  private isPeakHour(date: Date): {
    isPeak: boolean;
    multiplier: number;
    name: string;
  } {
    const hour = date.getHours();

    for (const peak of this.peakHours) {
      if (hour >= peak.start && hour < peak.end) {
        return { isPeak: true, multiplier: peak.multiplier, name: peak.name };
      }
    }

    return { isPeak: false, multiplier: 1, name: "" };
  }

  async calculatePrice(request: PriceRequest): Promise<PriceResponse> {
    const baseResponse = await this.wrappedService.calculatePrice(request);
    const peakInfo = this.isPeakHour(request.timestamp);

    if (peakInfo.isPeak) {
      const surcharge = baseResponse.basePrice * (peakInfo.multiplier - 1);

      return {
        basePrice: baseResponse.basePrice,
        totalPrice: baseResponse.totalPrice + surcharge,
        surcharges: [
          ...baseResponse.surcharges,
          {
            type: "PEAK_HOUR",
            amount: surcharge,
            reason: `${peakInfo.name} (${peakInfo.multiplier}x)`,
          },
        ],
        breakdown: [
          ...baseResponse.breakdown,
          `Peak hour surcharge: +${surcharge} VND`,
        ],
      };
    }

    return baseResponse;
  }
}

export class WeatherSurchargeDecorator extends PricingServiceDecorator {
  private async getWeatherCondition(): Promise<{
    condition: string;
    surchargePercent: number;
  }> {
    const conditions = [
      { condition: "sunny", surchargePercent: 0 },
      { condition: "rainy", surchargePercent: 20 },
      { condition: "storm", surchargePercent: 50 },
    ];

    return conditions[Math.floor(Math.random() * conditions.length)];
  }

  async calculatePrice(request: PriceRequest): Promise<PriceResponse> {
    const baseResponse = await this.wrappedService.calculatePrice(request);
    const weather = await this.getWeatherCondition();

    if (weather.surchargePercent > 0) {
      const surcharge =
        (baseResponse.basePrice * weather.surchargePercent) / 100;

      return {
        basePrice: baseResponse.basePrice,
        totalPrice: baseResponse.totalPrice + surcharge,
        surcharges: [
          ...baseResponse.surcharges,
          {
            type: "WEATHER",
            amount: surcharge,
            reason: `Bad weather (${weather.condition}, +${weather.surchargePercent}%)`,
          },
        ],
        breakdown: [
          ...baseResponse.breakdown,
          `Weather surcharge: +${surcharge} VND`,
        ],
      };
    }

    return baseResponse;
  }
}

export class ServiceFeeSurchargeDecorator extends PricingServiceDecorator {
  private services = {
    premium: { fee: 10000, name: "Premium service" },
    airCondition: { fee: 5000, name: "Air conditioning" },
    luggage: { fee: 15000, name: "Extra luggage" },
  };

  private selectedServices: string[] = [];

  setServices(services: string[]) {
    this.selectedServices = services;
  }

  async calculatePrice(request: PriceRequest): Promise<PriceResponse> {
    const baseResponse = await this.wrappedService.calculatePrice(request);
    let totalServiceFee = 0;
    const serviceSurcharges = [];
    const serviceBreakdown = [];

    for (const serviceName of this.selectedServices) {
      const service = this.services[serviceName as keyof typeof this.services];
      if (service) {
        totalServiceFee += service.fee;
        serviceSurcharges.push({
          type: "SERVICE_FEE",
          amount: service.fee,
          reason: service.name,
        });
        serviceBreakdown.push(`${service.name}: +${service.fee} VND`);
      }
    }

    return {
      basePrice: baseResponse.basePrice,
      totalPrice: baseResponse.totalPrice + totalServiceFee,
      surcharges: [...baseResponse.surcharges, ...serviceSurcharges],
      breakdown: [...baseResponse.breakdown, ...serviceBreakdown],
    };
  }
}

export class DistanceSurchargeDecorator extends PricingServiceDecorator {
  private longDistanceThreshold = 20;
  private longDistancePercent = 10;

  async calculatePrice(request: PriceRequest): Promise<PriceResponse> {
    const baseResponse = await this.wrappedService.calculatePrice(request);

    if (request.distance > this.longDistanceThreshold) {
      const surcharge =
        (baseResponse.basePrice * this.longDistancePercent) / 100;

      return {
        basePrice: baseResponse.basePrice,
        totalPrice: baseResponse.totalPrice + surcharge,
        surcharges: [
          ...baseResponse.surcharges,
          {
            type: "LONG_DISTANCE",
            amount: surcharge,
            reason: `Long distance trip (>${this.longDistanceThreshold}km, +${this.longDistancePercent}%)`,
          },
        ],
        breakdown: [
          ...baseResponse.breakdown,
          `Long distance surcharge: +${surcharge} VND`,
        ],
      };
    }

    return baseResponse;
  }
}

export class PromotionDecorator extends PricingServiceDecorator {
  private promotionCode: string | null = null;
  private promotions = {
    WELCOME10: { discount: 10, name: "Welcome 10% off" },
    SAVE20: { discount: 20, name: "Save 20% discount" },
    NEWUSER: { discount: 15, name: "New user 15% off" },
  };

  setPromotionCode(code: string) {
    this.promotionCode = code;
  }

  async calculatePrice(request: PriceRequest): Promise<PriceResponse> {
    const baseResponse = await this.wrappedService.calculatePrice(request);

    if (this.promotionCode) {
      const promo =
        this.promotions[this.promotionCode as keyof typeof this.promotions];
      if (promo) {
        const discount = (baseResponse.totalPrice * promo.discount) / 100;

        return {
          basePrice: baseResponse.basePrice,
          totalPrice: baseResponse.totalPrice - discount,
          surcharges: [
            ...baseResponse.surcharges,
            {
              type: "PROMOTION",
              amount: -discount,
              reason: `${promo.name} (-${promo.discount}%)`,
            },
          ],
          breakdown: [
            ...baseResponse.breakdown,
            `Promotion discount: -${discount} VND`,
          ],
        };
      }
    }

    return baseResponse;
  }
}
