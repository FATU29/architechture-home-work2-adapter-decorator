export interface Location {
  latitude: number;
  longitude: number;
  address: string;
}

export interface IMapService {
  geocodeAddress(address: string): Promise<Location>;
  calculateDistance(from: Location, to: Location): Promise<number>;
  getRoute(from: Location, to: Location): Promise<Location[]>;
}

class GoogleMapsAPI {
  async getCoordinates(address: string) {
    console.log(`GoogleMaps: Getting coordinates for ${address}`);
    return {
      lat: 10.762622 + Math.random() * 0.1,
      lng: 106.660172 + Math.random() * 0.1,
    };
  }

  async computeDistance(start: any, end: any) {
    const distance =
      Math.sqrt(
        Math.pow(end.lat - start.lat, 2) + Math.pow(end.lng - start.lng, 2)
      ) * 111;
    return distance;
  }

  async findPath(origin: any, destination: any) {
    return [origin, destination];
  }
}

class VietBanDoAPI {
  async timKiemDiaChi(diaChi: string) {
    console.log(`VietBanDo: Tìm kiếm địa chỉ ${diaChi}`);
    return {
      kinhDo: 106.660172 + Math.random() * 0.1,
      viDo: 10.762622 + Math.random() * 0.1,
    };
  }

  async tinhKhoangCach(batDau: any, ketThuc: any) {
    const distance =
      Math.sqrt(
        Math.pow(ketThuc.viDo - batDau.viDo, 2) +
          Math.pow(ketThuc.kinhDo - batDau.kinhDo, 2)
      ) * 111;
    return distance;
  }

  async layDuongDi(diemDi: any, diemDen: any) {
    return [diemDi, diemDen];
  }
}

export class GoogleMapsAdapter implements IMapService {
  private googleMaps: GoogleMapsAPI;

  constructor() {
    this.googleMaps = new GoogleMapsAPI();
  }

  async geocodeAddress(address: string): Promise<Location> {
    const coords = await this.googleMaps.getCoordinates(address);
    return {
      latitude: coords.lat,
      longitude: coords.lng,
      address: address,
    };
  }

  async calculateDistance(from: Location, to: Location): Promise<number> {
    const distance = await this.googleMaps.computeDistance(
      { lat: from.latitude, lng: from.longitude },
      { lat: to.latitude, lng: to.longitude }
    );
    return distance;
  }

  async getRoute(from: Location, to: Location): Promise<Location[]> {
    const route = await this.googleMaps.findPath(
      { lat: from.latitude, lng: from.longitude },
      { lat: to.latitude, lng: to.longitude }
    );
    return route.map((point: any) => ({
      latitude: point.lat,
      longitude: point.lng,
      address: "",
    }));
  }
}

export class VietBanDoAdapter implements IMapService {
  private vietBanDo: VietBanDoAPI;

  constructor() {
    this.vietBanDo = new VietBanDoAPI();
  }

  async geocodeAddress(address: string): Promise<Location> {
    const coords = await this.vietBanDo.timKiemDiaChi(address);
    return {
      latitude: coords.viDo,
      longitude: coords.kinhDo,
      address: address,
    };
  }

  async calculateDistance(from: Location, to: Location): Promise<number> {
    const distance = await this.vietBanDo.tinhKhoangCach(
      { viDo: from.latitude, kinhDo: from.longitude },
      { viDo: to.latitude, kinhDo: to.longitude }
    );
    return distance;
  }

  async getRoute(from: Location, to: Location): Promise<Location[]> {
    const route = await this.vietBanDo.layDuongDi(
      { viDo: from.latitude, kinhDo: from.longitude },
      { viDo: to.latitude, kinhDo: to.longitude }
    );
    return route.map((point: any) => ({
      latitude: point.viDo,
      longitude: point.kinhDo,
      address: "",
    }));
  }
}

export class MapServiceFactory {
  static createMapService(type: "google" | "vietbando"): IMapService {
    switch (type) {
      case "google":
        return new GoogleMapsAdapter();
      case "vietbando":
        return new VietBanDoAdapter();
      default:
        return new GoogleMapsAdapter();
    }
  }
}
