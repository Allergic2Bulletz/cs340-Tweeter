# AI Attribution Log

## 2026-12-08: CLAUDE.md (new file)
- Tool: Claude Code (Claude Opus 5.5)
- Task: Add project instructions telling the agent to keep this attribution log and mark AI-assisted TypeScript files.
- Review: Done

## 2026-12-08: tweeter-server/tsconfig.json
- Tool: Claude Code (Claude Opus 5.5)
- Task: Fix the "rootDir must be explicitly set" TypeScript error by setting rootDir to ./src in the tweeter-server tsconfig.
- Review: Done; VSCode didn't offer the option to switch its TS version to 5.x but whatever

## 2026-12-08: .gitignore, tweeter-server/package.json, tweeter-server/scripts/update-layer.mjs (new file), README.md
- Tool: Claude Code (Claude Opus 5.5)
- Task: Make node_modules ignored at any depth (including the Lambda layer copy) and ignore SAM build output; automate copying node_modules into the Lambda layer as part of the server build, and document it in the README.
- Review: RIP nested gitignores, thank you claude for moving a forward slash to the other side of the word for me.

## 2026-12-08: tweeter-server/package.json, README.md
- Tool: Claude Code (Claude Opus 5.5)
- Task: Add a single npm command that builds the server, refreshes the layer, and runs sam build and sam deploy.
- Review: Done

## 2026-12-08: tweeter-shared/src/index.ts, tweeter-shared/src/model/domain/User.ts, tweeter-shared/src/model/domain/Status.ts, tweeter-shared/src/model/dto/UserDto.ts (new file), tweeter-shared/src/model/dto/StatusDto.ts (new file), tweeter-shared/src/model/net/request/TweeterRequest.ts (new file), tweeter-shared/src/model/net/request/AuthenticatedRequest.ts (new file), tweeter-shared/src/model/net/request/LoginRequest.ts (new file), tweeter-shared/src/model/net/request/RegisterRequest.ts (new file), tweeter-shared/src/model/net/request/GetUserRequest.ts (new file), tweeter-shared/src/model/net/request/PagedItemRequest.ts (new file), tweeter-shared/src/model/net/request/UserRequest.ts (new file), tweeter-shared/src/model/net/request/IsFollowerRequest.ts (new file), tweeter-shared/src/model/net/request/PostStatusRequest.ts (new file), tweeter-shared/src/model/net/response/TweeterResponse.ts (new file), tweeter-shared/src/model/net/response/AuthResponse.ts (new file), tweeter-shared/src/model/net/response/GetUserResponse.ts (new file), tweeter-shared/src/model/net/response/PagedItemResponse.ts (new file), tweeter-shared/src/model/net/response/CountResponse.ts (new file), tweeter-shared/src/model/net/response/IsFollowerResponse.ts (new file), tweeter-shared/src/model/net/response/FollowCountsResponse.ts (new file)
- Tool: Claude Code (Claude Opus 5.5)
- Task: Add DTO interfaces with toDto/fromDto on User and Status, and request/response interfaces for all 14 Web API endpoints, exported from tweeter-shared.
- Review: DTOs are contracts between front and backend for data types, request/response are the same for networking. Needs to be known by all participants in the contract (client + server)

## 2026-12-08: tweeter-server/src/lambda/HandlerUtil.ts (new file), tweeter-server/src/model/service/FollowService.ts (new file), tweeter-server/src/lambda/follow/GetFolloweesHandler.ts (new file), tweeter-server/template.yaml, tweeter-server/src/temp.ts (deleted)
- Tool: Claude Code (Claude Opus 5.5)
- Task: Implement the first server endpoint (get followees) with a server FollowService and Lambda handler, replace the template's sample endpoints with it, and add an Outputs section that prints the API URL.
- Review: - Review: Client service calls lambda function, which handles the request and queries its service for data on the server.

## 2026-12-08: tweeter-web/src/model/net/ClientCommunicator.ts (new file), tweeter-web/src/model/net/ServerFacade.ts (new file), tweeter-web/src/model/service/FollowService.ts
- Tool: Claude Code (Claude Opus 5.5)
- Task: Add the client network layer (ClientCommunicator and ServerFacade, pointed at the deployed API) and switch the client FollowService's loadMoreFollowees from FakeData to the ServerFacade.
- Review: Service converts to DTO and requests data/service from ServerFacade, which pairs arguments with the API endpoint to hit. ClientCommunicator takes that and parses it all into a request, gets the response, sends it back up the chain. DTOs are converted back by the Facade before being handed to the client service.

## 2026-12-08: tweeter-server/src/model/service/ServiceErrors.ts (new file), tweeter-server/src/lambda/HandlerUtil.ts, tweeter-server/src/model/service/FollowService.ts, tweeter-server/src/lambda/follow/GetFollowersHandler.ts (new file), tweeter-server/template.yaml, tweeter-web/src/model/net/ServerFacade.ts, tweeter-web/src/model/service/FollowService.ts
- Tool: Claude Code (Claude Opus 5.5)
- Task: Add the get followers endpoint end to end (server service, handler, template entry, ServerFacade method, client service), and move error/validation helpers from the handler layer into the service layer.
- Review: Done

## 2026-12-08: tweeter-server/src/model/service/FollowService.ts, tweeter-server/src/lambda/follow/GetFolloweeCountHandler.ts (new file), tweeter-server/src/lambda/follow/GetFollowerCountHandler.ts (new file), tweeter-server/src/lambda/follow/IsFollowerHandler.ts (new file), tweeter-server/src/lambda/follow/FollowHandler.ts (new file), tweeter-server/src/lambda/follow/UnfollowHandler.ts (new file), tweeter-server/template.yaml, tweeter-web/src/model/net/ServerFacade.ts, tweeter-web/src/model/service/FollowService.ts
- Tool: Claude Code (Claude Opus 5.5)
- Task: Add the followee count, follower count, is-follower, follow and unfollow endpoints end to end, and remove FakeData and the fake delays from the client FollowService.
- Review: Done

## 2026-12-08: tweeter-server/src/model/service/StatusService.ts (new file), tweeter-server/src/lambda/status/GetFeedHandler.ts (new file), tweeter-server/src/lambda/status/GetStoryHandler.ts (new file), tweeter-server/src/lambda/status/PostStatusHandler.ts (new file), tweeter-server/template.yaml, tweeter-web/src/model/net/ServerFacade.ts, tweeter-web/src/model/service/StatusService.ts
- Tool: Claude Code (Claude Opus 5.5)
- Task: Add the feed, story and post status endpoints end to end, and remove FakeData and the fake delay from the client StatusService.
- Review: Done

## 2026-12-08: tweeter-server/src/model/service/UserService.ts (new file), tweeter-server/src/lambda/user/GetUserHandler.ts (new file), tweeter-server/src/lambda/user/LoginHandler.ts (new file), tweeter-server/src/lambda/user/RegisterHandler.ts (new file), tweeter-server/src/lambda/user/LogoutHandler.ts (new file), tweeter-server/template.yaml, tweeter-web/src/model/net/ServerFacade.ts, tweeter-web/src/model/service/UserService.ts
- Tool: Claude Code (Claude Opus 5.5)
- Task: Add the get user, login, register and logout endpoints end to end, removing the last FakeData use from the client.
- Review: Done; hash + salts for passwords come later. Per spec; do not hash on client!

## 2026-12-08: tweeter-web/test/model/net/ServerFacade.test.ts (new file), tweeter-web/test/model/service/StatusService.test.ts (new file), tweeter-web/package.json, package-lock.json
- Tool: Claude Code (Claude Opus 5.5)
- Task: Write the M3 integration tests: ServerFacade register, get followers and follow counts against the deployed API, and StatusService story loading; add isomorphic-fetch as a dev dependency.
- Review: These are just temp for the FakeData and need to be rewritten later. For now, they work fine. Segments are cool.

## 2026-12-09: tweeter-server/package.json, tweeter-server/package-lock.json, tweeter-server/template.yaml
- Tool: Claude Code (Claude Opus 5.5)
- Task: M4A Phase 0: install the AWS SDK (DynamoDB, S3) and bcryptjs in the server, and define the five DynamoDB tables (user, authtoken, follow with follow_index, story, feed) plus table-name environment variables in template.yaml within the free-tier capacity budget.
- Review: bcrypt rounds are standard. Reviewed logic behind storing authorship in the feed.

## 2026-12-09: tweeter-server/src/model/dao/DataPage.ts (new file), tweeter-server/src/model/dao/DAOErrors.ts (new file), tweeter-server/src/model/dao/UserDAO.ts (new file), tweeter-server/src/model/dao/AuthTokenDAO.ts (new file), tweeter-server/src/model/dao/FollowDAO.ts (new file), tweeter-server/src/model/dao/StoryDAO.ts (new file), tweeter-server/src/model/dao/FeedDAO.ts (new file), tweeter-server/src/model/dao/ImageDAO.ts (new file), tweeter-server/src/model/dao/DAOFactory.ts (new file)
- Tool: Claude Code (Claude Opus 5.5)
- Task: M4A Phase 1: database-agnostic DAO interfaces (user, auth token, follow, story, feed, S3 image) and an abstract DAOFactory interface for the services to get DAOs from.
- Review: DAOFactory follows the same config-file pattern; every handler expects a DAOFactory and the config sets a specific implementation of the abstract parent DAOFactory that they all use. Only tricky spot here is that the DAOs have some logic like checking for an existing user on registration, so any specific implementation needs to follow those guidelines. Could use template methods but course spec recommends interfaces.

## 2026-12-09: tweeter-server/src/model/dao/AwsConfig.ts (new file), tweeter-server/src/model/dao/dynamo/DynamoDAO.ts (new file), tweeter-server/src/model/dao/dynamo/DynamoUserDAO.ts (new file), tweeter-server/src/model/dao/dynamo/DynamoAuthTokenDAO.ts (new file), tweeter-server/src/model/dao/dynamo/DynamoFollowDAO.ts (new file), tweeter-server/src/model/dao/dynamo/DynamoStoryDAO.ts (new file), tweeter-server/src/model/dao/dynamo/DynamoFeedDAO.ts (new file), tweeter-server/src/model/dao/s3/S3ImageDAO.ts (new file), tweeter-server/src/model/dao/AwsDAOFactory.ts (new file)
- Tool: Claude Code (Claude Opus 5.5)
- Task: M4A Phase 2: DynamoDB implementations of the DAO interfaces (sharing one client, a paging helper and batch read/write helpers with retries), an S3 implementation of ImageDAO, and AwsDAOFactory, smoke-tested against the live tables and bucket.
- Review: Reviewed queryPage specifically + how batch works. We pad out timestamp strings with 0 so sorting alphabetically matches sorting chronologically. Remember that there are no joins with DynamoDB (no sql)

## 2026-12-09: tweeter-server/src/model/service/AuthorizationService.ts (new file), tweeter-server/src/model/service/ServiceErrors.ts, tweeter-server/src/model/service/UserService.ts, tweeter-server/src/model/service/FollowService.ts, tweeter-server/src/model/service/StatusService.ts, tweeter-server/src/lambda/DAOConfig.ts (new file), tweeter-server/src/lambda/user/GetUserHandler.ts, tweeter-server/src/lambda/user/LoginHandler.ts, tweeter-server/src/lambda/user/LogoutHandler.ts, tweeter-server/src/lambda/user/RegisterHandler.ts, tweeter-server/src/lambda/follow/FollowHandler.ts, tweeter-server/src/lambda/follow/UnfollowHandler.ts, tweeter-server/src/lambda/follow/IsFollowerHandler.ts, tweeter-server/src/lambda/follow/GetFolloweeCountHandler.ts, tweeter-server/src/lambda/follow/GetFollowerCountHandler.ts, tweeter-server/src/lambda/follow/GetFolloweesHandler.ts, tweeter-server/src/lambda/follow/GetFollowersHandler.ts, tweeter-server/src/lambda/status/GetFeedHandler.ts, tweeter-server/src/lambda/status/GetStoryHandler.ts, tweeter-server/src/lambda/status/PostStatusHandler.ts
- Tool: Claude Code (Claude Opus 5.5)
- Task: M4A Phase 3: replace FakeData in the server services with the DAOs (through the DAOFactory chosen in DAOConfig.ts), add an AuthorizationService with 30-minute inactivity expiry, bcrypt password hashing, S3 profile image upload on register, and synchronous feed fan-out on post; tested end to end against the deployed API.
- Review: AuthorizationService clears expired tokens when checked. Synchronous feed fan-out on post just means your follower's feeds get updated when you post.

## 2026-12-10: tweeter-server/package.json, tweeter-server/package-lock.json, notes.md
- Tool: Claude Code (Claude Opus 5.5)
- Task: Add @types/node (Node 20) to the server so the editor recognizes Buffer, and note in notes.md that the Story tab not refreshing after a post is allowed by the M4A spec.
- Review: Done

## 2026-12-10: tweeter-server/template.yaml
- Tool: Claude Code (Claude Opus 5.5)
- Task: Give the login and register Lambdas 512 MB so bcrypt runs faster (warm login went from about 1.3 s to 0.4 s).
- Review: Done

## 2026-12-10: tweeter-web/src/model/net/SessionEvents.ts (new file), tweeter-web/src/model/net/ClientCommunicator.ts, tweeter-web/src/components/userInfo/UserInfoProvider.tsx, tweeter-web/test/model/net/ServerFacade.test.ts, tweeter-web/test/model/service/StatusService.test.ts (deleted)
- Tool: Claude Code (Claude Opus 5.5)
- Task: M4A Phase 4: sign the user out when the server returns 401 (e.g. a remembered session that expired on the server), using an observer that the network layer notifies and UserInfoProvider listens to; replace the M3 FakeData integration tests with data-independent error-response tests and delete the FakeData StatusService test.
- Review: SessionEvents required some review. Basic idea is that we register a listener function that we will call whenever something announces that our session has expired. Refer to UserInfoProvider to see an example of this being registered. What is confusing about it is that if an effect returns a function, React assumes it should be used on clean-up or re-render. So the registered listener (clear the user info context when the server tells us our session has expired) is called as a part of the observer pattern process... but the observer (listener) itself is not deleted until react re-mounts the Provider, which basically only happens when we close the app entirely. So we reuse the same listener run the same function (clear our user info) for the lifetime of the app.

## 2026-12-10: tweeter-server/scripts/seed-data.mjs (new file), tweeter-server/package.json
- Tool: Claude Code (Claude Opus 5.5)
- Task: M4A Phase 5: a re-runnable seed script (npm run seed) that registers @seedmain and 12 seed users through the deployed API, connects them with follows (and optionally the user's own account via DEV_ALIAS/DEV_PASSWORD), and posts statuses so every tab has more than 10 items.
- Review: Done

## 2026-12-10: tweeter-server/scripts/seed-data.mjs
- Tool: Claude Code (Claude Opus 5.5)
- Task: Make the seed script fill the user's own feed: when DEV_ALIAS/DEV_PASSWORD are given and that feed is empty, each seed user posts once more after the follows.
- Review: Done. I can find the token of my current session by examining the network tab and looking at one of my requests, then reduce that token's last-used value in dynamodb's authtoken table to manually force a session expiration

## 2026-12-10: tweeter-server/src/model/service/StoryService.ts (renamed from StatusService.ts), tweeter-server/src/model/service/FeedService.ts (new file), tweeter-server/src/lambda/status/GetFeedHandler.ts, tweeter-server/src/lambda/status/GetStoryHandler.ts, tweeter-server/src/lambda/status/PostStatusHandler.ts
- Tool: Claude Code (Claude Opus 5.5)
- Task: M4B Phase 0: split the server's StatusService into StoryService (story reads, posting) and FeedService (feed reads) to match the M4B architecture diagram; no behavior change.
- Review: Matches project spec; no changes yet just migrating functionality.

## 2026-12-10: tweeter-server/template.yaml
- Tool: Claude Code (Claude Opus 5.5)
- Task: M4B Phase 0: add the post-status and update-feed SQS queues (60 s visibility timeout, each with a dead-letter queue after 5 failed receives), pass their URLs to every Lambda as environment variables, and give postStatusFunction and getFeedFunction 512 MB.
- Review: TODO

## 2026-12-10: tweeter-server/src/model/dao/StatusQueueDAO.ts (new file), tweeter-server/src/model/dao/sqs/SqsStatusQueueDAO.ts (new file), tweeter-server/src/model/dao/AwsConfig.ts, tweeter-server/src/model/dao/DAOFactory.ts, tweeter-server/src/model/dao/AwsDAOFactory.ts, tweeter-server/package.json, tweeter-server/package-lock.json
- Tool: Claude Code (Claude Opus 5.5)
- Task: M4B Phase 0: a StatusQueueDAO interface (with the two message body types) and its SQS implementation, which sends one post-status message or update-feed jobs in batches of 10 and resends failed entries; add it to the DAO factory and install @aws-sdk/client-sqs.
- Review: TODO

## 2026-12-10: tweeter-server/src/model/dao/dynamo/DynamoDAO.ts
- Tool: Claude Code (Claude Opus 5.5)
- Task: M4B Phase 0: make batchPutAll retry ProvisionedThroughputExceededException / ThrottlingException with backoff (up to 10 times), so a throttled feed write doesn't fail the Lambda and send its SQS message back for a full retry.
- Review: TODO

## 2026-12-10: tweeter-server/src/model/service/FollowService.ts, tweeter-server/src/model/service/FeedService.ts, tweeter-server/src/lambda/queue/SqsEvent.ts (new file), tweeter-server/src/lambda/queue/PostUpdateFeedMessagesHandler.ts (new file), tweeter-server/src/lambda/queue/UpdateFeedsHandler.ts (new file), tweeter-server/template.yaml
- Tool: Claude Code (Claude Opus 5.5)
- Task: M4B Phase 1: the queue side of async feed updates: FollowService.queueFeedUpdates (pages followers, splits them into jobs of 100, queues update-feed messages), FeedService.updateFeeds, the two SQS-triggered handlers, and their Lambda functions in the template (BatchSize 1, update-feed concurrency 2).
- Review: TODO

## 2026-12-10: tweeter-server/src/model/service/StoryService.ts
- Tool: Claude Code (Claude Opus 5.5)
- Task: M4B Phase 1: postStatus now writes the story and sends one post-status queue message instead of writing every follower's feed before returning.
- Review: TODO

## 2026-12-10: tweeter-server/scripts/load-followers.mjs (new file), tweeter-server/package.json
- Tool: Claude Code (Claude Opus 5.5)
- Task: M4B Phase 2: a re-runnable bulk-load script (npm run load-followers) that registers @popular through the API, writes @follower1..@follower10000 and their follows straight to DynamoDB at a paced ~90 writes/s, then sets @popular's follower_count to the true count from the index.
- Review: TODO

## 2026-12-10: tweeter-server/src/model/dao/AwsConfig.ts, tweeter-server/src/model/dao/dynamo/DynamoDAO.ts, tweeter-server/src/model/dao/dynamo/DynamoFeedDAO.ts, tweeter-server/template.yaml
- Tool: Claude Code (Claude Opus 5.5)
- Task: M4B Phase 3: pace feed writes (FEED_WRITES_PER_SECOND = 48 per update-feed Lambda, ~96/s with 2 running) so the 10k fan-out stays under the feed table's 100 WCU instead of finishing on burst capacity, which the performance test treats as a meaningless result.
- Review: TODO

## 2026-12-10: tweeter-server/src/model/service/FollowService.ts
- Tool: Claude Code (Claude Opus 5.5)
- Task: M4B Phase 3 tuning: raise FOLLOWERS_PER_JOB from 100 to 500 after the warm-up run showed the gaps between short update-feed jobs left the Lambdas idle ~30% of the time (9,975/10,000 at 2 minutes).
- Review: TODO

## 2026-12-10: tweeter-server/template.yaml, tweeter-server/src/model/service/FollowService.ts
- Tool: Claude Code (Claude Opus 5.5)
- Task: M4B Phase 3 tuning: the Lambda logs showed each of the 2 update-feed Lambdas idling 0-11 s between jobs, so raise the trigger's MaximumConcurrency to 5, pace each Lambda at 19 writes/s (at most 95/s in total), and use 250-follower jobs (40 jobs, 8 per Lambda).
- Review: TODO

## 2026-12-10: tweeter-server/template.yaml, tweeter-server/src/model/service/FollowService.ts
- Tool: Claude Code (Claude Opus 5.5)
- Task: M4B Phase 3 tuning: the logs showed update-feed Lambdas waiting 8-10 s between jobs whenever the function was at its concurrency cap, so size jobs for a single wave: 2,000 followers per job (5 jobs for 10k, one per Lambda), updateFeedsFunction Timeout 180 s, and update-feed queue VisibilityTimeout 300 s.
- Review: TODO

## 2026-12-10: tweeter-server/scripts/seed-data.mjs
- Tool: Claude Code (Claude Opus 5.5)
- Task: M4B Phase 4: the seed script also creates @posttester (password "password", no follows) for the integration test, so its test posts reach no one's feed.
- Review: TODO

## 2026-12-10: tweeter-web/test/integration/PostStatus.integration.test.ts (new file)
- Tool: Claude Code (Claude Opus 5.5)
- Task: M4B Phase 4: integration test that logs in as @posttester, posts through the real PostStatusPresenter with a ts-mockito mock view against the deployed server, verifies the "Successfully posted!" message, and checks the new status's text, author and timestamp at the top of the user's story.
- Review: TODO
