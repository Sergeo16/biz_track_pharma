import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class AiService {
  private aiEngineUrl: string;
  private aiEngineApiKey: string;

  constructor(
    private httpService: HttpService,
    private configService: ConfigService,
  ) {
    this.aiEngineUrl = this.configService.get<string>('AI_ENGINE_URL', 'http://localhost:8001');
    this.aiEngineApiKey = this.configService.get<string>('AI_ENGINE_API_KEY', '');
  }

  async predictStockRupture(companyId: string, productId?: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.aiEngineUrl}/predict/stock-rupture`, {
          company_id: companyId,
          product_id: productId,
        }, {
          headers: {
            'X-API-Key': this.aiEngineApiKey,
          },
        }),
      );

      return response.data;
    } catch (error) {
      throw new Error(`AI prediction failed: ${error.message}`);
    }
  }

  async optimizeInventory(companyId: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.aiEngineUrl}/optimize/inventory`, {
          company_id: companyId,
        }, {
          headers: {
            'X-API-Key': this.aiEngineApiKey,
          },
        }),
      );

      return response.data;
    } catch (error) {
      throw new Error(`AI optimization failed: ${error.message}`);
    }
  }

  async detectFraud(companyId: string, startDate?: Date, endDate?: Date) {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.aiEngineUrl}/detect/fraud`, {
          company_id: companyId,
          start_date: startDate,
          end_date: endDate,
        }, {
          headers: {
            'X-API-Key': this.aiEngineApiKey,
          },
        }),
      );

      return response.data;
    } catch (error) {
      throw new Error(`Fraud detection failed: ${error.message}`);
    }
  }

  async chat(companyId: string, query: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.aiEngineUrl}/chat`, {
          company_id: companyId,
          query,
        }, {
          headers: {
            'X-API-Key': this.aiEngineApiKey,
          },
        }),
      );

      return response.data;
    } catch (error) {
      throw new Error(`AI chat failed: ${error.message}`);
    }
  }

  async generateInsights(companyId: string, period: 'week' | 'month' = 'month') {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.aiEngineUrl}/insights/generate`, {
          company_id: companyId,
          period,
        }, {
          headers: {
            'X-API-Key': this.aiEngineApiKey,
          },
        }),
      );

      return response.data;
    } catch (error) {
      throw new Error(`Insight generation failed: ${error.message}`);
    }
  }
}
