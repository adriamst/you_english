import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class FiltroExcepcionesHttp implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : null;

    const message =
      typeof exceptionResponse === 'string'
        ? exceptionResponse
        : ((exceptionResponse as { message?: string | string[] } | null)
            ?.message ?? 'Error interno del servidor');

    response.status(status).json({
      statusCode: status,
      // multer responde "File too large" en inglés cuando se pasa del límite.
      message:
        status === HttpStatus.PAYLOAD_TOO_LARGE
          ? 'El archivo es demasiado grande (máximo 4 MB)'
          : message,
      timestamp: new Date().toISOString(),
    });
  }
}
