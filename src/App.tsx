import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FileSpreadsheet,
  FileJson,
  Globe,
  ImagePlus,
  Printer,
  Share2,
  Shield,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CANONICAL_ORIGIN,
  getCanonicalUrlForLang,
  LANG_LABELS,
  SUPPORTED_LANGS,
  type SupportedLang,
} from './config/seo';
import { TRANSLATIONS } from './i18n/translations';
import { syncSeoAndDocumentHead } from './utils/seoManager';
import {
  cleanImageFile,
  formatBytes,
  inspectImageMetadata,
  type CleaningMode,
  type QualityOption,
} from './utils/exifEngine';
import { createZipBlob } from './utils/miniZip';
import { generateDemoSampleFile } from './utils/demoSample';
import { ExifCueSvg } from './components/ExifCueSvg';
import { MetadataInspector, type BatchPhotoItem } from './components/MetadataInspector';
import { EditorialGuide } from './components/EditorialGuide';

const STORAGE_LANG_KEY = 'exifcue_lang';
const STORAGE_MODE_KEY = 'exifcue_mode';
const STORAGE_QUALITY_KEY = 'exifcue_quality';

function resolveInitialLang(): SupportedLang {
  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get('lang');
  if (queryLang && (SUPPORTED_LANGS as readonly string[]).includes(queryLang)) {
    return queryLang as SupportedLang;
  }
  const saved = localStorage.getItem(STORAGE_LANG_KEY);
  if (saved && (SUPPORTED_LANGS as readonly string[]).includes(saved)) {
    return saved as SupportedLang;
  }
  const nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
  if ((SUPPORTED_LANGS as readonly string[]).includes(nav)) {
    return nav as SupportedLang;
  }
  return 'en';
}

function resolveInitialMode(): CleaningMode {
  const saved = localStorage.getItem(STORAGE_MODE_KEY);
  return saved === 'strip-all' || saved === 'preserve-orientation' ? saved : 'preserve-orientation';
}

function resolveInitialQuality(): QualityOption {
  const saved = Number(localStorage.getItem(STORAGE_QUALITY_KEY));
  return saved === 85 || saved === 92 || saved === 98 || saved === 100 ? saved : 92;
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function buildCleanedFilename(originalName: string): string {
  const dotIdx = originalName.lastIndexOf('.');
  if (dotIdx > 0) {
    return `${originalName.slice(0, dotIdx)}_clean${originalName.slice(dotIdx)}`;
  }
  return `${originalName}_clean`;
}

export default function App() {
  const [lang, setLang] = useState<SupportedLang>(resolveInitialLang);
  const [mode, setMode] = useState<CleaningMode>(resolveInitialMode);
  const [quality, setQuality] = useState<QualityOption>(resolveInitialQuality);
  const [items, setItems] = useState<BatchPhotoItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);
  const [isBatchCleaning, setIsBatchCleaning] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewUrlsRef = useRef<Set<string>>(new Set());

  const t = TRANSLATIONS[lang];
  const isRtl = LANG_LABELS[lang].dir === 'rtl';

  useEffect(() => {
    syncSeoAndDocumentHead(lang, t);
    localStorage.setItem(STORAGE_LANG_KEY, lang);
  }, [lang, t]);

  useEffect(() => {
    localStorage.setItem(STORAGE_MODE_KEY, mode);
  }, [mode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_QUALITY_KEY, String(quality));
  }, [quality]);

  useEffect(() => {
    const urls = previewUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);

  const handleLanguageChange = (nextLang: SupportedLang) => {
    setLang(nextLang);
    const url = new URL(window.location.href);
    if (nextLang === 'en') {
      url.searchParams.delete('lang');
    } else {
      url.searchParams.set('lang', nextLang);
    }
    window.history.replaceState({}, '', url.toString());
  };

  const ingestFiles = useCallback(async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => {
      const lower = f.name.toLowerCase();
      return (
        f.type === 'image/jpeg' ||
        f.type === 'image/png' ||
        f.type === 'image/webp' ||
        lower.endsWith('.jpg') ||
        lower.endsWith('.jpeg') ||
        lower.endsWith('.png') ||
        lower.endsWith('.webp')
      );
    });

    if (files.length === 0) return;

    const newItems: BatchPhotoItem[] = [];
    for (const file of files) {
      const buffer = await file.arrayBuffer();
      const metadata = inspectImageMetadata(buffer, file.name, file.type);
      const previewUrl = URL.createObjectURL(file);
      previewUrlsRef.current.add(previewUrl);
      newItems.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        file,
        name: file.name,
        originalSize: file.size,
        previewUrl,
        originalBuffer: buffer,
        metadata,
      });
    }

    setItems((prev) => [...prev, ...newItems]);
    setSelectedId((prev) => prev || newItems[0]?.id || null);
  }, []);

  const handleLoadDemo = async () => {
    setIsLoadingDemo(true);
    try {
      const sampleFile = await generateDemoSampleFile();
      await ingestFiles([sampleFile]);
    } finally {
      setIsLoadingDemo(false);
    }
  };

  const handleCleanSingle = async (id: string) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;

    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, isCleaning: true, error: undefined } : i)));

    try {
      const result = await cleanImageFile(target.originalBuffer, target.metadata, mode, quality);
      const cleanedPreviewUrl = URL.createObjectURL(result.blob);
      previewUrlsRef.current.add(cleanedPreviewUrl);
      URL.revokeObjectURL(target.previewUrl);
      previewUrlsRef.current.delete(target.previewUrl);

      setItems((prev) =>
        prev.map((i) =>
          i.id === id
            ? {
                ...i,
                isCleaning: false,
                previewUrl: cleanedPreviewUrl,
                cleanedBlob: result.blob,
                cleanedBuffer: result.buffer,
                cleanedSize: result.cleanedSize,
                remainingTagsCount: result.remainingTagsCount,
              }
            : i
        )
      );
    } catch (err) {
      setItems((prev) =>
        prev.map((i) =>
          i.id === id
            ? {
                ...i,
                isCleaning: false,
                error: err instanceof Error ? err.message : 'Cleaning failed',
              }
            : i
        )
      );
    }
  };

  const handleCleanAll = async () => {
    if (items.length === 0) return;
    setIsBatchCleaning(true);
    try {
      for (const item of items) {
        await handleCleanSingle(item.id);
      }
    } finally {
      setIsBatchCleaning(false);
    }
  };

  const handleDownloadSingle = (item: BatchPhotoItem) => {
    if (!item.cleanedBlob) return;
    triggerDownload(item.cleanedBlob, buildCleanedFilename(item.name));
  };

  const handleDownloadZip = async () => {
    const readyItems = items.filter((i) => i.cleanedBuffer !== undefined);
    if (readyItems.length === 0) return;

    const zipInputs = readyItems.map((item) => ({
      name: buildCleanedFilename(item.name),
      data: new Uint8Array(item.cleanedBuffer!),
    }));

    const zipBlob = createZipBlob(zipInputs);
    triggerDownload(zipBlob, `exifcue_cleaned_${readyItems.length}_photos.zip`);
  };

  const handleRemoveItem = (id: string) => {
    const target = items.find((i) => i.id === id);
    if (target) {
      URL.revokeObjectURL(target.previewUrl);
      previewUrlsRef.current.delete(target.previewUrl);
    }
    setItems((prev) => {
      const remaining = prev.filter((i) => i.id !== id);
      if (selectedId === id) {
        setSelectedId(remaining[0]?.id || null);
      }
      return remaining;
    });
  };

  const handleClearQueue = () => {
    items.forEach((i) => {
      URL.revokeObjectURL(i.previewUrl);
      previewUrlsRef.current.delete(i.previewUrl);
    });
    setItems([]);
    setSelectedId(null);
  };

  const handleExportJson = () => {
    const report = {
      tool: 'ExifCue',
      canonical: CANONICAL_ORIGIN,
      exportedAt: new Date().toISOString(),
      cleaningMode: mode,
      quality,
      files: items.map((i) => ({
        fileName: i.name,
        format: i.metadata.format,
        dimensions: `${i.metadata.width}x${i.metadata.height}`,
        originalSizeBytes: i.originalSize,
        cleanedSizeBytes: i.cleanedSize ?? null,
        tagsDetected: i.metadata.tagsCount,
        tagsRemaining: i.remainingTagsCount ?? i.metadata.tagsCount,
        gpsDetected: Boolean(i.metadata.gps),
        gpsCoordinates: i.metadata.gps
          ? {
              latitude: i.metadata.gps.latitude,
              longitude: i.metadata.gps.longitude,
              altitudeMeters: i.metadata.gps.altitudeMeters ?? null,
            }
          : null,
        cameraMake: i.metadata.make ?? null,
        cameraModel: i.metadata.model ?? null,
        software: i.metadata.software ?? null,
        dateTimeOriginal: i.metadata.dateTimeOriginal ?? null,
        orientation: i.metadata.orientation,
        tags: i.metadata.tags,
      })),
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    triggerDownload(blob, 'exifcue_metadata_audit.json');
  };

  const handleExportCsv = () => {
    const header = [
      'FileName',
      'Format',
      'Width',
      'Height',
      'OriginalSizeBytes',
      'CleanedSizeBytes',
      'TagsDetected',
      'TagsRemaining',
      'GPSLat',
      'GPSLng',
      'CameraMake',
      'CameraModel',
      'DateTimeOriginal',
      'Orientation',
    ];
    const escapeCsv = (val: string | number | undefined | null) => {
      const str = val === undefined || val === null ? '' : String(val);
      return `"${str.replace(/"/g, '""')}"`;
    };
    const rows = items.map((i) =>
      [
        i.name,
        i.metadata.format,
        i.metadata.width,
        i.metadata.height,
        i.originalSize,
        i.cleanedSize ?? '',
        i.metadata.tagsCount,
        i.remainingTagsCount ?? i.metadata.tagsCount,
        i.metadata.gps?.latitude.toFixed(6) ?? '',
        i.metadata.gps?.longitude.toFixed(6) ?? '',
        i.metadata.make ?? '',
        i.metadata.model ?? '',
        i.metadata.dateTimeOriginal ?? '',
        i.metadata.orientation,
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    triggerDownload(blob, 'exifcue_metadata_audit.csv');
  };

  const handleCopyShareLink = async () => {
    const canonical = getCanonicalUrlForLang(lang);
    try {
      await navigator.clipboard.writeText(canonical);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
  };

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedId) || items[0] || null,
    [items, selectedId]
  );

  const cleanedCount = useMemo(
    () => items.filter((i) => i.cleanedBlob !== undefined && i.remainingTagsCount === 0).length,
    [items]
  );

  const totalTagsDetected = useMemo(
    () => items.reduce((acc, i) => acc + i.metadata.tagsCount, 0),
    [items]
  );

  const totalBytesSaved = useMemo(
    () =>
      items.reduce((acc, i) => {
        if (i.cleanedSize !== undefined) {
          return acc + Math.max(0, i.originalSize - i.cleanedSize);
        }
        return acc;
      }, 0),
    [items]
  );

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `${t.seoTitle} — ${getCanonicalUrlForLang(lang)}`
  )}`;

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-30 no-print">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-extrabold tracking-tight text-[#0F172A] font-display whitespace-nowrap shrink-0"
          >
            ExifCue
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#475569]">
            <a
              href="#inspector"
              className="hover:text-[#0F172A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              {t.navInspector}
            </a>
            <a
              href="#batch-queue"
              className="hover:text-[#0F172A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              {t.navBatch}
            </a>
            <a
              href="#guide"
              className="hover:text-[#0F172A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              {t.navGuide}
            </a>
            <a
              href="#faq"
              className="hover:text-[#0F172A] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              {t.navFaq}
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <label htmlFor="lang-select" className="sr-only">
              Language
            </label>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-[#F8FAFC]">
              <Globe className="w-3.5 h-3.5 text-[#475569]" />
              <select
                id="lang-select"
                value={lang}
                onChange={(e) => handleLanguageChange(e.target.value as SupportedLang)}
                className="text-xs font-medium text-[#0F172A] bg-transparent focus:outline-none cursor-pointer"
              >
                {SUPPORTED_LANGS.map((code) => (
                  <option key={code} value={code}>
                    {LANG_LABELS[code].native}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.printAuditBtn}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Print-Only Audit Header */}
      <div className="hidden print-only max-w-[1200px] mx-auto px-6 py-4 border-b border-[#CBD5E1] mb-6">
        <h1 className="text-xl font-bold text-[#0F172A]">{t.printReportTitle}</h1>
        <p className="text-xs text-[#475569] mt-1 font-mono-tabular">
          {t.printReportSub} · {new Date().toISOString().slice(0, 19).replace('T', ' ')} UTC
        </p>
      </div>

      <main id="top" className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* Hero & Zero-Upload Verification */}
        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 no-print">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#059669]">
                <Shield className="w-4 h-4 shrink-0" />
                <span>{t.zeroUploadBadge}</span>
                <span aria-hidden="true" className="text-[#94A3B8]">
                  ·
                </span>
                <span className="font-mono-tabular text-[#475569]">{t.zeroUploadSub}</span>
              </div>

              <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight text-balance leading-tight">
                {t.h1}
              </h1>
              <p className="mt-2.5 text-[15px] text-[#475569] leading-relaxed">{t.subtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#0F172A] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Share2 className="w-3.5 h-3.5 text-[#059669]" />
                <span>{t.shareWhatsappBtn}</span>
              </a>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#0F172A] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedLink ? (
                  <Check className="w-3.5 h-3.5 text-[#059669]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#475569]" />
                )}
                <span>{copiedLink ? t.linkCopied : t.copyLinkBtn}</span>
              </button>
            </div>
          </div>

          {/* Static SVG Architecture Schematic */}
          <div className="mt-6 pt-6 border-t border-[#F1F5F9]">
            <ExifCueSvg t={t} isRtl={isRtl} />
          </div>
        </section>

        {/* Dropzone & Cleaning Configuration */}
        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-6 no-print">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files?.length) {
                void ingestFiles(e.dataTransfer.files);
              }
            }}
            className={`border-2 border-dashed rounded-xl px-6 py-10 text-center transition-colors ${
              isDragging
                ? 'border-[#1E40AF] bg-[#EFF6FF]'
                : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#94A3B8]'
            }`}
          >
            <Upload className="w-8 h-8 text-[#1E40AF] mx-auto" />
            <p className="mt-3 text-base font-bold text-[#0F172A]">{t.dropzoneTitle}</p>
            <p className="mt-1 text-xs text-[#475569] max-w-xl mx-auto">{t.dropzoneSub}</p>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              onChange={(e) => {
                if (e.target.files?.length) {
                  void ingestFiles(e.target.files);
                  e.target.value = '';
                }
              }}
              className="hidden"
            />

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ImagePlus className="w-4 h-4" />
                <span>{t.selectFilesBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleLoadDemo}
                disabled={isLoadingDemo}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0F172A] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4 text-[#D97706]" />
                <span>{t.loadDemoBtn}</span>
              </button>
            </div>
          </div>

          {/* Cleaning Mode & Quality Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
            <div className="lg:col-span-8">
              <p className="text-xs font-semibold text-[#475569] mb-2">{t.cleaningModeLabel}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMode('preserve-orientation')}
                  className={`text-start p-3.5 rounded-lg border transition-colors cursor-pointer ${
                    mode === 'preserve-orientation'
                      ? 'border-[#1E40AF] bg-[#EFF6FF]/60'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#0F172A]">{t.modePreserveOrient}</span>
                    {mode === 'preserve-orientation' && (
                      <CheckCircle2 className="w-4 h-4 text-[#1E40AF] shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                    {t.modePreserveOrientDesc}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setMode('strip-all')}
                  className={`text-start p-3.5 rounded-lg border transition-colors cursor-pointer ${
                    mode === 'strip-all'
                      ? 'border-[#1E40AF] bg-[#EFF6FF]/60'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#0F172A]">{t.modeStripAll}</span>
                    {mode === 'strip-all' && (
                      <CheckCircle2 className="w-4 h-4 text-[#1E40AF] shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-[#475569] mt-1 leading-relaxed">{t.modeStripAllDesc}</p>
                </button>
              </div>
            </div>

            <div className="lg:col-span-4">
              <p className="text-xs font-semibold text-[#475569] mb-2">{t.qualityLabel}</p>
              <div className="grid grid-cols-4 gap-1 p-1 bg-[#F1F5F9] rounded-lg">
                {([85, 92, 98, 100] as const).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuality(q)}
                    className={`py-2 text-xs font-semibold font-mono-tabular rounded-md transition-colors cursor-pointer ${
                      quality === q
                        ? 'bg-white text-[#1E40AF] shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {q}%
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-[#64748B] mt-2 leading-relaxed">
                {t.qualityLosslessHint}
              </p>
            </div>
          </div>
        </section>

        {/* Batch Queue Table */}
        <section
          id="batch-queue"
          className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 print-card"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
            <div>
              <h2 className="text-lg font-bold text-[#0F172A] tabular-nums">
                {t.batchTitle} ({items.length})
              </h2>
              <p className="text-xs text-[#475569] mt-1 font-mono-tabular">
                {totalTagsDetected} {t.tagsDetectedSuffix} · {cleanedCount}/{items.length}{' '}
                {t.statusClean} · −{formatBytes(totalBytesSaved)}
              </p>
            </div>

            {items.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 no-print">
                <button
                  type="button"
                  onClick={handleCleanAll}
                  disabled={isBatchCleaning}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t.cleanAllBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadZip}
                  disabled={cleanedCount === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>{t.downloadZipBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F172A] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileJson className="w-3.5 h-3.5 text-[#475569]" />
                  <span>{t.exportJsonBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F172A] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[#475569]" />
                  <span>{t.exportCsvBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={handleClearQueue}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#DC2626] bg-white hover:bg-[#FEF2F2] border border-[#FECACA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.clearAllBtn}</span>
                </button>
              </div>
            )}
          </div>

          {items.length === 0 ? (
            <div className="py-10 text-center max-w-md mx-auto">
              <p className="text-sm font-semibold text-[#0F172A]">{t.batchEmptyTitle}</p>
              <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{t.batchEmptySub}</p>
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-start border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                    <th className="py-2.5 pe-4 font-semibold text-start">{t.colFile}</th>
                    <th className="py-2.5 px-4 font-semibold text-start">{t.colStatus}</th>
                    <th className="py-2.5 px-4 font-semibold text-end">{t.colTags}</th>
                    <th className="py-2.5 px-4 font-semibold text-end">{t.colSize}</th>
                    <th className="py-2.5 ps-4 font-semibold text-end no-print">{t.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {items.map((item) => {
                    const isCleaned =
                      item.cleanedBlob !== undefined && item.remainingTagsCount === 0;
                    const isSelected = selectedItem?.id === item.id;

                    return (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedId(item.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#EFF6FF]/60' : 'hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <td className="py-3 pe-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.previewUrl}
                              alt={item.name}
                              className="w-10 h-10 rounded-md object-cover border border-[#E2E8F0] shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-[#0F172A] truncate max-w-[200px] sm:max-w-[260px]">
                                {item.name}
                              </p>
                              <p className="text-[11px] text-[#64748B] font-mono-tabular">
                                {item.metadata.format} ·{' '}
                                {item.metadata.width > 0
                                  ? `${item.metadata.width}×${item.metadata.height}`
                                  : '—'}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap">
                          {isCleaned ? (
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#059669]">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{t.statusClean}</span>
                            </span>
                          ) : item.metadata.riskLevel === 'gps' ? (
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#D97706]">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              <span>{t.statusGps}</span>
                            </span>
                          ) : item.metadata.riskLevel === 'device' ? (
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#D97706]">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              <span>{t.statusDevice}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#059669]">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{t.statusClean}</span>
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-end font-mono-tabular whitespace-nowrap">
                          {isCleaned ? (
                            <span className="text-[#059669] font-semibold">
                              0 / {item.metadata.tagsCount}
                            </span>
                          ) : (
                            <span className="text-[#0F172A] font-semibold">
                              {item.metadata.tagsCount}
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-end font-mono-tabular whitespace-nowrap">
                          <span className="text-[#475569]">{formatBytes(item.originalSize)}</span>
                          <span className="mx-1.5 text-[#94A3B8]">→</span>
                          <span
                            className={
                              item.cleanedSize !== undefined
                                ? 'text-[#059669] font-semibold'
                                : 'text-[#94A3B8]'
                            }
                          >
                            {item.cleanedSize !== undefined ? formatBytes(item.cleanedSize) : '—'}
                          </span>
                        </td>

                        <td
                          className="py-3 ps-4 text-end whitespace-nowrap no-print"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedId(item.id)}
                              title={t.inspectBtn}
                              className="p-1.5 text-[#475569] hover:text-[#1E40AF] hover:bg-[#EFF6FF] rounded-md transition-colors cursor-pointer"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {!isCleaned ? (
                              <button
                                type="button"
                                onClick={() => void handleCleanSingle(item.id)}
                                disabled={item.isCleaning}
                                className="px-2.5 py-1 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] rounded-md transition-colors cursor-pointer"
                              >
                                {t.cleanBtn}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleDownloadSingle(item)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-md transition-colors cursor-pointer"
                              >
                                <Download className="w-3 h-3" />
                                <span>{t.downloadBtn}</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleRemoveItem(item.id)}
                              title={t.removeBtn}
                              className="p-1.5 text-[#94A3B8] hover:text-[#DC2626] hover:bg-[#FEF2F2] rounded-md transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Detailed Binary Metadata Inspector */}
        <MetadataInspector
          item={selectedItem}
          t={t}
          onCleanItem={(id) => void handleCleanSingle(id)}
          onDownloadItem={handleDownloadSingle}
        />

        {/* Editorial Guide, Affiliate Hardware & FAQ */}
        <EditorialGuide t={t} />
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white mt-12 no-print">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
          <p>{t.footerCopy}</p>
          <div className="flex items-center gap-4">
            <a href={CANONICAL_ORIGIN} className="hover:text-[#0F172A]">
              exifcue.bastelar.com
            </a>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => window.print()}
              className="hover:text-[#0F172A] cursor-pointer"
            >
              {t.printAuditBtn}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
