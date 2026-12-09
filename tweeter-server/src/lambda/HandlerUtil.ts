// AI-assisted: see AI-ATTRIBUTION.md

// API Gateway maps a thrown error to an HTTP status by matching its message
// against these tags (see x-common-amazon-responses in template.yaml).
// An error matching none of them would come back as HTTP 200, so anything
// untagged is wrapped as an internal server error.
const ERROR_TAG = /\[(bad-request|unauthorized|internal-server-error)\]/;

export async function runHandler<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (ERROR_TAG.test(message)) {
      throw error;
    }
    console.error(error);
    throw new Error(`[internal-server-error] ${message}`);
  }
}

export function badRequest(message: string): Error {
  return new Error(`[bad-request] ${message}`);
}
