// Custom error class so every failed request carries an HTTP status code and clear message
export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly success: boolean;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.success = false;
    // Preserve the proper prototype chain so `instanceof ApiError` works reliably
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}
