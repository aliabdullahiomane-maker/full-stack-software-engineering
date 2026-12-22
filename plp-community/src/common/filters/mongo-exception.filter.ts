import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { mongo } from 'mongoose';
import type { Response } from 'express';

@Catch(mongo.MongoServerError)
export class MongoExceptionFilter implements ExceptionFilter {
  catch(exception: mongo.MongoServerError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    if (exception.code === 11000) {
      const fields = Object.keys(exception.keyValue ?? {}).join(', ');
      return res.status(409).json({
        statusCode: 409,
        error: 'Conflict',
        message: `Duplicate value for: ${fields}`,
      });
    }
    return res
      .status(500)
      .json({ statusCode: 500, message: 'Internal server error' });
  }
}