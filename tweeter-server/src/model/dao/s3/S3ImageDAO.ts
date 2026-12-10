// AI-assisted: see AI-ATTRIBUTION.md
import { ObjectCannedACL, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { IMAGE_BUCKET, REGION } from "../AwsConfig";
import { ImageDAO } from "../ImageDAO";

// One client per Lambda container, like the DynamoDB client.
const s3Client = new S3Client({ region: REGION });

// Stores profile images in a public-read bucket that lives outside the SAM
// stack (Block Public Access off, ACLs allowed), so a stack teardown can't delete it.
export class S3ImageDAO implements ImageDAO {
  public async putImage(
    fileName: string,
    imageBase64: string,
    contentType: string,
  ): Promise<string> {
    const key = `image/${fileName}`;
    try {
      await s3Client.send(
        new PutObjectCommand({
          Bucket: IMAGE_BUCKET,
          Key: key,
          Body: Buffer.from(imageBase64, "base64"),
          ContentType: contentType,
          ACL: ObjectCannedACL.public_read,
        }),
      );
    } catch (error) {
      throw new Error(`S3 put image failed: ${error}`);
    }
    return `https://${IMAGE_BUCKET}.s3.${REGION}.amazonaws.com/${key}`;
  }
}
