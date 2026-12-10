// AI-assisted: see AI-ATTRIBUTION.md

// Error messages carry a tag that API Gateway maps to an HTTP status
// (see x-common-amazon-responses in template.yaml).

export function badRequest(message: string): Error {
  return new Error(`[bad-request] ${message}`);
}

export function unauthorized(message: string): Error {
  return new Error(`[unauthorized] ${message}`);
}

// Throws a bad request if a required string field is missing or empty.
export function requireValue(value: unknown, fieldName: string): void {
  if (value === undefined || value === null || value === "") {
    throw badRequest(`${fieldName} is required`);
  }
}

// Only checks that a token was sent. AuthorizationService.authenticate does
// the real lookup and expiry check.
export function requireToken(token: string | undefined): void {
  if (!token) {
    throw unauthorized("an auth token is required");
  }
}

export function validatePageRequest(token: string, userAlias: string, pageSize: number): void {
  requireToken(token);
  requireValue(userAlias, "userAlias");
  if (typeof pageSize !== "number" || pageSize <= 0) {
    throw badRequest("pageSize must be a positive number");
  }
}
