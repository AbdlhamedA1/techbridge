/** A service the UI is ready for, but the backend has not wired yet. */
export class ServiceNotConnectedError extends Error {
  readonly service: string;

  constructor(service: string) {
    super(`${service} is not connected yet`);
    this.name = "ServiceNotConnectedError";
    this.service = service;
  }
}

/** Any other failed call the UI should surface with a retry. */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}
