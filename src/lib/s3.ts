import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const s3Client = new S3Client({
  endpoint: process.env.B2_ENDPOINT, // e.g., https://s3.us-east-005.backblazeb2.com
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
  const fileName = `${folder}/${Date.now()}-${file.name}`;

  try {
    await s3Client.send(
      new PutObjectCommand({
        Bucket: process.env.B2_BUCKET_NAME,
        Key: fileName,
        Body: buffer,
        ContentType: file.type,
      })
    );

    // Format: https://bucket.endpoint/filename
    // For B2, usually it's https://f005.backblazeb2.com/file/bucket-name/filename
    // But since we use S3 interface, we can use the S3 URL format if public
    return `${process.env.B2_ENDPOINT.replace("https://", `https://${process.env.B2_BUCKET_NAME}.`)}/${fileName}`;
  } catch (error) {
    console.error("B2 Upload Error:", error);
    return null;
  }
}
