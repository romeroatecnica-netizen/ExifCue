import { useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Download,
  ExternalLink,
  MapPin,
  Sparkles,
} from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import { formatBytes, type ParsedMetadata } from '../utils/exifEngine';

export interface BatchPhotoItem {
  id: string;
  file: File;
  name: string;
  originalSize: number;
  previewUrl: string;
  originalBuffer: ArrayBuffer;
  metadata: ParsedMetadata;
  cleanedBlob?: Blob;
  cleanedBuffer?: ArrayBuffer;
  cleanedSize?: number;
  remainingTagsCount?: number;
  isCleaning?: boolean;
  error?: string;
}

interface MetadataInspectorProps {
  item: BatchPhotoItem | null;
  t: TranslationBundle;
  onCleanItem: (id: string) => void;
  onDownloadItem: (item: BatchPhotoItem) => void;
}

export function MetadataInspector({
  item,
  t,
  onCleanItem,
  onDownloadItem,
}: MetadataInspectorProps) {
  const [tagFilter, setTagFilter] = useState<'all' | 'sensitive'>('all');

  if (!item) {
    return (
      <section
        id="inspector"
        className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8"
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
          <h2 className="text-lg font-bold text-[#0F172A]">{t.inspectorTitle}</h2>
        </div>
        <div className="py-12 text-center max-w-md mx-auto">
          <Camera className="w-8 h-8 text-[#94A3B8] mx-auto mb-3" />
          <p className="text-sm text-[#475569] leading-relaxed">{t.inspectorEmpty}</p>
        </div>
      </section>
    );
  }

  const { metadata } = item;
  const isCleaned = item.cleanedBlob !== undefined && item.remainingTagsCount === 0;
  const bytesRemoved =
    item.cleanedSize !== undefined ? Math.max(0, item.originalSize - item.cleanedSize) : null;

  const visibleTags =
    tagFilter === 'sensitive' ? metadata.tags.filter((tg) => tg.sensitive) : metadata.tags;

  const mapsUrl = metadata.gps
    ? `https://www.google.com/maps/search/?api=1&query=${metadata.gps.latitude.toFixed(6)},${metadata.gps.longitude.toFixed(6)}`
    : null;

  return (
    <section
      id="inspector"
      className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 print-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
        <div>
          <h2 className="text-lg font-bold text-[#0F172A]">{t.inspectorTitle}</h2>
          <p className="text-xs text-[#475569] mt-1 font-mono-tabular">
            {item.name} · {metadata.format} ·{' '}
            {metadata.width > 0 ? `${metadata.width}×${metadata.height} px` : '—'}
          </p>
        </div>

        <div className="flex items-center gap-2 no-print">
          {!isCleaned ? (
            <button
              type="button"
              onClick={() => onCleanItem(item.id)}
              disabled={item.isCleaning}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1E40AF] hover:bg-[#1E3A8A] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.cleanBtn}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onDownloadItem(item)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#059669] hover:bg-[#047857] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.downloadBtn}</span>
            </button>
          )}
        </div>
      </div>

      {/* Verification Status Banner */}
      {isCleaned ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46]">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
            <span className="text-sm font-semibold tabular-nums">
              {t.statusClean} · {t.tagsRemainingZero}
            </span>
          </div>
          {bytesRemoved !== null && item.cleanedSize !== undefined && (
            <span className="text-xs font-mono-tabular text-[#047857]">
              {formatBytes(item.originalSize)} → {formatBytes(item.cleanedSize)} (−
              {formatBytes(bytesRemoved)})
            </span>
          )}
        </div>
      ) : metadata.gps ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E]">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#92400E]">{t.gpsAlertTitle}</p>
              <p className="text-xs font-mono-tabular text-[#B45309] mt-0.5">
                {metadata.gps.latitude.toFixed(6)}, {metadata.gps.longitude.toFixed(6)} ·{' '}
                {metadata.gps.latitudeDms} / {metadata.gps.longitudeDms}
                {metadata.gps.altitudeMeters !== undefined
                  ? ` · ${metadata.gps.altitudeMeters.toFixed(1)} m`
                  : ''}
              </p>
            </div>
          </div>
          {mapsUrl && (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#92400E] bg-white border border-[#FCD34D] hover:bg-[#FEF3C7] rounded-md transition-colors whitespace-nowrap shrink-0 no-print"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{t.gpsMapsLink}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      ) : null}

      {/* Preview + Summary Grid */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4">
          <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]">
            <img
              src={item.previewUrl}
              alt={item.name}
              className="w-full h-56 object-contain bg-[#0F172A]/5"
            />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 text-xs border-t border-[#E2E8F0] pt-3">
            <div>
              <span className="text-[#64748B] block">{t.summaryOriginalSize}</span>
              <span className="font-mono-tabular font-semibold text-[#0F172A]">
                {formatBytes(item.originalSize)}
              </span>
            </div>
            <div>
              <span className="text-[#64748B] block">{t.summaryCleanedSize}</span>
              <span className="font-mono-tabular font-semibold text-[#059669]">
                {item.cleanedSize !== undefined ? formatBytes(item.cleanedSize) : '—'}
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
            <div className="pb-3 border-b border-[#F1F5F9]">
              <dt className="text-xs text-[#64748B]">{t.summaryCamera}</dt>
              <dd className="font-medium text-[#0F172A] mt-0.5">
                {[metadata.make, metadata.model].filter(Boolean).join(' ') || '—'}
                {metadata.lensModel ? (
                  <span className="block text-xs text-[#475569] mt-0.5">{metadata.lensModel}</span>
                ) : null}
              </dd>
            </div>
            <div className="pb-3 border-b border-[#F1F5F9]">
              <dt className="text-xs text-[#64748B]">{t.summaryDate}</dt>
              <dd className="font-mono-tabular font-medium text-[#0F172A] mt-0.5">
                {metadata.dateTimeOriginal || metadata.modifyDate || '—'}
              </dd>
            </div>
            <div className="pb-3 border-b border-[#F1F5F9]">
              <dt className="text-xs text-[#64748B]">{t.summarySoftware}</dt>
              <dd className="font-medium text-[#0F172A] mt-0.5">{metadata.software || '—'}</dd>
            </div>
            <div className="pb-3 border-b border-[#F1F5F9]">
              <dt className="text-xs text-[#64748B]">{t.summaryOrientation}</dt>
              <dd className="font-mono-tabular font-medium text-[#0F172A] mt-0.5">
                {metadata.orientationLabel}
              </dd>
            </div>
            <div className="pb-3 border-b border-[#F1F5F9]">
              <dt className="text-xs text-[#64748B]">{t.summaryDimensions}</dt>
              <dd className="font-mono-tabular font-medium text-[#0F172A] mt-0.5">
                {metadata.width > 0 ? `${metadata.width} × ${metadata.height} px` : '—'}
              </dd>
            </div>
            <div className="pb-3 border-b border-[#F1F5F9]">
              <dt className="text-xs text-[#64748B]">{t.summarySegments}</dt>
              <dd className="font-mono-tabular text-xs font-medium text-[#0F172A] mt-0.5">
                {metadata.segmentsFound.length > 0 ? metadata.segmentsFound.join(' · ') : 'None'}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Detailed Tag Table */}
      <div className="mt-7 pt-5 border-t border-[#E2E8F0]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-sm font-bold text-[#0F172A] tabular-nums">
            {t.allTagsHeading} ({metadata.tagsCount})
          </h3>

          <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] rounded-lg no-print">
            <button
              type="button"
              onClick={() => setTagFilter('all')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                tagFilter === 'all'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {t.filterAll} ({metadata.tagsCount})
            </button>
            <button
              type="button"
              onClick={() => setTagFilter('sensitive')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                tagFilter === 'sensitive'
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {t.filterSensitive} ({metadata.tags.filter((tg) => tg.sensitive).length})
            </button>
          </div>
        </div>

        {visibleTags.length === 0 ? (
          <p className="text-sm text-[#475569] py-4">{t.noTagsFound}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                  <th className="py-2.5 pe-4 font-semibold">Tag</th>
                  <th className="py-2.5 px-4 font-semibold">Container</th>
                  <th className="py-2.5 ps-4 font-semibold">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {visibleTags.map((tag, idx) => (
                  <tr key={`${tag.key}-${idx}`} className="hover:bg-[#F8FAFC]">
                    <td className="py-2.5 pe-4 font-medium text-[#0F172A] whitespace-nowrap">
                      {tag.label}
                      {tag.sensitive ? (
                        <span className="ms-2 text-[11px] font-semibold text-[#D97706]">
                          · Sensitive
                        </span>
                      ) : null}
                    </td>
                    <td className="py-2.5 px-4 font-mono-tabular text-[#64748B] whitespace-nowrap">
                      {tag.source}
                    </td>
                    <td className="py-2.5 ps-4 font-mono-tabular text-[#334155] break-all">
                      {tag.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
