// AI-assisted: see AI-ATTRIBUTION.md
import { randomUUID } from "crypto";
import { AuthTokenDAO } from "../dao/AuthTokenDAO";
import { DAOFactory } from "../dao/DAOFactory";
import { requireToken, unauthorized } from "./ServiceErrors";

// Tokens expire after this long without being used (tweeter.md: "N minutes of inactivity").
export const TOKEN_TIMEOUT_MS = 30 * 60 * 1000;
// Skip rewriting last_used if it was refreshed this recently, to save write capacity.
const LAST_USED_REFRESH_MS = 60 * 1000;

// Creates and checks auth tokens. Every service except login and register
// calls authenticate() before doing anything else.
export class AuthorizationService {
  private readonly authTokenDAO: AuthTokenDAO;

  public constructor(daoFactory: DAOFactory) {
    this.authTokenDAO = daoFactory.createAuthTokenDAO();
  }

  // Returns the alias of the user the token belongs to, or throws [unauthorized]
  // if the token is missing, unknown or expired. A valid token's inactivity clock restarts.
  public async authenticate(token: string): Promise<string> {
    requireToken(token);
    const record = await this.authTokenDAO.getToken(token);
    if (record === null) {
      throw unauthorized("Invalid auth token. Please sign in again.");
    }

    const now = Date.now();
    const idleTime = now - record.lastUsed;
    if (idleTime > TOKEN_TIMEOUT_MS) {
      await this.authTokenDAO.deleteToken(token);
      throw unauthorized("Your session has expired. Please sign in again.");
    }
    if (idleTime > LAST_USED_REFRESH_MS) {
      await this.authTokenDAO.updateLastUsed(token, now);
    }
    return record.alias;
  }

  public async createToken(alias: string): Promise<string> {
    const token = randomUUID();
    await this.authTokenDAO.putToken({ token, alias, lastUsed: Date.now() });
    return token;
  }

  public async deleteToken(token: string): Promise<void> {
    requireToken(token);
    await this.authTokenDAO.deleteToken(token);
  }
}
