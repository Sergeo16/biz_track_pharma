import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentProviderInterface, PaymentInitData, PaymentResponse, PaymentVerification } from './payment-provider.interface';
import axios from 'axios';
import * as crypto from 'crypto';

@Injectable()
export class BjpayProvider implements PaymentProviderInterface {
  private apiKey: string;
  private apiSecret: string;
  private sandbox: boolean;
  private baseUrl: string;

  constructor(private configService: ConfigService) {
    this.apiKey = this.configService.get<string>('BJPAY_API_KEY', '');
    this.apiSecret = this.configService.get<string>('BJPAY_API_SECRET', '');
    this.sandbox = this.configService.get<boolean>('BJPAY_SANDBOX', true);
    this.baseUrl = this.sandbox 
      ? 'https://sandbox-api.bjpay.com' 
      : 'https://api.bjpay.com';
  }

  async initializePayment(data: PaymentInitData): Promise<PaymentResponse> {
    try {
      const response = await axios.post(`${this.baseUrl}/v1/payments`, {
        amount: data.amount,
        currency: data.currency,
        description: `Subscription payment`,
        return_url: `${this.configService.get<string>('FRONTEND_URL')}/payments/callback`,
        metadata: {
          companyId: data.companyId,
          subscriptionId: data.subscriptionId,
          modules: data.modules,
        },
      }, {
        headers: {
          'X-API-Key': this.apiKey,
          'X-API-Secret': this.apiSecret,
          'Content-Type': 'application/json',
        },
      });

      return {
        transactionId: response.data.transactionId,
        paymentUrl: response.data.paymentUrl,
        ...response.data,
      };
    } catch (error) {
      throw new Error(`BJ Pay initialization failed: ${error.message}`);
    }
  }

  async verifyPayment(transactionId: string): Promise<PaymentVerification> {
    try {
      const response = await axios.get(`${this.baseUrl}/v1/payments/${transactionId}`, {
        headers: {
          'X-API-Key': this.apiKey,
          'X-API-Secret': this.apiSecret,
        },
      });

      return {
        status: response.data.status === 'SUCCESS' ? 'completed' : 'pending',
        transactionId: response.data.transactionId,
        amount: response.data.amount,
        ...response.data,
      };
    } catch (error) {
      return {
        status: 'failed',
        transactionId,
        amount: 0,
      };
    }
  }

  async verifyWebhookSignature(payload: any, signature: string): Promise<boolean> {
    const webhookSecret = this.configService.get<string>('BJPAY_WEBHOOK_SECRET', '');
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(JSON.stringify(payload))
      .digest('hex');

    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature),
    );
  }

  extractTransactionId(payload: any): string {
    return payload.transactionId || payload.id || payload.transaction_id;
  }

  extractStatus(payload: any): string {
    const status = payload.status;
    if (status === 'SUCCESS' || status === 'COMPLETED') {
      return 'completed';
    }
    if (status === 'PENDING' || status === 'PROCESSING') {
      return 'pending';
    }
    return 'failed';
  }

  async refundPayment(transactionId: string, amount?: number): Promise<any> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/v1/payments/${transactionId}/refund`,
        amount ? { amount } : {},
        {
          headers: {
            'X-API-Key': this.apiKey,
            'X-API-Secret': this.apiSecret,
          },
        },
      );

      return {
        success: true,
        refundId: response.data.refundId,
        ...response.data,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }
}
