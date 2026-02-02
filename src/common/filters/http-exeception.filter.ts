import {
    ArgumentsHost,
    Catch,
    ExceptionFilter,
    HttpException,
    HttpStatus,
} from '@nestjs/common';
import { PrismaClientInitializationError, PrismaClientKnownRequestError, PrismaClientValidationError } from '@prisma/client/runtime/client';
import { Request, Response } from 'express';

@Catch(
    HttpException,
    PrismaClientKnownRequestError,
    PrismaClientValidationError,
    PrismaClientInitializationError,
)

export class HttpExceptionFilter implements ExceptionFilter {
    catch(exception: any, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();
        const request = ctx.getRequest<Request>();

        let status = HttpStatus.INTERNAL_SERVER_ERROR;
        let message = 'Internal server error';

        if (exception instanceof PrismaClientKnownRequestError) {
            switch (exception.code) {
                case 'P2002': // Unique constraint failed
                    status = HttpStatus.CONFLICT;
                    message = `Duplicate value for field: ${exception.meta?.target}`;
                    break;

                case 'P2025': // Record not found
                    status = HttpStatus.NOT_FOUND;
                    message = 'Record not found';
                    break;

                default:
                    status = HttpStatus.UNPROCESSABLE_ENTITY;
                    message = exception.message;
            }
        }

        else if (exception instanceof PrismaClientValidationError) {
            status = HttpStatus.BAD_REQUEST;
            message = exception.message;
        }

        else if (exception instanceof PrismaClientInitializationError) {
            status = HttpStatus.SERVICE_UNAVAILABLE;
            message = 'Database connection failed';
        }

        else if (exception instanceof HttpException) {
            status = exception.getStatus();

            const responseMessage = exception.getResponse() as any;
            message = Array.isArray(responseMessage?.message)
                ? responseMessage.message[0]
                : responseMessage?.message || exception.message;
        }

        const errorName =
            Object.keys(HttpStatus).find(
                (key) => HttpStatus[key] === status,
            ) || 'Internal Server Error';

        response.status(status).json({
            status,
            message,
            error: errorName
                .split('_')
                .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
                .join(' '),
            timestamp: new Date().toISOString(),
            path: request.url,
            method: request.method,
        });
    }
}
