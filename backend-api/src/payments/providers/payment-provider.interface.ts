export interface PaymentProviderInterface {
  initializePayment(data: PaymentInitData): Promise<PaymentResponse>;
  verifyPayment(transactionId: string): Promise<PaymentVerification>;
  verifyWebhookSignature(payload: any, signature: string): Promise<boolean>;
  extractTransactionId(payload: any): string;
  extractStatus(payload: any): string;
  refundPayment(transactionId: string, amount?: number): Promise<RefundResponse>;
}

export interface PaymentInitData {
  amount: number;
  currency: string;
  modules: Record<string, boolean>;
  companyId: string;
  subscriptionId: string;
}

export interface PaymentResponse {
  transactionId: string;
  paymentUrl: string;
  [key: string]: any;
}

export interface PaymentVerification {
  status: 'completed' | 'pending' | 'failed';
  transactionId: string;
  amount: number;
  [key: string]: any;
}

export interface RefundResponse {
  success: boolean;
  refundId?: string;
  message?: string;
}
