// AI-assisted: see AI-ATTRIBUTION.md

export interface AuthTokenRecord {
  readonly token: string;
  readonly alias: string;
  readonly lastUsed: number; // epoch milliseconds
}

export interface AuthTokenDAO {
  putToken(record: AuthTokenRecord): Promise<void>;
  getToken(token: string): Promise<AuthTokenRecord | null>;
  updateLastUsed(token: string, lastUsed: number): Promise<void>;
  deleteToken(token: string): Promise<void>;
}
