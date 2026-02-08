import { Readable } from "node:stream";
import { Busboy, type BusboyFileStream } from "@fastify/busboy";

export interface ParsedFile {
  fieldname: string;
  filename: string;
  mimeType: string;
  data: Buffer;
}

export function parseMultipart(headers: Record<string, string | undefined>, body: Buffer): Promise<ParsedFile[]> {
  return new Promise((resolve, reject) => {
    const files: ParsedFile[] = [];
    const busboy = Busboy({
      headers: headers as { "content-type": string },
    });

    busboy.on("file", (fieldname: string, stream: BusboyFileStream, filename: string, _encoding: string, mimeType: string) => {
      const chunks: Buffer[] = [];
      stream.on("data", (chunk: Buffer) => chunks.push(chunk));
      stream.on("end", () => {
        files.push({ fieldname, filename, mimeType, data: Buffer.concat(chunks) });
      });
    });

    busboy.on("finish", () => resolve(files));
    busboy.on("error", (err: unknown) => reject(err));

    const readable = Readable.from([body]);
    readable.pipe(busboy);
  });
}
