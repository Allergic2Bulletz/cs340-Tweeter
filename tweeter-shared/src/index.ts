// AI-assisted: see AI-ATTRIBUTION.md
//
// All classes that should be avaialble to other modules need to exported here. export * does not work when
// uploading to lambda. Instead we have to list each export.
// Interfaces must use `export type` because this module compiles with isolatedModules.

//
// Domain classes
//
export { Follow } from "./model/domain/Follow";
export { PostSegment, Type } from "./model/domain/PostSegment";
export { Status } from "./model/domain/Status";
export { User } from "./model/domain/User";
export { AuthToken } from "./model/domain/AuthToken";

//
// DTOs
//
export type { UserDto } from "./model/dto/UserDto";
export type { StatusDto } from "./model/dto/StatusDto";

//
// Requests
//
export type { TweeterRequest } from "./model/net/request/TweeterRequest";
export type { AuthenticatedRequest } from "./model/net/request/AuthenticatedRequest";
export type { LoginRequest } from "./model/net/request/LoginRequest";
export type { RegisterRequest } from "./model/net/request/RegisterRequest";
export type { GetUserRequest } from "./model/net/request/GetUserRequest";
export type { PagedItemRequest } from "./model/net/request/PagedItemRequest";
export type { UserRequest } from "./model/net/request/UserRequest";
export type { IsFollowerRequest } from "./model/net/request/IsFollowerRequest";
export type { PostStatusRequest } from "./model/net/request/PostStatusRequest";

//
// Responses
//
export type { TweeterResponse } from "./model/net/response/TweeterResponse";
export type { AuthResponse } from "./model/net/response/AuthResponse";
export type { GetUserResponse } from "./model/net/response/GetUserResponse";
export type { PagedItemResponse } from "./model/net/response/PagedItemResponse";
export type { CountResponse } from "./model/net/response/CountResponse";
export type { IsFollowerResponse } from "./model/net/response/IsFollowerResponse";
export type { FollowCountsResponse } from "./model/net/response/FollowCountsResponse";

//
// Utilities
//
export { FakeData } from "./util/FakeData";
