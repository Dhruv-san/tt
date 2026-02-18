import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3Client = new S3Client({
  endpoint: process.env.B2_ENDPOINT,
  region: process.env.B2_REGION || "us-east-005",
  credentials: {
    accessKeyId: process.env.B2_KEY_ID || "",
    secretAccessKey: process.env.B2_APPLICATION_KEY || "",
  },
});

export async function uploadToB2(file: File, folder: string) {
  if (!process.env.B2_ENDPOINT || !process.env.B2_BUCKET_NAME) {
    console.warn("B2 configuration missing. Skipping upload.");
    return null;
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const key = `${folder}/${Date.now()}-${file.name}`;

  try {
    await s3Client.send(
      new PutObjectCommand({
        Bucket: process.env.B2_BUCKET_NAME,
        Key: key,
        Body: buffer,
        ContentType: file.type,
      })
    );

    return key; // Return the object key to store in DB
  } catch (error) {
    console.error("B2 Upload Error:", error);
    return null;
  }
}

export async function getPresignedUrl(key: string | null) {
  if (!key || !process.env.B2_BUCKET_NAME) return null;

  // If it's already a full URL (from previous version), try to extract the key or return it
  if (key.startsWith("http")) {
    try {
      const url = new URL(key);
      // Assuming key is the part after the bucket name or path
      // This is a bit brittle, but helps with migration
      // Let's just return it for now if it's already a URL
      return key;
    } catch (e) {
      return key;
    }
  }

  try {
    const command = new GetObjectCommand({
      Bucket: process.env.B2_BUCKET_NAME,
      Key: key,
    });

    // URL expires in 1 hour (3600 seconds)
    return await getSignedUrl(s3Client, command, { expiresIn: 3600 });
  } catch (error) {
    console.error("B2 Presign Error:", error);
    return null;
  }
}
