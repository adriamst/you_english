import { Injectable } from '@nestjs/common';

@Injectable()
export class HealthService {
  obtenerEstado() {
    return {
      status: 'ok',
      service: 'you_english-api',
      timestamp: new Date().toISOString(),
    };
  }
}
