// AI-assisted: see AI-ATTRIBUTION.md

// Thrown by a DAO when it is asked to create something that already exists.
// Services turn it into a user-facing error; it does not name any database.
export class ItemAlreadyExistsError extends Error {
  public constructor(message: string) {
    super(message);
    this.name = "ItemAlreadyExistsError";
  }
}
