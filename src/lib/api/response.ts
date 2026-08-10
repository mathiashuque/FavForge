import { NextResponse } from "next/server";
import type { ApiErrorBody, ApiErrorCode } from "./contract";

export type { ApiErrorCode, ApiErrorBody } from "./contract";

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly details: string[];

  constructor(status: number, code: ApiErrorCode, message: string, details: string[] = []) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function apiErrorResponse(error: ApiError): NextResponse<ApiErrorBody> {
  return NextResponse.json(
    { error: { code: error.code, message: error.message, details: error.details } },
    { status: error.status },
  );
}
