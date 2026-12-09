// AI-assisted: see AI-ATTRIBUTION.md
import "isomorphic-fetch";
import { AuthToken, Status, Type, User } from "tweeter-shared";
import { StatusService } from "../../../src/model/service/StatusService";

// Integration test: StatusService -> ServerFacade -> deployed API (FakeData).
jest.setTimeout(20000);

describe("StatusService", () => {
    const statusService = new StatusService();
    const authToken = new AuthToken("test-token", Date.now());

    it("loads the first page of a user's story", async () => {
        const [statuses, hasMore] = await statusService.loadMoreStoryItems(authToken, "@allen", 10, null);

        expect(statuses).toHaveLength(10);
        expect(hasMore).toBe(true);

        statuses.forEach((status) => {
            expect(status).toBeInstanceOf(Status);
            expect(status.user).toBeInstanceOf(User);
            expect(status.post.length).toBeGreaterThan(0);
            expect(status.timestamp).toBeGreaterThanOrEqual(0);
        });

        // FakeData's statuses are "Post <round> <user index>", one per user in order
        expect(statuses.map((status) => status.post.split("\n")[0])).toEqual(
            [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((j) => `Post 0 ${j}`),
        );

        const first = statuses[0];
        expect(first.post).toContain("Post 0 0");
        expect(first.user.alias).toBe("@allen");
        expect(first.user.name).toBe("Allen Anderson");

        // Segments are not sent over the network; the Status constructor rebuilds them
        expect(first.segments.some((segment) => segment.type === Type.alias && segment.text === "@amy")).toBe(true);
        expect(first.segments.some((segment) => segment.type === Type.url && segment.text === "http://byu.edu")).toBe(true);
    });

    it("loads the next page after the last status", async () => {
        const [firstPage] = await statusService.loadMoreStoryItems(authToken, "@allen", 5, null);
        const [secondPage] = await statusService.loadMoreStoryItems(authToken, "@allen", 5, firstPage[4]);

        expect(secondPage).toHaveLength(5);
        expect(secondPage.some((status) => firstPage.some((seen) => seen.equals(status)))).toBe(false);
        expect(secondPage[0].post).toContain("Post 0 5");
        expect(secondPage[0].timestamp).toBeGreaterThan(firstPage[4].timestamp);
    });
});
