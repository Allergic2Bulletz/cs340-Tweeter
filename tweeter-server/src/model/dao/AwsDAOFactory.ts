// AI-assisted: see AI-ATTRIBUTION.md
import { AuthTokenDAO } from "./AuthTokenDAO";
import { DAOFactory } from "./DAOFactory";
import { DynamoAuthTokenDAO } from "./dynamo/DynamoAuthTokenDAO";
import { DynamoFeedDAO } from "./dynamo/DynamoFeedDAO";
import { DynamoFollowDAO } from "./dynamo/DynamoFollowDAO";
import { DynamoStoryDAO } from "./dynamo/DynamoStoryDAO";
import { DynamoUserDAO } from "./dynamo/DynamoUserDAO";
import { FeedDAO } from "./FeedDAO";
import { FollowDAO } from "./FollowDAO";
import { ImageDAO } from "./ImageDAO";
import { S3ImageDAO } from "./s3/S3ImageDAO";
import { SqsStatusQueueDAO } from "./sqs/SqsStatusQueueDAO";
import { StatusQueueDAO } from "./StatusQueueDAO";
import { StoryDAO } from "./StoryDAO";
import { UserDAO } from "./UserDAO";

// The AWS implementation of DAOFactory: DynamoDB for data, S3 for images,
// SQS for the feed-update queues.
export class AwsDAOFactory implements DAOFactory {
  public createUserDAO(): UserDAO {
    return new DynamoUserDAO();
  }

  public createAuthTokenDAO(): AuthTokenDAO {
    return new DynamoAuthTokenDAO();
  }

  public createFollowDAO(): FollowDAO {
    return new DynamoFollowDAO();
  }

  public createStoryDAO(): StoryDAO {
    return new DynamoStoryDAO();
  }

  public createFeedDAO(): FeedDAO {
    return new DynamoFeedDAO();
  }

  public createImageDAO(): ImageDAO {
    return new S3ImageDAO();
  }

  public createStatusQueueDAO(): StatusQueueDAO {
    return new SqsStatusQueueDAO();
  }
}
