import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentProviderInterface, PaymentInitData, PaymentResponse, PaymentVerification } from './payment-provider.interface';
import axios from 'axios';
import * as crypto from 'crypto';

@Injectable()
export class FedapayProvider implements PaymentProviderInterface {
  private apiKey: string;
  private apiSecret: string;
  private sandbox: boolean;
  private baseUrl: string;

  constructor(private configService: ConfigService) {
    this.apiKey = this.configService.get<string>('FEDAPAY_API_KEY', '');
    this.apiSecret = this.configService.get<string>('FEDAPAY_API_SECRET', '');
    this.sandbox = this.configService.get<boolean>('FEDAPAY_SANDBOX', true);
    this.baseUrl = this.sandbox 
      ? 'https://sandbox-api.fedapay.com' 
      : 'https://api.fedapay.com';
  }

  async initializePayment(data: PaymentInitData): Promise<PaymentResponse> {
    try {
      const response = await axios.post(`${this.baseUrl}/v1/transactions`, {
        amount: data.amount,
        currency: data.currency,
        description: `Subscription payment`,
        callback_url: `${this.configService.get<string>('FRONTEND_URL')}/payments/callback`,
        metadata: {
          companyId: data.companyId,
          subscriptionId: data.subscriptionId,
          modules: data.modules,
        },
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      return {
        transactionId: response.data.id,
        paymentUrl: response.data.url,
        ...response.data,
      };
    } catch (error) {
      throw new Error(`FedaPay initialization failed: ${error.message}`);
    }
  }

  async verifyPayment(transactionId: string): Promise<PaymentVerification> {
    try {
      const response = await axios.get(`${this.baseUrl}/v1/transactions/${transactionId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
      });

      return {
        status: response.data.status === 'approved' ? 'completed' : 'pending',
        transactionId: response.data.id,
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
    const webhookSecret = this.configService.get<string>('FEDAPAY_WEBHOOK_SECRET', '');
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
    return payload.id || payload.transaction_id || payload.transactionId;
  }

  extractStatus(payload: any): string {
    const status = payload.status;
    if (status === 'approved' || status === 'completed') {
      return 'completed';
    }
    if (status === 'pending' || status === 'processing') {
      return 'pending';
    }
    return 'failed';
  }

  async refundPayment(transactionId: string, amount?: number): Promise<any> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/v1/transactions/${transactionId}/refund`,
        amount ? { amount } : {},
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
          },
        },
      );

      return {
        success: true,
        refundId: response.data.id,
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
