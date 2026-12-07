// Describes the logged-in user's public profile stored on the client
export interface User {
  id: string;
  name: string;
  email: string;
}

// Describes the data returned inside a successful register or login response
export interface AuthPayload {
  token: string;
  user: User;
}

// Describes the standard JSON wrapper returned by the backend ApiResponse class
export interface ApiResponse<T> {
  statusCode: number;
  data: T;
  message: string;
  success: boolean;
}

// Describes the error JSON returned by the backend ApiError handler
export interface ApiErrorResponse {
  success: boolean;
  statusCode?: number;
  message: string;
}

// Describes the form values sent to POST /api/auth/register
export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

// Describes the form values sent to POST /api/auth/login
export interface LoginInput {
  email: string;
  password: string;
}
