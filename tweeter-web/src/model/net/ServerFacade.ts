// AI-assisted: see AI-ATTRIBUTION.md
import { User } from "tweeter-shared";
import type { PagedItemRequest, PagedItemResponse, TweeterResponse, UserDto } from "tweeter-shared";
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

    private async getPage<DTO, ITEM>(
        request: PagedItemRequest<DTO>,
        endpoint: string,
        fromDto: (dto: DTO) => ITEM | null,
        itemDescription: string,
    ): Promise<[ITEM[], boolean]> {
        const response = await this.clientCommunicator.doPost<
            PagedItemRequest<DTO>,
            PagedItemResponse<DTO>
        >(request, endpoint);

        this.checkSuccess(response);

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
