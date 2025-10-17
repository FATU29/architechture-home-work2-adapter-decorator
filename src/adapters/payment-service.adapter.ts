export interface PaymentResult {
  success: boolean;
  transactionId: string;
  message: string;
  timestamp: Date;
}

export interface IPaymentService {
  processPayment(amount: number, userId: string): Promise<PaymentResult>;
  refund(transactionId: string): Promise<PaymentResult>;
  getTransactionStatus(transactionId: string): Promise<string>;
}

class MomoAPI {
  async thanhToan(soTien: number, nguoiDung: string) {
    console.log(`Momo: Thanh toán ${soTien} VND cho user ${nguoiDung}`);
    return {
      thanhCong: true,
      maGiaoDich: `MOMO-${Date.now()}`,
      thongBao: "Thanh toán Momo thành công",
    };
  }

  async hoanTien(maGiaoDich: string) {
    console.log(`Momo: Hoàn tiền cho giao dịch ${maGiaoDich}`);
    return {
      thanhCong: true,
      maGiaoDich: maGiaoDich,
      thongBao: "Hoàn tiền thành công",
    };
  }

  async kiemTraGiaoDich(maGiaoDich: string) {
    return "COMPLETED";
  }
}

class VNPayAPI {
  async pay(money: number, customer: string) {
    console.log(`VNPay: Processing payment ${money} VND for ${customer}`);
    return {
      status: "SUCCESS",
      txnRef: `VNPAY-${Date.now()}`,
      responseMsg: "VNPay payment successful",
    };
  }

  async refundTransaction(txnRef: string) {
    console.log(`VNPay: Refunding transaction ${txnRef}`);
    return {
      status: "SUCCESS",
      txnRef: txnRef,
      responseMsg: "Refund successful",
    };
  }

  async queryTransaction(txnRef: string) {
    return "SUCCESS";
  }
}

class StripeAPI {
  async charge(amountInCents: number, customerId: string) {
    console.log(
      `Stripe: Charging ${amountInCents} cents for customer ${customerId}`
    );
    return {
      paid: true,
      id: `ch_${Date.now()}`,
      description: "Charge successful",
    };
  }

  async createRefund(chargeId: string) {
    console.log(`Stripe: Creating refund for ${chargeId}`);
    return {
      paid: false,
      id: chargeId,
      description: "Refund created",
    };
  }

  async retrieveCharge(chargeId: string) {
    return "succeeded";
  }
}

export class MomoAdapter implements IPaymentService {
  private momo: MomoAPI;

  constructor() {
    this.momo = new MomoAPI();
  }

  async processPayment(amount: number, userId: string): Promise<PaymentResult> {
    const result = await this.momo.thanhToan(amount, userId);
    return {
      success: result.thanhCong,
      transactionId: result.maGiaoDich,
      message: result.thongBao,
      timestamp: new Date(),
    };
  }

  async refund(transactionId: string): Promise<PaymentResult> {
    const result = await this.momo.hoanTien(transactionId);
    return {
      success: result.thanhCong,
      transactionId: result.maGiaoDich,
      message: result.thongBao,
      timestamp: new Date(),
    };
  }

  async getTransactionStatus(transactionId: string): Promise<string> {
    return await this.momo.kiemTraGiaoDich(transactionId);
  }
}

export class VNPayAdapter implements IPaymentService {
  private vnpay: VNPayAPI;

  constructor() {
    this.vnpay = new VNPayAPI();
  }

  async processPayment(amount: number, userId: string): Promise<PaymentResult> {
    const result = await this.vnpay.pay(amount, userId);
    return {
      success: result.status === "SUCCESS",
      transactionId: result.txnRef,
      message: result.responseMsg,
      timestamp: new Date(),
    };
  }

  async refund(transactionId: string): Promise<PaymentResult> {
    const result = await this.vnpay.refundTransaction(transactionId);
    return {
      success: result.status === "SUCCESS",
      transactionId: result.txnRef,
      message: result.responseMsg,
      timestamp: new Date(),
    };
  }

  async getTransactionStatus(transactionId: string): Promise<string> {
    return await this.vnpay.queryTransaction(transactionId);
  }
}

export class StripeAdapter implements IPaymentService {
  private stripe: StripeAPI;

  constructor() {
    this.stripe = new StripeAPI();
  }

  async processPayment(amount: number, userId: string): Promise<PaymentResult> {
    const result = await this.stripe.charge(amount * 100, userId);
    return {
      success: result.paid,
      transactionId: result.id,
      message: result.description,
      timestamp: new Date(),
    };
  }

  async refund(transactionId: string): Promise<PaymentResult> {
    const result = await this.stripe.createRefund(transactionId);
    return {
      success: !result.paid,
      transactionId: result.id,
      message: result.description,
      timestamp: new Date(),
    };
  }

  async getTransactionStatus(transactionId: string): Promise<string> {
    return await this.stripe.retrieveCharge(transactionId);
  }
}

export class PaymentServiceFactory {
  static createPaymentService(
    type: "momo" | "vnpay" | "stripe"
  ): IPaymentService {
    switch (type) {
      case "momo":
        return new MomoAdapter();
      case "vnpay":
        return new VNPayAdapter();
      case "stripe":
        return new StripeAdapter();
      default:
        return new MomoAdapter();
    }
  }
}
