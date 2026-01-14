import { Response } from 'express';

export const sendSuccess = (res: Response, data: any, message: string = 'Success', statusCode: number = 200) => {
    return res.status(statusCode).json({
        success: true,
        message,
        data
    });
};

export const sendError = (res: Response, message: string = 'Internal Server Error', statusCode: number = 500, error?: any) => {
    return res.status(statusCode).json({
        success: false,
        error: message,
        ...(process.env.NODE_ENV !== 'production' && error ? { debug: error } : {})
    });
};
