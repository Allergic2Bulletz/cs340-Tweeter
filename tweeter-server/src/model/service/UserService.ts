// AI-assisted: see AI-ATTRIBUTION.md
import * as bcrypt from "bcryptjs";
import { UserDto } from "tweeter-shared";
import { DAOFactory } from "../dao/DAOFactory";
import { ItemAlreadyExistsError } from "../dao/DAOErrors";
import { ImageDAO } from "../dao/ImageDAO";
import { UserDAO } from "../dao/UserDAO";
import { AuthorizationService } from "./AuthorizationService";
import { badRequest, requireValue, unauthorized } from "./ServiceErrors";

// bcrypt cost factor: 2^10 rounds. The salt is random per password and is
// stored inside the hash string, so there is no separate salt column.
const BCRYPT_ROUNDS = 10;
// Letters and digits only after the @, so mention links (@[a-zA-Z0-9]+) match whole aliases.
const ALIAS_PATTERN = /^@[a-zA-Z0-9]+$/;
const IMAGE_CONTENT_TYPES: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  bmp: "image/bmp",
  svg: "image/svg+xml",
};

export class UserService {
  private readonly userDAO: UserDAO;
  private readonly imageDAO: ImageDAO;
  private readonly authorizationService: AuthorizationService;

  public constructor(daoFactory: DAOFactory) {
    this.userDAO = daoFactory.createUserDAO();
    this.imageDAO = daoFactory.createImageDAO();
    this.authorizationService = new AuthorizationService(daoFactory);
  }

  public async getUser(token: string, alias: string): Promise<UserDto | null> {
    await this.authorizationService.authenticate(token);
    requireValue(alias, "alias");
    const record = await this.userDAO.getUser(normalizeAlias(alias));
    return record?.user ?? null;
  }

  // Returns the signed-in user and a new auth token.
  public async login(alias: string, password: string): Promise<[UserDto, string]> {
    requireValue(alias, "alias");
    requireValue(password, "password");

    const record = await this.userDAO.getUser(normalizeAlias(alias));
    // Same message whether the alias or the password is wrong, so login can't
    // be used to find out which aliases exist.
    if (record === null || !(await bcrypt.compare(password, record.passwordHash))) {
      throw unauthorized("Invalid alias or password");
    }

    const token = await this.authorizationService.createToken(record.user.alias);
    return [record.user, token];
  }

  // Returns the new user and an auth token. The image arrives base64-encoded.
  public async register(
    firstName: string,
    lastName: string,
    alias: string,
    password: string,
    userImageBytes: string,
    imageFileExtension: string,
  ): Promise<[UserDto, string]> {
    requireValue(firstName, "firstName");
    requireValue(lastName, "lastName");
    requireValue(alias, "alias");
    requireValue(password, "password");
    requireValue(userImageBytes, "userImageBytes");
    requireValue(imageFileExtension, "imageFileExtension");

    const newAlias = normalizeAlias(alias);
    if (!ALIAS_PATTERN.test(newAlias)) {
      throw badRequest("Alias may only contain letters and digits");
    }
    // Check before uploading, so a taken alias can't overwrite its owner's image.
    if ((await this.userDAO.getUser(newAlias)) !== null) {
      throw aliasTaken(newAlias);
    }

    const extension = imageFileExtension.toLowerCase().replace(/^\./, "");
    const imageUrl = await this.imageDAO.putImage(
      `${newAlias.substring(1)}.${extension}`,
      userImageBytes,
      IMAGE_CONTENT_TYPES[extension] ?? `image/${extension}`,
    );
    const user: UserDto = { firstName, lastName, alias: newAlias, imageUrl };
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    try {
      await this.userDAO.createUser(user, passwordHash);
    } catch (error) {
      if (error instanceof ItemAlreadyExistsError) {
        throw aliasTaken(newAlias);
      }
      throw error;
    }

    const token = await this.authorizationService.createToken(newAlias);
    return [user, token];
  }

  public async logout(token: string): Promise<void> {
    await this.authorizationService.deleteToken(token);
  }
}

// Aliases are stored with a leading @; users may type them without it.
function normalizeAlias(alias: string): string {
  const trimmed = alias.trim();
  return trimmed.startsWith("@") ? trimmed : `@${trimmed}`;
}

function aliasTaken(alias: string): Error {
  return badRequest(`Alias ${alias} is already taken`);
}
