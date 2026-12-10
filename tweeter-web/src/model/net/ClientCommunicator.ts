// AI-assisted: see AI-ATTRIBUTION.md
import type { TweeterRequest, TweeterResponse } from "tweeter-shared";
import { notifySessionExpired } from "./SessionEvents";

// Handles the actual HTTP communication with the server. Adapted from the
// course-provided ClientCommunicator.
export class ClientCommunicator {
    private readonly SERVER_URL: string;

    public constructor(SERVER_URL: string) {
        this.SERVER_URL = SERVER_URL;
    }

    public async doPost<REQ extends TweeterRequest, RES extends TweeterResponse>(
        req: REQ | undefined,
        endpoint: string,
        headers?: Headers,
    ): Promise<RES> {
        if (headers && req) {
            headers.append("Content-type", "application/json");
        } else if (req) {
            headers = new Headers({ "Content-type": "application/json" });
        }

        const url = this.getUrl(endpoint);
        const params = this.getParams("POST", headers, req ? JSON.stringify(req) : undefined);

        let resp: Response;
        try {
            resp = await fetch(url, params);
        } catch (error) {
            console.error(error);
            throw new Error(`Could not reach the server: ${(error as Error).message}`);
        }

        if (resp.ok) {
            // resp.json() is untyped: RES is trusted to match what the server sends.
            return (await resp.json()) as RES;
        }

        // Error bodies from API Gateway are { "error": "..." } (see template.yaml),
        // while errors that bypass the mapping use Lambda's { "errorMessage": "..." }.
        const errorBody = await resp.json().catch(() => null);
        const message = errorBody?.error ?? errorBody?.errorMessage ?? resp.statusText;
        console.error(`POST ${endpoint} failed (${resp.status}): ${message}`);
        if (resp.status === 401) {
            // Missing, invalid or expired token: let the UI sign the user out.
            notifySessionExpired();
        }
        throw new Error(message);
    }

    private getUrl(endpoint: string): string {
        return this.SERVER_URL + endpoint;
    }

    private getParams(method: string, headers?: Headers, body?: BodyInit): RequestInit {
        const params: RequestInit = { method: method };

        if (headers) {
            params.headers = headers;
        }

        if (body) {
            params.body = body;
        }

        return params;
    }
}
