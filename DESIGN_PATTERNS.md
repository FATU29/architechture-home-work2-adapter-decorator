# Design Patterns Analysis

## Câu hỏi: Các ngữ cảnh sau sử dụng Design Pattern nào? Tại sao?

---

## 1) Tích hợp các dịch vụ bản đồ khác nhau (Google Maps, VietBanDo)

### Design Pattern: ADAPTER PATTERN

### Tại sao?

**Vấn đề:**
- Google Maps và VietBanDo có API hoàn toàn khác nhau
- Google Maps dùng `lat/lng`, VietBanDo dùng `viDo/kinhDo`
- Tên phương thức khác nhau: `getCoordinates()` vs `timKiemDiaChi()`
- Hệ thống cần interface thống nhất để hoạt động

**Giải pháp Adapter Pattern:**
- Tạo interface `IMapService` làm chuẩn chung
- `GoogleMapsAdapter` chuyển đổi API Google Maps sang IMapService
- `VietBanDoAdapter` chuyển đổi API VietBanDo sang IMapService
- Client code chỉ làm việc với IMapService

**Lợi ích:**
- Thêm map provider mới không ảnh hưởng code cũ
- Dễ dàng test với mock adapter
- Giảm sự phụ thuộc vào third-party API
- Tuân thủ Open/Closed Principle

---

## 2) Tích hợp các hệ thống thanh toán khác nhau

### Design Pattern: ADAPTER PATTERN

### Tại sao?

**Vấn đề:**
- Momo: `thanhToan(soTien, nguoiDung)` → trả về `{thanhCong, maGiaoDich}`
- VNPay: `pay(money, customer)` → trả về `{status, txnRef}`
- Stripe: `charge(amountInCents, customerId)` → trả về `{paid, id}`
- 3 API hoàn toàn khác nhau về naming, structure, response format

**Giải pháp Adapter Pattern:**
- Interface `IPaymentService` định nghĩa:
  - `processPayment(amount, userId): PaymentResult`
  - `refund(transactionId): PaymentResult`
  - `getTransactionStatus(transactionId): string`
- Mỗi adapter chuyển đổi response về cùng format `PaymentResult`
- Factory pattern tạo adapter phù hợp

**Lợi ích:**
- Thay đổi payment provider không ảnh hưởng business logic
- Dễ thêm payment gateway mới (ZaloPay, ShopeePay...)
- Xử lý thống nhất cho success/failure
- Test dễ dàng với mock payment service

---

## 3) Bổ sung chức năng dự đoán điểm đón dựa trên hành vi khách hàng

### Design Pattern: DECORATOR PATTERN

### Tại sao?

**Vấn đề:**
- Service booking cơ bản đã có sẵn (BasicBookingService)
- Cần thêm AI prediction mà không sửa code cũ
- Một số booking cần prediction, một số không
- Có thể cần thêm features khác: caching, logging, notification

**Giải pháp Decorator Pattern:**
- `PickupPredictionDecorator` wrap BookingService
- Phân tích lịch sử booking của user
- Dự đoán location dựa trên:
  - Thời gian trong ngày
  - Ngày trong tuần
  - Patterns từ historical data
- Trả về prediction + confidence score + suggestions
- Có thể stack thêm decorators khác

**Lợi ích:**
- Không sửa BasicBookingService
- Enable/disable prediction linh hoạt
- Có thể chain với LocationCacheDecorator, NotificationDecorator
- Test riêng từng decorator
- Single Responsibility Principle

**Code Example:**
```typescript
let service = new BasicBookingService();
service = new PickupPredictionDecorator(service);
service = new LocationCacheDecorator(service);
service = new NotificationDecorator(service);
```

---

## 4) Bổ sung chức năng tính phí bổ sung (giờ cao điểm, thời tiết, dịch vụ)

### Design Pattern: DECORATOR PATTERN

### Tại sao?

**Vấn đề:**
- Base price tính theo distance
- Surcharges thay đổi linh hoạt:
  - Peak hour: 7-9h (+50%), 17-20h (+80%)
  - Bad weather: mưa (+20%), bão (+50%)
  - Services: premium (+10k), AC (+5k), luggage (+15k)
  - Long distance: >20km (+10%)
  - Promotion: WELCOME10 (-10%)
- Mỗi trip có tổ hợp surcharges khác nhau
- Business rules thay đổi thường xuyên

**Giải pháp Decorator Pattern:**
- `BasicPricingService` tính base price
- Mỗi surcharge là một decorator:
  - `PeakHourSurchargeDecorator` - kiểm tra giờ
  - `WeatherSurchargeDecorator` - check weather API
  - `ServiceFeeSurchargeDecorator` - extra services
  - `DistanceSurchargeDecorator` - long trips
  - `PromotionDecorator` - discount codes
- Mỗi decorator add vào surcharges array
- Total price = base + all surcharges

**Lợi ích:**
- Thêm surcharge type mới rất dễ
- Combine nhiều surcharges linh hoạt
- Transparent pricing breakdown
- Test riêng từng surcharge logic
- Business có thể thay đổi rules dễ dàng

**Code Example:**
```typescript
let pricing = new BasicPricingService();
pricing = new PeakHourSurchargeDecorator(pricing);
pricing = new WeatherSurchargeDecorator(pricing);
pricing = new ServiceFeeSurchargeDecorator(pricing);
pricing = new PromotionDecorator(pricing);

const result = await pricing.calculatePrice(request);
```

---

## So sánh: Khi nào dùng Adapter vs Decorator?

### ADAPTER PATTERN:
- **Mục đích:** Chuyển đổi interface không tương thích
- **Use case:** Tích hợp third-party services, legacy code
- **Ví dụ:** Map APIs, Payment gateways, External APIs
- **Key:** "Make incompatible interfaces work together"

### DECORATOR PATTERN:
- **Mục đích:** Thêm functionality động
- **Use case:** Thêm features không sửa code cũ
- **Ví dụ:** Logging, caching, validation, pricing rules
- **Key:** "Add responsibilities to objects dynamically"

---

## Các Design Patterns khác có thể áp dụng:

1. **Factory Pattern** - Tạo map/payment adapters
2. **Strategy Pattern** - Thuật toán matching driver
3. **Observer Pattern** - Real-time location updates
4. **Singleton Pattern** - Database connection, config
5. **Command Pattern** - Booking operations (undo/redo)
6. **State Pattern** - Booking status transitions
7. **Repository Pattern** - Data access layer
8. **Facade Pattern** - Simplify complex subsystems

---

## Kết luận

Adapter và Decorator là 2 patterns quan trọng nhất cho bài toán này:

- **Adapter** giải quyết tích hợp external services
- **Decorator** giải quyết mở rộng tính năng linh hoạt

Cả 2 đều tuân thủ SOLID principles và làm code dễ maintain, test, extend.

