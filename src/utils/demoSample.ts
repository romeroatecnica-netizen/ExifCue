export async function generateDemoSampleFile(): Promise<File> {
  // Draw a crisp architectural sunset photo rotated sideways (so Orientation 6 displays it upright)
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1200;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  // Rotate drawing context -90° so raw stored pixels are sideways and Orientation=6 restores upright view
  ctx.save();
  ctx.translate(0, 1200);
  ctx.rotate(-Math.PI / 2);

  // Sky gradient (1200 x 900 upright)
  const sky = ctx.createLinearGradient(0, 0, 0, 620);
  sky.addColorStop(0, '#0F172A');
  sky.addColorStop(0.55, '#1E3A8A');
  sky.addColorStop(1, '#F59E0B');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1200, 900);

  // Sun glow
  ctx.fillStyle = 'rgba(254, 240, 138, 0.9)';
  ctx.beginPath();
  ctx.arc(880, 320, 68, 0, Math.PI * 2);
  ctx.fill();

  // Architectural skyline silhouettes
  ctx.fillStyle = '#0B1220';
  const buildings = [
    [0, 520, 180, 380],
    [160, 440, 140, 460],
    [290, 490, 190, 410],
    [460, 360, 130, 540],
    [580, 460, 210, 440],
    [770, 510, 170, 390],
    [930, 420, 270, 480],
  ];
  for (const [x, y, w, h] of buildings) {
    ctx.fillRect(x, y, w, h);
  }

  // Subtle architectural grid windows
  ctx.fillStyle = 'rgba(253, 224, 71, 0.45)';
  for (let row = 390; row < 760; row += 34) {
    for (let col = 480; col < 570; col += 24) {
      ctx.fillRect(col, row, 10, 16);
    }
  }

  // Water reflection band
  const water = ctx.createLinearGradient(0, 660, 0, 900);
  water.addColorStop(0, '#1E293B');
  water.addColorStop(1, '#020617');
  ctx.fillStyle = water;
  ctx.fillRect(0, 660, 1200, 240);

  ctx.restore();

  const jpegBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Blob failed'))), 'image/jpeg', 0.94);
  });
  const rawBytes = new Uint8Array(await jpegBlob.arrayBuffer());

  // Build valid Big-Endian TIFF APP1 EXIF segment + XMP segment + COM segment
  const encoder = new TextEncoder();
  const makeBytes = encoder.encode('Apple\0');
  const modelBytes = encoder.encode('iPhone 16 Pro\0');
  const softBytes = encoder.encode('iOS 18.2 · Lightroom Mobile\0');
  const dateBytes = encoder.encode('2026:11:14 16:42:19\0');
  const lensBytes = encoder.encode('iPhone 16 Pro triple camera 6.765mm f/1.78\0');
  const gpsDateBytes = encoder.encode('2026:11:14\0');

  const ifd0Count = 7;
  const exifCount = 5;
  const gpsCount = 7;

  const ifd0Offset = 8;
  const ifd0Size = 2 + ifd0Count * 12 + 4;
  const exifOffset = ifd0Offset + ifd0Size;
  const exifSize = 2 + exifCount * 12 + 4;
  const gpsOffset = exifOffset + exifSize;
  const gpsSize = 2 + gpsCount * 12 + 4;

  let cursor = gpsOffset + gpsSize;
  const alloc = (len: number) => {
    const start = cursor;
    cursor += len;
    return start;
  };

  const makeOff = alloc(makeBytes.length);
  const modelOff = alloc(modelBytes.length);
  const softOff = alloc(softBytes.length);
  const modDateOff = alloc(dateBytes.length);
  const origDateOff = alloc(dateBytes.length);
  const lensOff = alloc(lensBytes.length);
  const fNumOff = alloc(8);
  const expOff = alloc(8);
  const gpsLatOff = alloc(24);
  const gpsLonOff = alloc(24);
  const gpsAltOff = alloc(8);
  const gpsDateOff = alloc(gpsDateBytes.length);

  const tiffLen = cursor;
  const app1Payload = new Uint8Array(6 + tiffLen);
  app1Payload.set([0x45, 0x78, 0x69, 0x66, 0x00, 0x00], 0);
  const v = new DataView(app1Payload.buffer);
  const t = 6;

  v.setUint16(t + 0, 0x4d4d, false);
  v.setUint16(t + 2, 42, false);
  v.setUint32(t + 4, ifd0Offset, false);

  const putEntry = (ifdOff: number, idx: number, tag: number, type: number, count: number, val: number, isShort = false) => {
    const o = t + ifdOff + 2 + idx * 12;
    v.setUint16(o, tag, false);
    v.setUint16(o + 2, type, false);
    v.setUint32(o + 4, count, false);
    if (isShort) {
      v.setUint16(o + 8, val, false);
      v.setUint16(o + 10, 0, false);
    } else {
      v.setUint32(o + 8, val, false);
    }
  };

  const putAsciiInline4 = (ifdOff: number, idx: number, tag: number, str: string) => {
    const o = t + ifdOff + 2 + idx * 12;
    v.setUint16(o, tag, false);
    v.setUint16(o + 2, 2, false);
    v.setUint32(o + 4, str.length + 1, false);
    for (let i = 0; i < str.length && i < 4; i++) {
      app1Payload[o + 8 + i] = str.charCodeAt(i);
    }
  };

  // IFD0
  v.setUint16(t + ifd0Offset, ifd0Count, false);
  putEntry(ifd0Offset, 0, 0x010f, 2, makeBytes.length, makeOff);
  putEntry(ifd0Offset, 1, 0x0110, 2, modelBytes.length, modelOff);
  putEntry(ifd0Offset, 2, 0x0112, 3, 1, 6, true); // Orientation = 6 (90° CW)
  putEntry(ifd0Offset, 3, 0x0131, 2, softBytes.length, softOff);
  putEntry(ifd0Offset, 4, 0x0132, 2, dateBytes.length, modDateOff);
  putEntry(ifd0Offset, 5, 0x8769, 4, 1, exifOffset);
  putEntry(ifd0Offset, 6, 0x8825, 4, 1, gpsOffset);

  // ExifIFD
  v.setUint16(t + exifOffset, exifCount, false);
  putEntry(exifOffset, 0, 0x829a, 5, 1, expOff);
  putEntry(exifOffset, 1, 0x829d, 5, 1, fNumOff);
  putEntry(exifOffset, 2, 0x8827, 3, 1, 160, true); // ISO 160
  putEntry(exifOffset, 3, 0x9003, 2, dateBytes.length, origDateOff);
  putEntry(exifOffset, 4, 0xa434, 2, lensBytes.length, lensOff);

  // GPS IFD (Madrid Plaza Mayor approx 40.4155° N, 3.7074° W, 655m)
  v.setUint16(t + gpsOffset, gpsCount, false);
  putAsciiInline4(gpsOffset, 0, 0x0001, 'N');
  putEntry(gpsOffset, 1, 0x0002, 5, 3, gpsLatOff);
  putAsciiInline4(gpsOffset, 2, 0x0003, 'W');
  putEntry(gpsOffset, 3, 0x0004, 5, 3, gpsLonOff);
  putEntry(gpsOffset, 4, 0x0005, 1, 1, 0); // Above sea level
  putEntry(gpsOffset, 5, 0x0006, 5, 1, gpsAltOff);
  putEntry(gpsOffset, 6, 0x001d, 2, gpsDateBytes.length, gpsDateOff);

  // Write string data
  app1Payload.set(makeBytes, t + makeOff);
  app1Payload.set(modelBytes, t + modelOff);
  app1Payload.set(softBytes, t + softOff);
  app1Payload.set(dateBytes, t + modDateOff);
  app1Payload.set(dateBytes, t + origDateOff);
  app1Payload.set(lensBytes, t + lensOff);
  app1Payload.set(gpsDateBytes, t + gpsDateOff);

  // Write rationals
  v.setUint32(t + expOff, 1, false);
  v.setUint32(t + expOff + 4, 250, false); // 1/250s
  v.setUint32(t + fNumOff, 18, false);
  v.setUint32(t + fNumOff + 4, 10, false); // f/1.8

  // Latitude 40° 24' 55.80"
  v.setUint32(t + gpsLatOff, 40, false);
  v.setUint32(t + gpsLatOff + 4, 1, false);
  v.setUint32(t + gpsLatOff + 8, 24, false);
  v.setUint32(t + gpsLatOff + 12, 1, false);
  v.setUint32(t + gpsLatOff + 16, 5580, false);
  v.setUint32(t + gpsLatOff + 20, 100, false);

  // Longitude 3° 42' 26.64"
  v.setUint32(t + gpsLonOff, 3, false);
  v.setUint32(t + gpsLonOff + 4, 1, false);
  v.setUint32(t + gpsLonOff + 8, 42, false);
  v.setUint32(t + gpsLonOff + 12, 1, false);
  v.setUint32(t + gpsLonOff + 16, 2664, false);
  v.setUint32(t + gpsLonOff + 20, 100, false);

  // Altitude 655.0 m
  v.setUint32(t + gpsAltOff, 6550, false);
  v.setUint32(t + gpsAltOff + 4, 10, false);

  // Build APP1 segment
  const app1Segment = new Uint8Array(4 + app1Payload.length);
  app1Segment[0] = 0xff;
  app1Segment[1] = 0xe1;
  new DataView(app1Segment.buffer).setUint16(2, 2 + app1Payload.length, false);
  app1Segment.set(app1Payload, 4);

  // Build JPEG COM comment segment
  const commentBytes = encoder.encode('Simulated camera sample for ExifCue privacy inspection');
  const comSegment = new Uint8Array(4 + commentBytes.length);
  comSegment[0] = 0xff;
  comSegment[1] = 0xfe;
  new DataView(comSegment.buffer).setUint16(2, 2 + commentBytes.length, false);
  comSegment.set(commentBytes, 4);

  // Splice into JPEG immediately after SOI (0xFFD8)
  const finalBytes = new Uint8Array(2 + app1Segment.length + comSegment.length + (rawBytes.length - 2));
  finalBytes.set(rawBytes.subarray(0, 2), 0);
  finalBytes.set(app1Segment, 2);
  finalBytes.set(comSegment, 2 + app1Segment.length);
  finalBytes.set(rawBytes.subarray(2), 2 + app1Segment.length + comSegment.length);

  return new File([finalBytes], 'demo_iphone16_gps_sample.jpg', { type: 'image/jpeg' });
}
