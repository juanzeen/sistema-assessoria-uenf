import { ENV } from './_core/env';
import { Storage } from '@google-cloud/storage';

const storage = new Storage({ projectId: ENV.gcpProjectId });
const bucket = storage.bucket(ENV.gcpBucketname);

interface GenerateUrlOptions {
  fileKey: string;
  action: 'read' | 'write';
  mimeType?: string;
}

export async function getSignedStorageUrl({ fileKey, action, mimeType }: GenerateUrlOptions): Promise<string> {
  const file = bucket.file(fileKey);

  const config: any = {
    version: 'v4',
    action: action,
    expires: Date.now() + (action === 'write' ? 15 : 60) * 60 * 1000,
  };

  if (action === 'write') {
    if (!mimeType) throw new Error('mimeType é obrigatório para escrita');
    config.contentType = mimeType;
  }

  const [url] = await file.getSignedUrl(config);
  return url;
}

export async function deleteStorageFile(fileKey: string): Promise<void> {
  await bucket.file(fileKey).delete();
}
