// AI-assisted: see AI-ATTRIBUTION.md
import { AuthToken, Status, User } from "tweeter-shared";
import type {
    AuthenticatedRequest,
    AuthResponse,
    CountResponse,
    FollowCountsResponse,
    GetUserRequest,
    GetUserResponse,
    IsFollowerRequest,
    IsFollowerResponse,
    LoginRequest,
    PagedItemRequest,
    PagedItemResponse,
    PostStatusRequest,
    RegisterRequest,
    StatusDto,
    TweeterRequest,
    TweeterResponse,
    UserDto,
    UserRequest,
} from "tweeter-shared";
import { ClientCommunicator } from "./ClientCommunicator";

// A plain constant, not import.meta.env: Jest can't compile import.meta.
// This is the TweeterApiUrl printed by `npm run deploy` in tweeter-server.
const SERVER_URL = "https://7d4un1p1od.execute-api.us-west-2.amazonaws.com/prod";

// One method per Web API endpoint. Converts DTOs in responses back into domain objects.
export class ServerFacade {
    private clientCommunicator = new ClientCommunicator(SERVER_URL);

    public async getMoreFollowees(request: PagedItemRequest<UserDto>): Promise<[User[], boolean]> {
        return this.getPage(request, "/followee/list", User.fromDto, "followees");
    }

    public async getMoreFollowers(request: PagedItemRequest<UserDto>): Promise<[User[], boolean]> {
        return this.getPage(request, "/follower/list", User.fromDto, "followers");
    }

    public async getFolloweeCount(request: UserRequest): Promise<number> {
        const response = await this.post<UserRequest, CountResponse>(request, "/followee/count");
        return response.count;
    }

    public async getFollowerCount(request: UserRequest): Promise<number> {
        const response = await this.post<UserRequest, CountResponse>(request, "/follower/count");
        return response.count;
    }

    public async getIsFollowerStatus(request: IsFollowerRequest): Promise<boolean> {
        const response = await this.post<IsFollowerRequest, IsFollowerResponse>(request, "/follow/status");
        return response.isFollower;
    }

    public async follow(request: UserRequest): Promise<[followerCount: number, followeeCount: number]> {
        const response = await this.post<UserRequest, FollowCountsResponse>(request, "/follow/follow");
        return [response.followerCount, response.followeeCount];
    }

    public async unfollow(request: UserRequest): Promise<[followerCount: number, followeeCount: number]> {
        const response = await this.post<UserRequest, FollowCountsResponse>(request, "/follow/unfollow");
        return [response.followerCount, response.followeeCount];
    }

    public async getMoreFeedItems(request: PagedItemRequest<StatusDto>): Promise<[Status[], boolean]> {
        return this.getPage(request, "/status/feed", Status.fromDto, "feed items");
    }

    public async getMoreStoryItems(request: PagedItemRequest<StatusDto>): Promise<[Status[], boolean]> {
        return this.getPage(request, "/status/story", Status.fromDto, "story items");
    }

    public async postStatus(request: PostStatusRequest): Promise<void> {
        await this.post<PostStatusRequest, TweeterResponse>(request, "/status/post");
    }

    public async getUser(request: GetUserRequest): Promise<User | null> {
        const response = await this.post<GetUserRequest, GetUserResponse>(request, "/user/get");
        return User.fromDto(response.user);
    }

    public async login(request: LoginRequest): Promise<[User, AuthToken]> {
        return this.authenticate(request, "/user/login");
    }

    public async register(request: RegisterRequest): Promise<[User, AuthToken]> {
        return this.authenticate(request, "/user/register");
    }

    public async logout(request: AuthenticatedRequest): Promise<void> {
        await this.post<AuthenticatedRequest, TweeterResponse>(request, "/user/logout");
    }

    private async authenticate<REQ extends TweeterRequest>(request: REQ, endpoint: string): Promise<[User, AuthToken]> {
        const response = await this.post<REQ, AuthResponse>(request, endpoint);
        const user = User.fromDto(response.user);
        if (user === null) {
            throw new Error("The server did not return a user");
        }
        // The server sends only the token string; the timestamp records when the client received it.
        return [user, new AuthToken(response.token, Date.now())];
    }

    // Sends the request and throws if the server reports failure.
    private async post<REQ extends TweeterRequest, RES extends TweeterResponse>(
        request: REQ,
        endpoint: string,
    ): Promise<RES> {
        const response = await this.clientCommunicator.doPost<REQ, RES>(request, endpoint);
        this.checkSuccess(response);
        return response;
    }

    private async getPage<DTO, ITEM>(
        request: PagedItemRequest<DTO>,
        endpoint: string,
        fromDto: (dto: DTO) => ITEM | null,
        itemDescription: string,
    ): Promise<[ITEM[], boolean]> {
        const response = await this.post<PagedItemRequest<DTO>, PagedItemResponse<DTO>>(request, endpoint);

        if (response.items == null) {
            throw new Error(`No ${itemDescription} found`);
        }
        return [response.items.map((dto) => fromDto(dto) as ITEM), response.hasMore];
    }

    private checkSuccess(response: TweeterResponse): void {
        if (!response.success) {
            console.error(response);
            throw new Error(response.message ?? "Unknown server error");
        }
    }
}
