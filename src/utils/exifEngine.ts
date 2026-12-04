export type ImageFormat = 'JPEG' | 'PNG' | 'WEBP' | 'UNKNOWN';
export type CleaningMode = 'strip-all' | 'preserve-orientation';
export type QualityOption = 85 | 92 | 98 | 100;
export type MetadataCategory = 'GPS' | 'Camera' | 'Timestamp' | 'Software' | 'Orientation' | 'Other';

export interface MetadataTagEntry {
  key: string;
  label: string;
  value: string;
  category: MetadataCategory;
  source: string;
  sensitive: boolean;
}

export interface GpsData {
  latitude: number;
  longitude: number;
  latitudeDms: string;
  longitudeDms: string;
  altitudeMeters?: number;
  dateStamp?: string;
}

export interface ParsedMetadata {
  format: ImageFormat;
  mimeType: string;
  width: number;
  height: number;
  orientation: number;
  orientationLabel: string;
  make?: string;
  model?: string;
  lensModel?: string;
  software?: string;
  dateTimeOriginal?: string;
  modifyDate?: string;
  gps?: GpsData;
  hasExif: boolean;
  hasXmp: boolean;
  hasIptc: boolean;
  hasComments: boolean;
  segmentsFound: string[];
  tags: MetadataTagEntry[];
  tagsCount: number;
  riskLevel: 'gps' | 'device' | 'clean';
}

export interface CleanResult {
  blob: Blob;
  buffer: ArrayBuffer;
  cleanedSize: number;
  remainingTagsCount: number;
  methodUsed: 'binary-lossless' | 'canvas-reencode' | 'canvas-oriented';
}

const ORIENTATION_LABELS: Record<number, string> = {
  1: '1 (Normal)',
  2: '2 (Flip Horizontal)',
  3: '3 (Rotate 180°)',
  4: '4 (Flip Vertical)',
  5: '5 (Transpose)',
  6: '6 (Rotate 90° CW)',
  7: '7 (Transverse)',
  8: '8 (Rotate 270° CW)',
};

export function getOrientationLabel(orientation: number): string {
  return ORIENTATION_LABELS[orientation] || `${orientation} (Unknown)`;
}

function readAscii(view: DataView, offset: number, length: number): string {
  const max = Math.min(view.byteLength, offset + length);
  let out = '';
  for (let i = offset; i < max; i++) {
    const code = view.getUint8(i);
    if (code === 0) break;
    if (code >= 32 && code <= 126) {
      out += String.fromCharCode(code);
    }
  }
  return out.trim();
}

function readUtf8(bytes: Uint8Array): string {
  try {
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes).replace(/\0+$/, '').trim();
  } catch {
    return '';
  }
}

function formatDms(decimal: number, posHemisphere: string, negHemisphere: string): string {
  const hemi = decimal >= 0 ? posHemisphere : negHemisphere;
  const abs = Math.abs(decimal);
  const deg = Math.floor(abs);
  const minFloat = (abs - deg) * 60;
  const min = Math.floor(minFloat);
  const sec = ((minFloat - min) * 60).toFixed(2);
  return `${deg}° ${String(min).padStart(2, '0')}' ${sec.padStart(5, '0')}" ${hemi}`;
}

export function detectFormat(bytes: Uint8Array): { format: ImageFormat; mimeType: string } {
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    return { format: 'JPEG', mimeType: 'image/jpeg' };
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { format: 'PNG', mimeType: 'image/png' };
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { format: 'WEBP', mimeType: 'image/webp' };
  }
  return { format: 'UNKNOWN', mimeType: 'application/octet-stream' };
}

interface TiffParseOutput {
  tags: MetadataTagEntry[];
  orientation?: number;
  make?: string;
  model?: string;
  lensModel?: string;
  software?: string;
  dateTimeOriginal?: string;
  modifyDate?: string;
  width?: number;
  height?: number;
  gps?: GpsData;
}

const TIFF_TAG_NAMES: Record<number, { key: string; label: string; category: MetadataCategory; sensitive: boolean }> = {
  0x010e: { key: 'ImageDescription', label: 'Image Description', category: 'Other', sensitive: false },
  0x010f: { key: 'Make', label: 'Camera Make', category: 'Camera', sensitive: true },
  0x0110: { key: 'Model', label: 'Camera Model', category: 'Camera', sensitive: true },
  0x0112: { key: 'Orientation', label: 'EXIF Orientation', category: 'Orientation', sensitive: false },
  0x0131: { key: 'Software', label: 'Editing Software', category: 'Software', sensitive: true },
  0x0132: { key: 'ModifyDate', label: 'Modify Date', category: 'Timestamp', sensitive: true },
  0x013b: { key: 'Artist', label: 'Artist / Author', category: 'Other', sensitive: true },
  0x8298: { key: 'Copyright', label: 'Copyright', category: 'Other', sensitive: true },
  0x829a: { key: 'ExposureTime', label: 'Exposure Time', category: 'Camera', sensitive: false },
  0x829d: { key: 'FNumber', label: 'Aperture (f-number)', category: 'Camera', sensitive: false },
  0x8827: { key: 'ISOSpeedRatings', label: 'ISO Speed', category: 'Camera', sensitive: false },
  0x9003: { key: 'DateTimeOriginal', label: 'Date Taken (Original)', category: 'Timestamp', sensitive: true },
  0x9004: { key: 'CreateDate', label: 'Date Digitized', category: 'Timestamp', sensitive: true },
  0x920a: { key: 'FocalLength', label: 'Focal Length', category: 'Camera', sensitive: false },
  0x9286: { key: 'UserComment', label: 'User Comment', category: 'Other', sensitive: true },
  0xa002: { key: 'PixelXDimension', label: 'EXIF Width', category: 'Orientation', sensitive: false },
  0xa003: { key: 'PixelYDimension', label: 'EXIF Height', category: 'Orientation', sensitive: false },
  0xa431: { key: 'BodySerialNumber', label: 'Camera Serial Number', category: 'Camera', sensitive: true },
  0xa433: { key: 'LensMake', label: 'Lens Make', category: 'Camera', sensitive: false },
  0xa434: { key: 'LensModel', label: 'Lens Model', category: 'Camera', sensitive: true },
  0xa435: { key: 'LensSerialNumber', label: 'Lens Serial Number', category: 'Camera', sensitive: true },
};

function parseTiffPayload(buffer: ArrayBuffer, tiffStart: number, byteLength: number, sourceLabel: string): TiffParseOutput {
  const result: TiffParseOutput = { tags: [] };
  if (tiffStart + 8 > byteLength) return result;

  const view = new DataView(buffer);
  const endianMarker = view.getUint16(tiffStart, false);
  let littleEndian = false;
  if (endianMarker === 0x4949) {
    littleEndian = true;
  } else if (endianMarker === 0x4d4d) {
    littleEndian = false;
  } else {
    return result;
  }

  const magic = view.getUint16(tiffStart + 2, littleEndian);
  if (magic !== 42) return result;

  const ifd0Offset = view.getUint32(tiffStart + 4, littleEndian);
  if (ifd0Offset < 8 || tiffStart + ifd0Offset >= byteLength) return result;

  const visited = new Set<number>();

  let gpsLatRef = 'N';
  let gpsLonRef = 'E';
  let gpsLatNums: number[] | null = null;
  let gpsLonNums: number[] | null = null;
  let gpsAltRef = 0;
  let gpsAltVal: number | undefined;
  let gpsDateStamp: string | undefined;

  const TYPE_SIZES: Record<number, number> = {
    1: 1, // BYTE
    2: 1, // ASCII
    3: 2, // SHORT
    4: 4, // LONG
    5: 8, // RATIONAL
    7: 1, // UNDEFINED
    9: 4, // SLONG
    10: 8, // SRATIONAL
  };

  const readValues = (type: number, count: number, valueOffsetField: number): number[] | string | null => {
    const unitSize = TYPE_SIZES[type] || 1;
    const totalBytes = count * unitSize;
    if (totalBytes <= 0 || totalBytes > 65536) return null;

    const dataOffset = totalBytes <= 4 ? valueOffsetField : tiffStart + view.getUint32(valueOffsetField, littleEndian);
    if (dataOffset < tiffStart || dataOffset + totalBytes > byteLength) return null;

    if (type === 2) {
      return readAscii(view, dataOffset, count);
    }
    if (type === 7) {
      const sub = new Uint8Array(buffer, dataOffset, Math.min(count, 256));
      return readUtf8(sub);
    }

    const nums: number[] = [];
    const safeCount = Math.min(count, 16);
    for (let i = 0; i < safeCount; i++) {
      const pos = dataOffset + i * unitSize;
      if (pos + unitSize > byteLength) break;
      if (type === 1) nums.push(view.getUint8(pos));
      else if (type === 3) nums.push(view.getUint16(pos, littleEndian));
      else if (type === 4) nums.push(view.getUint32(pos, littleEndian));
      else if (type === 9) nums.push(view.getInt32(pos, littleEndian));
      else if (type === 5) {
        const num = view.getUint32(pos, littleEndian);
        const den = view.getUint32(pos + 4, littleEndian);
        nums.push(den !== 0 ? num / den : 0);
      } else if (type === 10) {
        const num = view.getInt32(pos, littleEndian);
        const den = view.getInt32(pos + 4, littleEndian);
        nums.push(den !== 0 ? num / den : 0);
      }
    }
    return nums;
  };

  const parseIfd = (ifdRelOffset: number, kind: 'IFD0' | 'EXIF' | 'GPS') => {
    const absOffset = tiffStart + ifdRelOffset;
    if (visited.has(absOffset) || absOffset + 2 > byteLength) return;
    visited.add(absOffset);

    const entryCount = view.getUint16(absOffset, littleEndian);
    if (entryCount > 256) return;

    for (let i = 0; i < entryCount; i++) {
      const entryOffset = absOffset + 2 + i * 12;
      if (entryOffset + 12 > byteLength) break;

      const tagId = view.getUint16(entryOffset, littleEndian);
      const type = view.getUint16(entryOffset + 2, littleEndian);
      const count = view.getUint32(entryOffset + 4, littleEndian);
      const valueFieldOffset = entryOffset + 8;

      if (kind === 'IFD0' && tagId === 0x8769) {
        const subOffset = view.getUint32(valueFieldOffset, littleEndian);
        parseIfd(subOffset, 'EXIF');
        continue;
      }
      if (kind === 'IFD0' && tagId === 0x8825) {
        const subOffset = view.getUint32(valueFieldOffset, littleEndian);
        parseIfd(subOffset, 'GPS');
        continue;
      }

      const rawVal = readValues(type, count, valueFieldOffset);
      if (rawVal === null) continue;

      if (kind === 'GPS') {
        if (tagId === 0x0001 && typeof rawVal === 'string' && rawVal) {
          gpsLatRef = rawVal[0].toUpperCase();
        } else if (tagId === 0x0002 && Array.isArray(rawVal) && rawVal.length >= 3) {
          gpsLatNums = rawVal;
        } else if (tagId === 0x0003 && typeof rawVal === 'string' && rawVal) {
          gpsLonRef = rawVal[0].toUpperCase();
        } else if (tagId === 0x0004 && Array.isArray(rawVal) && rawVal.length >= 3) {
          gpsLonNums = rawVal;
        } else if (tagId === 0x0005 && Array.isArray(rawVal) && rawVal.length >= 1) {
          gpsAltRef = rawVal[0];
        } else if (tagId === 0x0006 && Array.isArray(rawVal) && rawVal.length >= 1) {
          gpsAltVal = rawVal[0];
        } else if (tagId === 0x001d && typeof rawVal === 'string' && rawVal) {
          gpsDateStamp = rawVal;
        }
        continue;
      }

      const meta = TIFF_TAG_NAMES[tagId];
      let displayValue = '';
      if (typeof rawVal === 'string') {
        displayValue = rawVal;
      } else if (Array.isArray(rawVal) && rawVal.length > 0) {
        if (tagId === 0x0112) {
          result.orientation = rawVal[0];
          displayValue = getOrientationLabel(rawVal[0]);
        } else if (tagId === 0x829a) {
          const val = rawVal[0];
          displayValue = val > 0 && val < 1 ? `1/${Math.round(1 / val)} s` : `${val.toFixed(2)} s`;
        } else if (tagId === 0x829d) {
          displayValue = `f/${rawVal[0].toFixed(1)}`;
        } else if (tagId === 0x920a) {
          displayValue = `${rawVal[0].toFixed(1)} mm`;
        } else {
          displayValue = rawVal.join(', ');
        }
      }

      if (!displayValue) continue;

      if (tagId === 0x010f) result.make = displayValue;
      if (tagId === 0x0110) result.model = displayValue;
      if (tagId === 0x0131) result.software = displayValue;
      if (tagId === 0x0132) result.modifyDate = displayValue;
      if (tagId === 0x9003) result.dateTimeOriginal = displayValue;
      if (tagId === 0xa434) result.lensModel = displayValue;
      if (tagId === 0xa002 && Array.isArray(rawVal)) result.width = rawVal[0];
      if (tagId === 0xa003 && Array.isArray(rawVal)) result.height = rawVal[0];

      result.tags.push({
        key: meta?.key || `Tag_0x${tagId.toString(16).toUpperCase().padStart(4, '0')}`,
        label: meta?.label || `EXIF Tag 0x${tagId.toString(16).toUpperCase()}`,
        value: displayValue,
        category: meta?.category || 'Other',
        source: sourceLabel,
        sensitive: meta?.sensitive ?? false,
      });
    }
  };

  parseIfd(ifd0Offset, 'IFD0');

  if (gpsLatNums && gpsLonNums) {
    let lat = gpsLatNums[0] + gpsLatNums[1] / 60 + gpsLatNums[2] / 3600;
    let lon = gpsLonNums[0] + gpsLonNums[1] / 60 + gpsLonNums[2] / 3600;
    if (gpsLatRef === 'S') lat = -Math.abs(lat);
    if (gpsLonRef === 'W') lon = -Math.abs(lon);

    if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
      const altitudeMeters =
        gpsAltVal !== undefined ? (gpsAltRef === 1 ? -gpsAltVal : gpsAltVal) : undefined;
      const latDms = formatDms(lat, 'N', 'S');
      const lonDms = formatDms(lon, 'E', 'W');
      result.gps = {
        latitude: lat,
        longitude: lon,
        latitudeDms: latDms,
        longitudeDms: lonDms,
        altitudeMeters,
        dateStamp: gpsDateStamp,
      };
      result.tags.unshift({
        key: 'GPSCoordinates',
        label: 'GPS Coordinates',
        value: `${lat.toFixed(6)}, ${lon.toFixed(6)} (${latDms} · ${lonDms})`,
        category: 'GPS',
        source: `${sourceLabel} GPS IFD`,
        sensitive: true,
      });
      if (altitudeMeters !== undefined) {
        result.tags.splice(1, 0, {
          key: 'GPSAltitude',
          label: 'GPS Altitude',
          value: `${altitudeMeters.toFixed(1)} m`,
          category: 'GPS',
          source: `${sourceLabel} GPS IFD`,
          sensitive: true,
        });
      }
    }
  }

  return result;
}

function extractXmpFields(xml: string, sourceLabel: string): { tags: MetadataTagEntry[]; software?: string; make?: string; model?: string; createDate?: string } {
  const tags: MetadataTagEntry[] = [];
  let software: string | undefined;
  let make: string | undefined;
  let model: string | undefined;
  let createDate: string | undefined;

  const patterns: Array<{ regex: RegExp; key: string; label: string; category: MetadataCategory; sensitive: boolean }> = [
    { regex: /<xmp:CreatorTool>([^<]+)<\/xmp:CreatorTool>/i, key: 'xmp:CreatorTool', label: 'XMP Creator Tool', category: 'Software', sensitive: true },
    { regex: /xmp:CreatorTool="([^"]+)"/i, key: 'xmp:CreatorTool', label: 'XMP Creator Tool', category: 'Software', sensitive: true },
    { regex: /<photoshop:DateCreated>([^<]+)<\/photoshop:DateCreated>/i, key: 'photoshop:DateCreated', label: 'XMP Date Created', category: 'Timestamp', sensitive: true },
    { regex: /<xmp:CreateDate>([^<]+)<\/xmp:CreateDate>/i, key: 'xmp:CreateDate', label: 'XMP Create Date', category: 'Timestamp', sensitive: true },
    { regex: /<tiff:Make>([^<]+)<\/tiff:Make>/i, key: 'tiff:Make', label: 'XMP Camera Make', category: 'Camera', sensitive: true },
    { regex: /<tiff:Model>([^<]+)<\/tiff:Model>/i, key: 'tiff:Model', label: 'XMP Camera Model', category: 'Camera', sensitive: true },
    { regex: /<dc:creator>[\s\S]*?<rdf:li[^>]*>([^<]+)<\/rdf:li>/i, key: 'dc:creator', label: 'XMP Author', category: 'Other', sensitive: true },
    { regex: /<dc:rights>[\s\S]*?<rdf:li[^>]*>([^<]+)<\/rdf:li>/i, key: 'dc:rights', label: 'XMP Rights', category: 'Other', sensitive: true },
  ];

  const seenKeys = new Set<string>();
  for (const p of patterns) {
    const match = xml.match(p.regex);
    if (match && match[1]) {
      const val = match[1].trim();
      if (!val || seenKeys.has(p.key)) continue;
      seenKeys.add(p.key);
      if (p.key === 'xmp:CreatorTool') software = val;
      if (p.key === 'tiff:Make') make = val;
      if (p.key === 'tiff:Model') model = val;
      if (p.key === 'photoshop:DateCreated' || p.key === 'xmp:CreateDate') createDate = val;
      tags.push({
        key: p.key,
        label: p.label,
        value: val,
        category: p.category,
        source: sourceLabel,
        sensitive: p.sensitive,
      });
    }
  }

  if (tags.length === 0 && xml.length > 0) {
    tags.push({
      key: 'XMPPacket',
      label: 'XMP Metadata Packet',
      value: `${xml.length} bytes embedded XML`,
      category: 'Software',
      source: sourceLabel,
      sensitive: true,
    });
  }

  return { tags, software, make, model, createDate };
}

export function inspectImageMetadata(buffer: ArrayBuffer, _fileName = '', mimeHint = ''): ParsedMetadata {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const detected = detectFormat(bytes);
  const format = detected.format;
  const mimeType = detected.format !== 'UNKNOWN' ? detected.mimeType : mimeHint || 'application/octet-stream';

  const result: ParsedMetadata = {
    format,
    mimeType,
    width: 0,
    height: 0,
    orientation: 1,
    orientationLabel: getOrientationLabel(1),
    hasExif: false,
    hasXmp: false,
    hasIptc: false,
    hasComments: false,
    segmentsFound: [],
    tags: [],
    tagsCount: 0,
    riskLevel: 'clean',
  };

  if (format === 'JPEG') {
    let offset = 2;
    while (offset + 4 <= bytes.length) {
      if (bytes[offset] !== 0xff) {
        offset++;
        continue;
      }
      while (offset < bytes.length && bytes[offset] === 0xff) offset++;
      if (offset >= bytes.length) break;

      const marker = bytes[offset];
      offset++;

      if (marker === 0xd9 || marker === 0xda) break; // EOI or SOS
      if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      if (offset + 2 > bytes.length) break;

      const segLen = view.getUint16(offset, false);
      if (segLen < 2 || offset + segLen > bytes.length) break;
      const payloadStart = offset + 2;
      const payloadEnd = offset + segLen;

      // SOF0..SOF3 for pixel dimensions
      if ((marker >= 0xc0 && marker <= 0xc3) && payloadStart + 5 <= payloadEnd) {
        result.height = view.getUint16(payloadStart + 1, false);
        result.width = view.getUint16(payloadStart + 3, false);
      }

      if (marker === 0xe1) {
        const header6 = readAscii(view, payloadStart, 6);
        if (header6 === 'Exif') {
          result.hasExif = true;
          result.segmentsFound.push('APP1 (EXIF)');
          const tiffOut = parseTiffPayload(buffer, payloadStart + 6, payloadEnd, 'JPEG APP1');
          result.tags.push(...tiffOut.tags);
          if (tiffOut.orientation) {
            result.orientation = tiffOut.orientation;
            result.orientationLabel = getOrientationLabel(tiffOut.orientation);
          }
          if (tiffOut.make) result.make = tiffOut.make;
          if (tiffOut.model) result.model = tiffOut.model;
          if (tiffOut.lensModel) result.lensModel = tiffOut.lensModel;
          if (tiffOut.software) result.software = tiffOut.software;
          if (tiffOut.dateTimeOriginal) result.dateTimeOriginal = tiffOut.dateTimeOriginal;
          if (tiffOut.modifyDate) result.modifyDate = tiffOut.modifyDate;
          if (tiffOut.gps) result.gps = tiffOut.gps;
          if (!result.width && tiffOut.width) result.width = tiffOut.width;
          if (!result.height && tiffOut.height) result.height = tiffOut.height;
        } else {
          const header29 = readAscii(view, payloadStart, 29);
          if (header29.includes('ns.adobe.com/xap/1.0')) {
            result.hasXmp = true;
            result.segmentsFound.push('APP1 (XMP)');
            const xmlBytes = bytes.subarray(payloadStart + 29, payloadEnd);
            const xmlStr = readUtf8(xmlBytes);
            const xmpParsed = extractXmpFields(xmlStr, 'JPEG XMP');
            result.tags.push(...xmpParsed.tags);
            if (!result.software && xmpParsed.software) result.software = xmpParsed.software;
            if (!result.make && xmpParsed.make) result.make = xmpParsed.make;
            if (!result.model && xmpParsed.model) result.model = xmpParsed.model;
            if (!result.dateTimeOriginal && xmpParsed.createDate) result.dateTimeOriginal = xmpParsed.createDate;
          }
        }
      } else if (marker === 0xed) {
        result.hasIptc = true;
        result.segmentsFound.push('APP13 (IPTC)');
        result.tags.push({
          key: 'IPTC_APP13',
          label: 'IPTC / Photoshop IRB',
          value: `${segLen - 2} bytes`,
          category: 'Other',
          source: 'JPEG APP13',
          sensitive: true,
        });
      } else if (marker === 0xfe) {
        const commentText = readUtf8(bytes.subarray(payloadStart, payloadEnd));
        if (commentText) {
          result.hasComments = true;
          result.segmentsFound.push('COM (Comment)');
          result.tags.push({
            key: 'JPEG_COM',
            label: 'JPEG Comment',
            value: commentText.slice(0, 180),
            category: 'Other',
            source: 'JPEG COM',
            sensitive: true,
          });
        }
      }

      offset = payloadEnd;
    }
  } else if (format === 'PNG') {
    let offset = 8;
    while (offset + 12 <= bytes.length) {
      const length = view.getUint32(offset, false);
      const type = String.fromCharCode(
        bytes[offset + 4],
        bytes[offset + 5],
        bytes[offset + 6],
        bytes[offset + 7]
      );
      const dataStart = offset + 8;
      const dataEnd = dataStart + length;
      if (dataEnd + 4 > bytes.length) break;

      if (type === 'IHDR' && length >= 8) {
        result.width = view.getUint32(dataStart, false);
        result.height = view.getUint32(dataStart + 4, false);
      } else if (type === 'eXIf') {
        result.hasExif = true;
        result.segmentsFound.push('PNG eXIf');
        const tiffOut = parseTiffPayload(buffer, dataStart, dataEnd, 'PNG eXIf');
        result.tags.push(...tiffOut.tags);
        if (tiffOut.orientation) {
          result.orientation = tiffOut.orientation;
          result.orientationLabel = getOrientationLabel(tiffOut.orientation);
        }
        if (tiffOut.make) result.make = tiffOut.make;
        if (tiffOut.model) result.model = tiffOut.model;
        if (tiffOut.lensModel) result.lensModel = tiffOut.lensModel;
        if (tiffOut.software) result.software = tiffOut.software;
        if (tiffOut.dateTimeOriginal) result.dateTimeOriginal = tiffOut.dateTimeOriginal;
        if (tiffOut.modifyDate) result.modifyDate = tiffOut.modifyDate;
        if (tiffOut.gps) result.gps = tiffOut.gps;
      } else if (type === 'tEXt' || type === 'iTXt' || type === 'zTXt') {
        result.hasComments = true;
        result.segmentsFound.push(`PNG ${type}`);
        const chunkBytes = bytes.subarray(dataStart, dataEnd);
        const nullIdx = chunkBytes.indexOf(0);
        const keyword = nullIdx > 0 ? readUtf8(chunkBytes.subarray(0, nullIdx)) : type;
        const valBytes = nullIdx > 0 ? chunkBytes.subarray(nullIdx + 1) : chunkBytes;
        const textVal = type === 'zTXt' ? `[Compressed ${valBytes.length} bytes]` : readUtf8(valBytes);
        if (keyword.toLowerCase().includes('xmp') || textVal.includes('x:xmpmeta')) {
          result.hasXmp = true;
          const xmpParsed = extractXmpFields(textVal, `PNG ${type}`);
          result.tags.push(...xmpParsed.tags);
          if (!result.software && xmpParsed.software) result.software = xmpParsed.software;
        } else {
          if (keyword.toLowerCase() === 'software' && !result.software) {
            result.software = textVal;
          }
          result.tags.push({
            key: `PNG_${keyword}`,
            label: `PNG ${keyword}`,
            value: textVal.slice(0, 180) || `${length} bytes`,
            category: keyword.toLowerCase().includes('software') ? 'Software' : 'Other',
            source: `PNG ${type}`,
            sensitive: true,
          });
        }
      } else if (type === 'tIME' && length === 7) {
        result.segmentsFound.push('PNG tIME');
        const yr = view.getUint16(dataStart, false);
        const mo = String(bytes[dataStart + 2]).padStart(2, '0');
        const dy = String(bytes[dataStart + 3]).padStart(2, '0');
        const hr = String(bytes[dataStart + 4]).padStart(2, '0');
        const mn = String(bytes[dataStart + 5]).padStart(2, '0');
        const sc = String(bytes[dataStart + 6]).padStart(2, '0');
        const dt = `${yr}:${mo}:${dy} ${hr}:${mn}:${sc}`;
        if (!result.modifyDate) result.modifyDate = dt;
        result.tags.push({
          key: 'PNG_tIME',
          label: 'PNG Modification Time',
          value: dt,
          category: 'Timestamp',
          source: 'PNG tIME',
          sensitive: true,
        });
      }

      offset = dataEnd + 4;
      if (type === 'IEND') break;
    }
  } else if (format === 'WEBP') {
    let offset = 12;
    while (offset + 8 <= bytes.length) {
      const chunkId = String.fromCharCode(
        bytes[offset],
        bytes[offset + 1],
        bytes[offset + 2],
        bytes[offset + 3]
      );
      const chunkSize = view.getUint32(offset + 4, true);
      const dataStart = offset + 8;
      const dataEnd = Math.min(bytes.length, dataStart + chunkSize);

      if (chunkId === 'VP8X' && chunkSize >= 10) {
        const w = 1 + (bytes[dataStart + 4] | (bytes[dataStart + 5] << 8) | (bytes[dataStart + 6] << 16));
        const h = 1 + (bytes[dataStart + 7] | (bytes[dataStart + 8] << 8) | (bytes[dataStart + 9] << 16));
        result.width = w;
        result.height = h;
      } else if (chunkId === 'VP8 ' && chunkSize >= 10 && result.width === 0) {
        if (bytes[dataStart + 3] === 0x9d && bytes[dataStart + 4] === 0x01 && bytes[dataStart + 5] === 0x2a) {
          result.width = view.getUint16(dataStart + 6, true) & 0x3fff;
          result.height = view.getUint16(dataStart + 8, true) & 0x3fff;
        }
      } else if (chunkId === 'VP8L' && chunkSize >= 5 && result.width === 0) {
        const bits = view.getUint32(dataStart + 1, true);
        result.width = (bits & 0x3fff) + 1;
        result.height = ((bits >> 14) & 0x3fff) + 1;
      } else if (chunkId === 'EXIF') {
        result.hasExif = true;
        result.segmentsFound.push('WebP EXIF');
        const hasExifPrefix = readAscii(view, dataStart, 6) === 'Exif';
        const tiffStart = hasExifPrefix ? dataStart + 6 : dataStart;
        const tiffOut = parseTiffPayload(buffer, tiffStart, dataEnd, 'WebP EXIF');
        result.tags.push(...tiffOut.tags);
        if (tiffOut.orientation) {
          result.orientation = tiffOut.orientation;
          result.orientationLabel = getOrientationLabel(tiffOut.orientation);
        }
        if (tiffOut.make) result.make = tiffOut.make;
        if (tiffOut.model) result.model = tiffOut.model;
        if (tiffOut.lensModel) result.lensModel = tiffOut.lensModel;
        if (tiffOut.software) result.software = tiffOut.software;
        if (tiffOut.dateTimeOriginal) result.dateTimeOriginal = tiffOut.dateTimeOriginal;
        if (tiffOut.modifyDate) result.modifyDate = tiffOut.modifyDate;
        if (tiffOut.gps) result.gps = tiffOut.gps;
      } else if (chunkId === 'XMP ') {
        result.hasXmp = true;
        result.segmentsFound.push('WebP XMP');
        const xmlStr = readUtf8(bytes.subarray(dataStart, dataEnd));
        const xmpParsed = extractXmpFields(xmlStr, 'WebP XMP');
        result.tags.push(...xmpParsed.tags);
        if (!result.software && xmpParsed.software) result.software = xmpParsed.software;
        if (!result.make && xmpParsed.make) result.make = xmpParsed.make;
        if (!result.model && xmpParsed.model) result.model = xmpParsed.model;
      }

      const paddedSize = chunkSize + (chunkSize % 2);
      offset = dataStart + paddedSize;
    }
  }

  result.tagsCount = result.tags.length;
  if (result.gps) {
    result.riskLevel = 'gps';
  } else if (result.tagsCount > 0) {
    result.riskLevel = 'device';
  } else {
    result.riskLevel = 'clean';
  }

  return result;
}

function stripJpegMetadataBinary(buffer: ArrayBuffer): ArrayBuffer {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const chunks: Uint8Array[] = [bytes.subarray(0, 2)]; // SOI 0xFFD8

  let offset = 2;
  while (offset + 2 <= bytes.length) {
    if (bytes[offset] !== 0xff) {
      chunks.push(bytes.subarray(offset));
      break;
    }

    const markerStart = offset;
    while (offset < bytes.length && bytes[offset] === 0xff) offset++;
    if (offset >= bytes.length) break;

    const marker = bytes[offset];
    offset++;

    if (marker === 0xda) {
      // Start of Scan: copy everything from markerStart to EOF
      chunks.push(bytes.subarray(markerStart));
      break;
    }
    if (marker === 0xd9) {
      chunks.push(bytes.subarray(markerStart, offset));
      break;
    }
    if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      chunks.push(bytes.subarray(markerStart, offset));
      continue;
    }
    if (offset + 2 > bytes.length) break;

    const segLen = view.getUint16(offset, false);
    const segEnd = offset + segLen;
    if (segLen < 2 || segEnd > bytes.length) {
      chunks.push(bytes.subarray(markerStart));
      break;
    }

    // Strip APP1 (EXIF/XMP), APP12 (PictureInfo), APP13 (IPTC), COM (Comments)
    const shouldStrip = marker === 0xe1 || marker === 0xec || marker === 0xed || marker === 0xfe;
    if (!shouldStrip) {
      chunks.push(bytes.subarray(markerStart, segEnd));
    }

    offset = segEnd;
  }

  const totalLen = chunks.reduce((sum, c) => sum + c.length, 0);
  const out = new Uint8Array(totalLen);
  let writePos = 0;
  for (const c of chunks) {
    out.set(c, writePos);
    writePos += c.length;
  }
  return out.buffer;
}

function stripPngMetadataBinary(buffer: ArrayBuffer): ArrayBuffer {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const chunks: Uint8Array[] = [bytes.subarray(0, 8)];
  const STRIP_TYPES = new Set(['eXIf', 'tEXt', 'iTXt', 'zTXt', 'tIME']);

  let offset = 8;
  while (offset + 12 <= bytes.length) {
    const length = view.getUint32(offset, false);
    const type = String.fromCharCode(
      bytes[offset + 4],
      bytes[offset + 5],
      bytes[offset + 6],
      bytes[offset + 7]
    );
    const totalChunkLen = 12 + length;
    if (offset + totalChunkLen > bytes.length) break;

    if (!STRIP_TYPES.has(type)) {
      chunks.push(bytes.subarray(offset, offset + totalChunkLen));
    }
    offset += totalChunkLen;
    if (type === 'IEND') break;
  }

  const totalLen = chunks.reduce((sum, c) => sum + c.length, 0);
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.length;
  }
  return out.buffer;
}

function stripWebpMetadataBinary(buffer: ArrayBuffer): ArrayBuffer {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const chunks: Uint8Array[] = [];

  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const chunkId = String.fromCharCode(
      bytes[offset],
      bytes[offset + 1],
      bytes[offset + 2],
      bytes[offset + 3]
    );
    const chunkSize = view.getUint32(offset + 4, true);
    const paddedLen = 8 + chunkSize + (chunkSize % 2);
    if (offset + paddedLen > bytes.length) break;

    if (chunkId !== 'EXIF' && chunkId !== 'XMP ') {
      const copy = new Uint8Array(bytes.subarray(offset, offset + paddedLen));
      if (chunkId === 'VP8X' && chunkSize >= 10) {
        // Clear EXIF (0x08) and XMP (0x04) bits in VP8X flags byte
        copy[8] = copy[8] & ~0x0c;
      }
      chunks.push(copy);
    }

    offset += paddedLen;
  }

  const bodyLen = chunks.reduce((sum, c) => sum + c.length, 0);
  const out = new Uint8Array(12 + bodyLen);
  out.set(bytes.subarray(0, 12), 0);
  const outView = new DataView(out.buffer);
  outView.setUint32(4, 4 + bodyLen, true);
  let pos = 12;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.length;
  }
  return out.buffer;
}

async function decodeRawBitmap(blob: Blob): Promise<{ bitmap: ImageBitmap | HTMLImageElement; width: number; height: number; isBitmap: boolean }> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(blob, { imageOrientation: 'none' });
      return { bitmap, width: bitmap.width, height: bitmap.height, isBitmap: true };
    } catch {
      // Fallback below if browser rejects imageOrientation option
    }
  }

  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image decode failed'));
      el.src = url;
    });
    return { bitmap: img, width: img.naturalWidth, height: img.naturalHeight, isBitmap: false };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function cleanImageFile(
  originalBuffer: ArrayBuffer,
  metadata: ParsedMetadata,
  mode: CleaningMode,
  quality: QualityOption
): Promise<CleanResult> {
  const orientation = metadata.orientation || 1;
  const needsPixelRotation = mode === 'preserve-orientation' && orientation > 1;
  const canUseBinaryStrip = !needsPixelRotation && (quality === 100 || metadata.format === 'PNG');

  if (canUseBinaryStrip) {
    let strippedBuffer = originalBuffer;
    if (metadata.format === 'JPEG') {
      strippedBuffer = stripJpegMetadataBinary(originalBuffer);
    } else if (metadata.format === 'PNG') {
      strippedBuffer = stripPngMetadataBinary(originalBuffer);
    } else if (metadata.format === 'WEBP') {
      strippedBuffer = stripWebpMetadataBinary(originalBuffer);
    }
    const blob = new Blob([strippedBuffer], { type: metadata.mimeType });
    const recheck = inspectImageMetadata(strippedBuffer, '', metadata.mimeType);
    return {
      blob,
      buffer: strippedBuffer,
      cleanedSize: strippedBuffer.byteLength,
      remainingTagsCount: recheck.tagsCount,
      methodUsed: 'binary-lossless',
    };
  }

  const srcBlob = new Blob([originalBuffer], { type: metadata.mimeType });
  const decoded = await decodeRawBitmap(srcBlob);
  const rawW = decoded.width;
  const rawH = decoded.height;

  const swapDimensions = needsPixelRotation && orientation >= 5 && orientation <= 8;
  const canvasW = swapDimensions ? rawH : rawW;
  const canvasH = swapDimensions ? rawW : rawH;

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    if (decoded.isBitmap) (decoded.bitmap as ImageBitmap).close();
    throw new Error('Canvas 2D context unavailable');
  }

  if (needsPixelRotation) {
    switch (orientation) {
      case 2:
        ctx.transform(-1, 0, 0, 1, rawW, 0);
        break;
      case 3:
        ctx.transform(-1, 0, 0, -1, rawW, rawH);
        break;
      case 4:
        ctx.transform(1, 0, 0, -1, 0, rawH);
        break;
      case 5:
        ctx.transform(0, 1, 1, 0, 0, 0);
        break;
      case 6:
        ctx.transform(0, 1, -1, 0, rawH, 0);
        break;
      case 7:
        ctx.transform(0, -1, -1, 0, rawH, rawW);
        break;
      case 8:
        ctx.transform(0, -1, 1, 0, 0, rawW);
        break;
      default:
        break;
    }
  }

  ctx.drawImage(decoded.bitmap, 0, 0);
  if (decoded.isBitmap) {
    (decoded.bitmap as ImageBitmap).close();
  }

  const targetMime =
    metadata.format === 'PNG'
      ? 'image/png'
      : metadata.format === 'WEBP'
        ? 'image/webp'
        : 'image/jpeg';

  const qVal = quality / 100;
  const outBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('Failed to encode cleaned image'));
      },
      targetMime,
      targetMime === 'image/png' ? undefined : qVal
    );
  });

  const outBuffer = await outBlob.arrayBuffer();
  const recheck = inspectImageMetadata(outBuffer, '', targetMime);

  return {
    blob: outBlob,
    buffer: outBuffer,
    cleanedSize: outBuffer.byteLength,
    remainingTagsCount: recheck.tagsCount,
    methodUsed: needsPixelRotation ? 'canvas-oriented' : 'canvas-reencode',
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
