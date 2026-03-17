/**
 * Purpose: Build in-browser "stored" ZIP blobs without external dependencies.
 * Used by: Model exports and performance dashboard chart ZIP export.
 * Created for: Remove duplicated CRC32/ZIP packing logic across components.
 */

const ZIP_LOCAL_FILE_SIGNATURE = 0x04034b50;
const ZIP_CENTRAL_FILE_SIGNATURE = 0x02014b50;
const ZIP_END_OF_CENTRAL_SIGNATURE = 0x06054b50;

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let j = 0; j < 8; j += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

const toUint16LE = (value) => {
  const v = Number(value) >>> 0;
  return new Uint8Array([v & 0xff, (v >>> 8) & 0xff]);
};

const toUint32LE = (value) => {
  const v = Number(value) >>> 0;
  return new Uint8Array([
    v & 0xff,
    (v >>> 8) & 0xff,
    (v >>> 16) & 0xff,
    (v >>> 24) & 0xff,
  ]);
};

const concatenateBytes = (parts) => {
  const totalLength = parts.reduce((sum, part) => sum + part.length, 0);
  const output = new Uint8Array(totalLength);
  let offset = 0;
  parts.forEach((part) => {
    output.set(part, offset);
    offset += part.length;
  });
  return output;
};

const computeCrc32 = (data) => {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i += 1) {
    crc = CRC32_TABLE[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
};

export const createStoredZipBlob = (entries, mimeType = "application/zip") => {
  const encoder = new TextEncoder();
  const localFileParts = [];
  const centralDirectoryParts = [];
  let offset = 0;

  entries.forEach((entry) => {
    const nameBytes = encoder.encode(String(entry?.name ?? "file.bin"));
    const dataBytes =
      entry?.data instanceof Uint8Array
        ? entry.data
        : encoder.encode(String(entry?.data ?? ""));

    const crc32 = computeCrc32(dataBytes);
    const size = dataBytes.length;

    const localHeader = concatenateBytes([
      toUint32LE(ZIP_LOCAL_FILE_SIGNATURE),
      toUint16LE(20),
      toUint16LE(0),
      toUint16LE(0),
      toUint16LE(0),
      toUint16LE(0),
      toUint32LE(crc32),
      toUint32LE(size),
      toUint32LE(size),
      toUint16LE(nameBytes.length),
      toUint16LE(0),
      nameBytes,
    ]);

    localFileParts.push(localHeader, dataBytes);

    const centralHeader = concatenateBytes([
      toUint32LE(ZIP_CENTRAL_FILE_SIGNATURE),
      toUint16LE(20),
      toUint16LE(20),
      toUint16LE(0),
      toUint16LE(0),
      toUint16LE(0),
      toUint16LE(0),
      toUint32LE(crc32),
      toUint32LE(size),
      toUint32LE(size),
      toUint16LE(nameBytes.length),
      toUint16LE(0),
      toUint16LE(0),
      toUint16LE(0),
      toUint16LE(0),
      toUint32LE(0),
      toUint32LE(offset),
      nameBytes,
    ]);

    centralDirectoryParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  });

  const centralDirectoryOffset = offset;
  const centralDirectory = concatenateBytes(centralDirectoryParts);
  const centralDirectorySize = centralDirectory.length;

  const endOfCentralDirectory = concatenateBytes([
    toUint32LE(ZIP_END_OF_CENTRAL_SIGNATURE),
    toUint16LE(0),
    toUint16LE(0),
    toUint16LE(entries.length),
    toUint16LE(entries.length),
    toUint32LE(centralDirectorySize),
    toUint32LE(centralDirectoryOffset),
    toUint16LE(0),
  ]);

  const zipBytes = concatenateBytes([
    ...localFileParts,
    centralDirectory,
    endOfCentralDirectory,
  ]);

  return new Blob([zipBytes], {
    type: mimeType || "application/octet-stream",
  });
};
