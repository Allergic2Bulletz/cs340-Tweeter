// AI-assisted: see AI-ATTRIBUTION.md
import "isomorphic-fetch";
import { ServerFacade } from "../../../src/model/net/ServerFacade";
import { onSessionExpired } from "../../../src/model/net/SessionEvents";

// Integration tests against the deployed API. Since M4A the server uses real
// data, so these only check error responses: they need no seeded data and
// never write to the database. Lambda cold starts can take a few seconds.
jest.setTimeout(20000);

describe("ServerFacade", () => {
    const serverFacade = new ServerFacade();
    const someUser = { firstName: "No", lastName: "Body", alias: "@nobody", imageUrl: "x" };

    it("rejects a registration with an empty alias as a bad request", async () => {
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

    it("rejects a wrong password as unauthorized", async () => {
        await expect(
            serverFacade.login({ alias: "@nobody", password: "wrong" }),
        ).rejects.toThrow("[unauthorized] Invalid alias or password");
    });

    it("rejects an unknown auth token as unauthorized", async () => {
        await expect(
            serverFacade.getMoreFollowers({
                token: "not-a-real-token",
                userAlias: "@nobody",
                pageSize: 10,
                lastItem: null,
            }),
        ).rejects.toThrow("[unauthorized]");
    });

    it("rejects a missing auth token as unauthorized", async () => {
        await expect(
            serverFacade.getFollowerCount({ token: "", user: someUser }),
        ).rejects.toThrow("[unauthorized] an auth token is required");
    });

    it("announces an expired session when the server returns 401", async () => {
        const listener = jest.fn();
        const unsubscribe = onSessionExpired(listener);
        try {
            await expect(
                serverFacade.getUser({ token: "not-a-real-token", alias: "@nobody" }),
            ).rejects.toThrow("[unauthorized]");
            expect(listener).toHaveBeenCalledTimes(1);
        } finally {
            unsubscribe();
        }
    });
});
