import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentProviderInterface, PaymentInitData, PaymentResponse, PaymentVerification } from './payment-provider.interface';
import axios from 'axios';
import * as crypto from 'crypto';

@Injectable()
export class KkiapayProvider implements PaymentProviderInterface {
  private apiKey: string;
  private apiSecret: string;
  private sandbox: boolean;
  private baseUrl: string;

  constructor(private configService: ConfigService) {
    this.apiKey = this.configService.get<string>('KKIAPAY_API_KEY', '');
    this.apiSecret = this.configService.get<string>('KKIAPAY_API_SECRET', '');
    this.sandbox = this.configService.get<boolean>('KKIAPAY_SANDBOX', true);
    this.baseUrl = this.sandbox 
      ? 'https://api-sandbox.kkiapay.com' 
      : 'https://api.kkiapay.com';
  }

  async initializePayment(data: PaymentInitData): Promise<PaymentResponse> {
    try {
      const response = await axios.post(`${this.baseUrl}/v1/payments`, {
        amount: data.amount,
        currency: data.currency,
        description: `Subscription payment for modules: ${Object.keys(data.modules).join(', ')}`,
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
        transactionId: response.data.transaction_id,
        paymentUrl: response.data.payment_url,
        ...response.data,
      };
    } catch (error) {
      throw new Error(`KKiaPay initialization failed: ${error.message}`);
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
        status: response.data.status === 'SUCCESS' ? 'completed' : 'pending',
        transactionId: response.data.transaction_id,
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
    const webhookSecret = this.configService.get<string>('KKIAPAY_WEBHOOK_SECRET', '');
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
    return payload.transaction_id || payload.id || payload.transactionId;
  }

  extractStatus(payload: any): string {
    const status = payload.status || payload.state;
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
        refundId: response.data.refund_id,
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
