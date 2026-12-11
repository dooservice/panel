import { Service } from '@angular/core';
import type { UploadedPart } from '../domain/backup.model';
import { UploadInterruptedError } from '../domain/upload-interrupted-error';

/** Each part goes with an XMLHttpRequest: the presigned addresses are not the API, and fetch reports no upload progress. */
@Service()
export class PresignedUpload {
  /** Sends every part in order; `onProgress` receives the whole file's percent. */
  async send(file: File, partUrls: string[], partSize: number, onProgress: (percent: number) => void): Promise<UploadedPart[]> {
    const parts: UploadedPart[] = [];
    for (const [index, url] of partUrls.entries()) {
      const start = index * partSize;
      const etag = await this.sendPart(url, file.slice(start, start + partSize), partPercent =>
        onProgress(Math.round(((index + partPercent / 100) / partUrls.length) * 100)));
      parts.push({ PartNumber: index + 1, ETag: etag });
    }
    return parts;
  }

  private sendPart(url: string, chunk: Blob, onProgress: (percent: number) => void): Promise<string> {
    return new Promise((resolve, reject) => {
      const request = new XMLHttpRequest();
      request.open('PUT', url);
      request.upload.addEventListener('progress', event => {
        if (event.lengthComputable) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      });
      request.addEventListener('load', () => {
        if (request.status < 200 || request.status >= 300) {
          reject(new UploadInterruptedError(`Part upload failed with HTTP ${request.status}`));
          return;
        }
        const etag = request.getResponseHeader('ETag');
        if (!etag) {
          reject(new UploadInterruptedError('ETag header missing — configure CORS ExposeHeaders: ETag on the S3 bucket'));
          return;
        }
        onProgress(100);
        resolve(etag);
      });
      request.addEventListener('error', () => reject(new UploadInterruptedError('Network error during upload')));
      request.send(chunk);
    });
  }
}
