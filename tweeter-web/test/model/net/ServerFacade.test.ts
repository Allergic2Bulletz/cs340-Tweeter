// AI-assisted: see AI-ATTRIBUTION.md
import "isomorphic-fetch";
import { AuthToken, User } from "tweeter-shared";
import { ServerFacade } from "../../../src/model/net/ServerFacade";

// Integration tests: these call the deployed API, which still serves FakeData.
// Lambda cold starts can take a few seconds, hence the longer timeout.
jest.setTimeout(20000);

describe("ServerFacade", () => {
    const serverFacade = new ServerFacade();
    const token = "test-token";
    const allen = new User(
        "Allen",
        "Anderson",
        "@allen",
        "https://faculty.cs.byu.edu/~jwilkerson/cs340/tweeter/images/donald_duck.png",
    );

    describe("register", () => {
        it("returns the registered user and an auth token", async () => {
            const [user, authToken] = await serverFacade.register({
                firstName: "Test",
                lastName: "User",
                alias: "@testuser",
                password: "password",
                userImageBytes: "iVBORw0KGgo=",
                imageFileExtension: "png",
            });

            // FakeData always registers Allen Anderson
            expect(user).toBeInstanceOf(User);
            expect(user.equals(allen)).toBe(true);
            expect(user.firstName).toBe("Allen");
            expect(user.lastName).toBe("Anderson");
            expect(user.imageUrl).toBe(allen.imageUrl);

            expect(authToken).toBeInstanceOf(AuthToken);
            expect(authToken.token.length).toBeGreaterThan(0);
        });

        it("rejects a request with an empty alias as a bad request", async () => {
            await expect(
                serverFacade.register({
                    firstName: "Test",
                    lastName: "User",
                    alias: "",
                    password: "password",
                    userImageBytes: "iVBORw0KGgo=",
                    imageFileExtension: "png",
                }),
            ).rejects.toThrow("[bad-request] alias is required");
        });
    });

    describe("getMoreFollowers", () => {
        it("returns the first page of followers", async () => {
            const [followers, hasMore] = await serverFacade.getMoreFollowers({
                token,
                userAlias: "@allen",
                pageSize: 10,
                lastItem: null,
            });

            expect(followers).toHaveLength(10);
            expect(hasMore).toBe(true);
            followers.forEach((follower) => expect(follower).toBeInstanceOf(User));
            expect(followers[0].alias).toBe("@amy");
            expect(followers[0].name).toBe("Amy Ames");
            // FakeData omits the user whose followers are being listed
            expect(followers.some((follower) => follower.equals(allen))).toBe(false);
        });

        it("continues after the last item of the previous page", async () => {
            const [firstPage] = await serverFacade.getMoreFollowers({
                token,
                userAlias: "@allen",
                pageSize: 3,
                lastItem: null,
            });
            const [secondPage] = await serverFacade.getMoreFollowers({
                token,
                userAlias: "@allen",
                pageSize: 3,
                lastItem: firstPage[2].toDto(),
            });

            expect(firstPage.map((user) => user.alias)).toEqual(["@amy", "@bob", "@bonnie"]);
            expect(secondPage.map((user) => user.alias)).toEqual(["@chris", "@cindy", "@dan"]);
        });
    });

    describe("follow counts", () => {
        // FakeData returns a random count from 1 to 10
        it("returns the follower count", async () => {
            const count = await serverFacade.getFollowerCount({ token, user: allen.toDto() });

            expect(Number.isInteger(count)).toBe(true);
            expect(count).toBeGreaterThanOrEqual(1);
            expect(count).toBeLessThanOrEqual(10);
        });

        it("returns the followee count", async () => {
            const count = await serverFacade.getFolloweeCount({ token, user: allen.toDto() });

            expect(Number.isInteger(count)).toBe(true);
            expect(count).toBeGreaterThanOrEqual(1);
            expect(count).toBeLessThanOrEqual(10);
        });
    });
});
