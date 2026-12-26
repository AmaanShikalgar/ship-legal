import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
const s3 = new S3Client({ region: 'eu-west-2' });
const Bucket = process.env.RECORDINGS_BUCKET;
export const putRecording = (Key, Body) => s3.send(new PutObjectCommand({ Bucket, Key, Body }));
export const removeRecording = (Key) => s3.send(new DeleteObjectCommand({ Bucket, Key }));
