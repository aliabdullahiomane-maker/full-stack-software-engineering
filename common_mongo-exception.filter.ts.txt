import { ArgumentsHost, Catch, ConflictException, ExceptionFilter } from '@nestjs/common';
import { MongoServerError } from 'mongodb';

@Catch(MongoServerError)
export class MongoExceptionFilter implements ExceptionFilter {
  catch(err: MongoServerError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    if (err.code === 11000) {
      const fields = Object.keys(err.keyValue ?? {}).join(', ');
      const ex = new ConflictException(`Duplicate value for: ${fields}`);
      return res.status(409).json(ex.getResponse());
    }
    res.status(500).json({ statusCode: 500, message: 'Internal server error' });
  }
}
