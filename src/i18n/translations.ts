import type { SupportedLang } from '../config/seo';

export interface FaqItem {
  q: string;
  a: string;
}

export interface TranslationBundle {
  seoTitle: string;
  seoDescription: string;
  h1: string;
  subtitle: string;
  navInspector: string;
  navBatch: string;
  navGuide: string;
  navFaq: string;
  zeroUploadBadge: string;
  zeroUploadSub: string;
  svgStep1Title: string;
  svgStep1Sub: string;
  svgStep2Title: string;
  svgStep2Sub: string;
  svgStep3Title: string;
  svgStep3Sub: string;
  dropzoneTitle: string;
  dropzoneSub: string;
  selectFilesBtn: string;
  loadDemoBtn: string;
  cleaningModeLabel: string;
  modeStripAll: string;
  modeStripAllDesc: string;
  modePreserveOrient: string;
  modePreserveOrientDesc: string;
  qualityLabel: string;
  qualityLosslessHint: string;
  batchTitle: string;
  batchEmptyTitle: string;
  batchEmptySub: string;
  cleanAllBtn: string;
  downloadZipBtn: string;
  clearAllBtn: string;
  exportJsonBtn: string;
  exportCsvBtn: string;
  printAuditBtn: string;
  shareWhatsappBtn: string;
  copyLinkBtn: string;
  linkCopied: string;
  colFile: string;
  colStatus: string;
  colTags: string;
  colSize: string;
  colActions: string;
  statusGps: string;
  statusDevice: string;
  statusClean: string;
  tagsRemainingZero: string;
  tagsDetectedSuffix: string;
  inspectBtn: string;
  cleanBtn: string;
  downloadBtn: string;
  removeBtn: string;
  inspectorTitle: string;
  inspectorEmpty: string;
  gpsAlertTitle: string;
  gpsMapsLink: string;
  summaryCamera: string;
  summaryDate: string;
  summarySoftware: string;
  summaryDimensions: string;
  summaryOrientation: string;
  summarySegments: string;
  summaryOriginalSize: string;
  summaryCleanedSize: string;
  summarySavedBytes: string;
  allTagsHeading: string;
  noTagsFound: string;
  filterAll: string;
  filterSensitive: string;
  guideTitle: string;
  guideSec1Title: string;
  guideSec1P1: string;
  guideSec1P2: string;
  guideSec2Title: string;
  guideSec2P1: string;
  guideSec2P2: string;
  guideSec3Title: string;
  guideSec3P1: string;
  guideSec3P2: string;
  faqTitle: string;
  faqs: FaqItem[];
  disclaimer: string;
  affiliateHeading: string;
  affiliateDisclosure: string;
  affiliateItems: Array<{ title: string; desc: string; query: string }>;
  printReportTitle: string;
  printReportSub: string;
  footerCopy: string;
}

const EN_BUNDLE: TranslationBundle = {
  seoTitle: 'ExifCue — Client-Side EXIF Metadata Viewer & Privacy Photo Cleaner',
  seoDescription:
    'Inspect and remove hidden EXIF, GPS location, camera model, IPTC, and XMP metadata from JPG, PNG, and WebP photos 100% in your browser. Zero-Upload privacy.',
  h1: 'Inspect and strip hidden EXIF, GPS & camera metadata locally',
  subtitle:
    'Deterministic binary metadata parser and batch privacy cleaner for JPG, PNG, and WebP. Zero bytes ever leave your browser memory.',
  navInspector: 'Inspector',
  navBatch: 'Batch Queue',
  navGuide: 'Privacy Guide',
  navFaq: 'FAQ',
  zeroUploadBadge: 'Zero-Upload · 100% Local Browser Memory',
  zeroUploadSub: '0 bytes transmitted over network',
  svgStep1Title: 'Local File Read',
  svgStep1Sub: 'ArrayBuffer in RAM',
  svgStep2Title: 'EXIF / GPS Inspection',
  svgStep2Sub: 'Orientation-Safe Strip',
  svgStep3Title: 'Clean Download',
  svgStep3Sub: 'Single File or Batch ZIP',
  dropzoneTitle: 'Drop JPG, PNG, or WebP photos here to inspect and clean',
  dropzoneSub: 'Multiple files supported. Everything stays inside browser RAM with zero server uploads.',
  selectFilesBtn: 'Select Photos',
  loadDemoBtn: 'Load Demo Sample Photo with Simulated EXIF/GPS',
  cleaningModeLabel: 'Cleaning Mode',
  modeStripAll: 'Strip All Metadata',
  modeStripAllDesc: 'Removes 100% of EXIF, GPS, IPTC, XMP, and comment blocks cleanly.',
  modePreserveOrient: 'Preserve Visual Orientation',
  modePreserveOrientDesc: 'Applies EXIF Orientation (1–8) to pixels first, then strips all tags so photos never rotate.',
  qualityLabel: 'Export Quality',
  qualityLosslessHint: '100% uses lossless binary segment stripping when orientation is unchanged.',
  batchTitle: 'Batch Processing Queue',
  batchEmptyTitle: 'No photos loaded yet',
  batchEmptySub: 'Drop images above or load our simulated smartphone sample to inspect GPS and camera tags.',
  cleanAllBtn: 'Clean All Photos',
  downloadZipBtn: 'Download All (.ZIP)',
  clearAllBtn: 'Clear Queue',
  exportJsonBtn: 'Export JSON',
  exportCsvBtn: 'Export CSV',
  printAuditBtn: 'Print Audit',
  shareWhatsappBtn: 'WhatsApp',
  copyLinkBtn: 'Copy Link',
  linkCopied: 'Copied',
  colFile: 'Photo',
  colStatus: 'Privacy Status',
  colTags: 'Metadata Tags',
  colSize: 'Original → Cleaned',
  colActions: 'Actions',
  statusGps: 'GPS Detected',
  statusDevice: 'Device Info',
  statusClean: 'Clean',
  tagsRemainingZero: '0 EXIF tags remaining',
  tagsDetectedSuffix: 'tags detected',
  inspectBtn: 'Inspect',
  cleanBtn: 'Clean',
  downloadBtn: 'Download',
  removeBtn: 'Remove',
  inspectorTitle: 'Binary Metadata Inspector',
  inspectorEmpty: 'Select any photo from the queue to inspect its binary EXIF, GPS, IPTC, and XMP headers.',
  gpsAlertTitle: 'Exact GPS Location Embedded in Photo',
  gpsMapsLink: 'Verify on Google Maps',
  summaryCamera: 'Camera / Device',
  summaryDate: 'Capture Date',
  summarySoftware: 'Software / XMP',
  summaryDimensions: 'Dimensions',
  summaryOrientation: 'EXIF Orientation',
  summarySegments: 'Binary Containers',
  summaryOriginalSize: 'Original Size',
  summaryCleanedSize: 'Cleaned Size',
  summarySavedBytes: 'Metadata Removed',
  allTagsHeading: 'Detected Binary Tags',
  noTagsFound: 'No EXIF, GPS, IPTC, XMP, or comment metadata found in this file.',
  filterAll: 'All Files',
  filterSensitive: 'With Metadata',
  guideTitle: 'Photo Metadata & Browser Privacy Guide',
  guideSec1Title: 'What hidden data do your photos store? (EXIF, GPS, IPTC, and XMP)',
  guideSec1P1:
    'Modern smartphones and digital cameras automatically embed structured binary headers inside every JPEG, PNG, and WebP file. These headers frequently contain exact GPS latitude, longitude, and altitude coordinates accurate to a few meters, alongside the device manufacturer, model, lens identifier, and exact capture timestamp.',
  guideSec1P2:
    'Editing apps such as Lightroom, Photoshop, or mobile filters also append XMP XML packets and IPTC blocks recording software versions, editing history, author names, and copyright fields.',
  guideSec2Title: 'Why Zero-Upload local browser processing is essential for privacy',
  guideSec2P1:
    'Uploading private family photos, ID documents, or classified items to a remote web server exposes the original unstripped file—including your home coordinates—to third-party infrastructure, server logs, and network transit.',
  guideSec2P2:
    'ExifCue reads file bytes directly into your browser memory using ArrayBuffer and DataView, parses binary TIFF/IFD/XMP/PNG/RIFF structures deterministically in JavaScript, and builds the cleaned image or ZIP archive locally with zero network requests.',
  guideSec3Title: 'How to prevent rotated photos when stripping EXIF (Orientation Tag 1–8)',
  guideSec3P1:
    'Smartphones often store portrait photos sideways in raw sensor pixel order and rely on the EXIF Orientation tag (values 1 through 8) to instruct viewers how to rotate the image on screen.',
  guideSec3P2:
    'If you blindly delete EXIF headers without transforming the pixels, older browsers or marketplace platforms may display your photo sideways or upside down. Selecting Preserve Visual Orientation reads the Orientation tag, applies the exact pixel rotation on an offscreen HTML5 canvas, and writes a fresh file with Orientation 1 and zero metadata.',
  faqTitle: 'Frequently Asked Questions',
  faqs: [
    {
      q: 'Which image formats can ExifCue inspect and strip?',
      a: 'ExifCue parses and cleans JPEG/JPG (APP1 EXIF, APP1 XMP, APP13 IPTC, COM comments), PNG (eXIf, tEXt, iTXt, zTXt, tIME chunks), and WebP (RIFF EXIF and XMP chunks) completely inside browser memory.',
    },
    {
      q: 'What is the difference between 100% quality and 85%–98% export quality?',
      a: 'When Strip All Metadata is active at 100% quality (or when PNG is cleaned), ExifCue performs lossless binary segment stripping without recompressing pixels. Choosing 85%, 92%, or 98%—or using Preserve Visual Orientation when a rotation tag is present—re-encodes pixels cleanly via Canvas.',
    },
    {
      q: 'Do social networks and marketplaces remove EXIF data automatically?',
      a: 'While major platforms like Instagram or WhatsApp strip most EXIF tags upon upload, many second-hand marketplaces, forums, cloud shared folders, email attachments, and messaging apps sending files as documents preserve original GPS coordinates intact.',
    },
    {
      q: 'Does ExifCue upload my photos or use any AI APIs?',
      a: 'No. ExifCue is a 100% static client-side tool. Your images never leave your device RAM, and zero image bytes or metadata are transmitted to any backend server or external API.',
    },
  ],
  disclaimer:
    '100% client-side EXIF/IPTC/XMP image metadata inspector and batch privacy stripper for JPG, PNG, and WebP. Zero-Upload architecture: your photos never leave your browser memory and are never transmitted to any server or AI API. Educational and privacy utility only — always verify the cleaned file before publishing sensitive photos.',
  affiliateHeading: 'Recommended Physical Privacy & Offline Photo Storage Gear',
  affiliateDisclosure:
    'Affiliate disclosure: As an Amazon Associate (tag: bastelar-21), qualifying purchases through these contextual links support maintaining ExifCue ad-free in your browser.',
  affiliateItems: [
    {
      title: 'Sliding Webcam Covers & Laptop Privacy Filters',
      desc: 'Ultra-thin physical camera shutters and micro-louver screen filters for public workspaces.',
      query: 'webcam cover privacy screen filter laptop',
    },
    {
      title: 'FIDO2 USB-C Security Keys & Encrypted Flash Drives',
      desc: 'Hardware 2FA keys and PIN-encrypted USB drives for sensitive photo backups.',
      query: 'fido2 usb c security key encrypted flash drive',
    },
    {
      title: 'High-Speed USB-C SD & microSD Card Readers',
      desc: 'UHS-II card readers to inspect and clean DSLR/mirrorless photos offline before sharing.',
      query: 'usb c sd card reader uhs ii',
    },
    {
      title: 'Portable External SSDs for Offline Archiving',
      desc: 'Rugged NVMe external SSDs to store original unstripped RAW/JPEG masters locally.',
      query: 'portable external ssd 1tb usb c',
    },
  ],
  printReportTitle: 'ExifCue Privacy & Metadata Audit Report',
  printReportSub: 'Generated 100% locally in browser memory · https://exifcue.bastelar.com',
  footerCopy: 'ExifCue · Client-Side Photo Privacy Utility · Canonical: https://exifcue.bastelar.com',
};

const ES_BUNDLE: TranslationBundle = {
  seoTitle: 'ExifCue — Limpiador de Metadatos EXIF, GPS y Privacidad en Navegador',
  seoDescription:
    'Inspecciona y elimina metadatos ocultos EXIF, ubicación GPS, modelo de cámara, IPTC y XMP de fotos JPG, PNG y WebP al 100% en tu navegador sin subir archivos.',
  h1: 'Inspecciona y borra metadatos EXIF, GPS y cámara sin subir archivos',
  subtitle:
    'Parser binario determinista y limpiador de privacidad por lotes para JPG, PNG y WebP. Cero bytes salen de la memoria de tu navegador.',
  navInspector: 'Inspector',
  navBatch: 'Lote',
  navGuide: 'Guía de Privacidad',
  navFaq: 'Preguntas',
  zeroUploadBadge: 'Zero-Upload · 100% Memoria Local del Navegador',
  zeroUploadSub: '0 bytes enviados por red',
  svgStep1Title: 'Lectura Local',
  svgStep1Sub: 'ArrayBuffer en RAM',
  svgStep2Title: 'Inspección EXIF / GPS',
  svgStep2Sub: 'Limpieza con orientación segura',
  svgStep3Title: 'Descarga Limpia',
  svgStep3Sub: 'Individual o Lote ZIP',
  dropzoneTitle: 'Arrastra fotos JPG, PNG o WebP aquí para inspeccionar y limpiar',
  dropzoneSub: 'Procesamiento por lotes en RAM local. Ninguna imagen se sube a servidores externos.',
  selectFilesBtn: 'Seleccionar Fotos',
  loadDemoBtn: 'Cargar Foto de Ejemplo con EXIF/GPS Simulado',
  cleaningModeLabel: 'Modo de Limpieza',
  modeStripAll: 'Eliminación Total',
  modeStripAllDesc: 'Borra el 100% de bloques EXIF, GPS, IPTC, XMP y comentarios.',
  modePreserveOrient: 'Conservar Orientación Visual',
  modePreserveOrientDesc: 'Rota los píxeles según Orientation (1–8) antes de limpiar para que la foto nunca salga girada.',
  qualityLabel: 'Calidad de Exportación',
  qualityLosslessHint: '100% aplica limpieza binaria sin pérdida cuando no requiere rotación.',
  batchTitle: 'Cola de Procesamiento por Lotes',
  batchEmptyTitle: 'Aún no hay fotos cargadas',
  batchEmptySub: 'Suelta imágenes arriba o carga la muestra simulada para ver etiquetas GPS y de cámara.',
  cleanAllBtn: 'Limpiar Todas',
  downloadZipBtn: 'Descargar Todo (.ZIP)',
  clearAllBtn: 'Vaciar Cola',
  exportJsonBtn: 'Exportar JSON',
  exportCsvBtn: 'Exportar CSV',
  printAuditBtn: 'Imprimir Auditoría',
  shareWhatsappBtn: 'WhatsApp',
  copyLinkBtn: 'Copiar Enlace',
  linkCopied: 'Copiado',
  colFile: 'Foto',
  colStatus: 'Estado de Privacidad',
  colTags: 'Etiquetas',
  colSize: 'Original → Limpio',
  colActions: 'Acciones',
  statusGps: 'GPS Detectado',
  statusDevice: 'Info Dispositivo',
  statusClean: 'Limpia',
  tagsRemainingZero: '0 etiquetas EXIF restantes',
  tagsDetectedSuffix: 'etiquetas detectadas',
  inspectBtn: 'Inspeccionar',
  cleanBtn: 'Limpiar',
  downloadBtn: 'Descargar',
  removeBtn: 'Quitar',
  inspectorTitle: 'Inspector Binario de Metadatos',
  inspectorEmpty: 'Selecciona cualquier foto de la cola para auditar sus encabezados EXIF, GPS, IPTC y XMP.',
  gpsAlertTitle: 'Ubicación GPS Exacta Incrustada en la Foto',
  gpsMapsLink: 'Comprobar en Google Maps',
  summaryCamera: 'Cámara / Dispositivo',
  summaryDate: 'Fecha de Captura',
  summarySoftware: 'Software / XMP',
  summaryDimensions: 'Dimensiones',
  summaryOrientation: 'Orientación EXIF',
  summarySegments: 'Contenedores Binarios',
  summaryOriginalSize: 'Tamaño Original',
  summaryCleanedSize: 'Tamaño Limpio',
  summarySavedBytes: 'Metadatos Eliminados',
  allTagsHeading: 'Etiquetas Binarias Detectadas',
  noTagsFound: 'No se detectaron metadatos EXIF, GPS, IPTC, XMP ni comentarios en este archivo.',
  filterAll: 'Todas',
  filterSensitive: 'Con Metadatos',
  guideTitle: 'Guía de Privacidad Fotográfica y Metadatos EXIF',
  guideSec1Title: 'Qué información oculta guardan tus fotos (EXIF, GPS, IPTC y XMP)',
  guideSec1P1:
    'Los smartphones y cámaras digitales incrustan encabezados binarios en cada archivo JPG, PNG y WebP. Suelen incluir coordenadas GPS exactas (latitud, longitud y altitud), marca y modelo del dispositivo, lente y fecha/hora exacta.',
  guideSec1P2:
    'Programas de edición como Lightroom o Photoshop añaden además paquetes XMP e IPTC con software usado, autoría y derechos.',
  guideSec2Title: 'Por qué procesar las imágenes en memoria local (Zero-Upload) es clave',
  guideSec2P1:
    'Subir fotos personales o documentos a un servidor remoto expone el archivo original con tu ubicación antes de limpiarlo.',
  guideSec2P2:
    'ExifCue lee los bytes directamente en la RAM del navegador mediante ArrayBuffer y DataView, eliminando encabezados sensibles y empaquetando el ZIP localmente sin tráfico de red.',
  guideSec3Title: 'Cómo evitar que las fotos salgan giradas al borrar el EXIF (Orientation 1–8)',
  guideSec3P1:
    'Muchos móviles guardan los píxeles en horizontal y usan la etiqueta Orientation (1–8) para indicar al visor cómo rotarlos.',
  guideSec3P2:
    'El modo Conservar Orientación Visual aplica físicamente esa rotación en un canvas antes de exportar sin metadatos, evitando fotos torcidas.',
  faqTitle: 'Preguntas Frecuentes',
  faqs: [
    {
      q: '¿Qué formatos soporta ExifCue?',
      a: 'Soporta JPG/JPEG (APP1 EXIF, XMP, APP13 IPTC, COM), PNG (eXIf, tEXt, iTXt, zTXt, tIME) y WebP (chunks RIFF EXIF y XMP) íntegramente en el navegador.',
    },
    {
      q: '¿Qué diferencia hay entre calidad 100% y 85%–98%?',
      a: 'Al 100% en modo Eliminación Total (o con PNG), se realiza limpieza binaria sin pérdida de píxeles. Entre 85% y 98%, o al rotar píxeles por orientación, se recodifica limpiamente en Canvas.',
    },
    {
      q: '¿Qué plataformas conservan metadatos GPS?',
      a: 'Portales de segunda mano, foros, adjuntos de correo y envíos como documento en mensajería suelen conservar intactos el GPS y modelo de cámara.',
    },
    {
      q: '¿Se sube alguna foto a servidores o APIs de IA?',
      a: 'Nunca. El 100% del análisis y limpieza ocurre en la memoria RAM local de tu navegador.',
    },
  ],
  disclaimer:
    'Inspector de metadatos EXIF/IPTC/XMP y limpiador de privacidad por lotes 100% en cliente para JPG, PNG y WebP. Arquitectura Zero-Upload: tus fotos nunca salen de la memoria de tu navegador ni se envían a servidores o APIs de IA. Utilidad educativa y de privacidad — verifica siempre el archivo limpio antes de publicar fotos sensibles.',
  affiliateHeading: 'Equipamiento Recomendado de Privacidad y Archivo Offline',
  affiliateDisclosure:
    'Divulgación de afiliación: Como Afiliado de Amazon (etiqueta: bastelar-21), las compras cualificadas a través de estos enlaces apoyan el mantenimiento de ExifCue.',
  affiliateItems: [
    {
      title: 'Protectores de Webcam y Filtros de Privacidad',
      desc: 'Cubiertas deslizables ultrafinas y filtros de pantalla para trabajar en espacios públicos.',
      query: 'protector webcam filtro privacidad portatil',
    },
    {
      title: 'Llaves de Seguridad FIDO2 USB-C y USB Cifrados',
      desc: 'Llaves hardware 2FA y memorias USB cifradas para copias privadas.',
      query: 'llave seguridad fido2 usb c memoria cifrada',
    },
    {
      title: 'Lectores de Tarjetas SD/microSD USB-C Rápidos',
      desc: 'Lectores UHS-II para revisar y limpiar fotos de cámara offline antes de compartir.',
      query: 'lector tarjetas sd usb c uhs ii',
    },
    {
      title: 'Discos SSD Externos Portátiles para Archivo Offline',
      desc: 'Almacenamiento NVMe portátil para guardar tus originales RAW/JPEG sin depender de la nube.',
      query: 'disco ssd externo portatil 1tb usb c',
    },
  ],
  printReportTitle: 'Informe de Auditoría de Privacidad y Metadatos ExifCue',
  printReportSub: 'Generado 100% en memoria local del navegador · https://exifcue.bastelar.com',
  footerCopy: 'ExifCue · Utilidad de Privacidad Fotográfica en Cliente · https://exifcue.bastelar.com',
};

function makeLocalizedBundle(overrides: Partial<TranslationBundle>): TranslationBundle {
  return { ...EN_BUNDLE, ...overrides };
}

export const TRANSLATIONS: Record<SupportedLang, TranslationBundle> = {
  en: EN_BUNDLE,
  es: ES_BUNDLE,
  fr: makeLocalizedBundle({
    seoTitle: 'ExifCue — Nettoyeur EXIF, GPS et Métadonnées Photo Hors-Ligne',
    seoDescription:
      'Inspectez et supprimez les métadonnées EXIF, GPS, appareil photo, IPTC et XMP de vos images JPG, PNG et WebP 100% localement dans votre navigateur.',
    h1: 'Inspectez et supprimez les métadonnées EXIF, GPS et appareil localement',
    subtitle:
      'Analyseur binaire déterministe et nettoyeur de confidentialité par lots pour JPG, PNG et WebP. Zéro octet envoyé sur le réseau.',
    navInspector: 'Inspecteur',
    navBatch: 'File par lots',
    navGuide: 'Guide',
    navFaq: 'FAQ',
    zeroUploadBadge: 'Zero-Upload · 100% Mémoire Locale du Navigateur',
    zeroUploadSub: '0 octet transmis sur le réseau',
    dropzoneTitle: 'Déposez vos photos JPG, PNG ou WebP ici pour inspecter et nettoyer',
    selectFilesBtn: 'Sélectionner des photos',
    loadDemoBtn: 'Charger une photo démo avec EXIF/GPS simulé',
    cleaningModeLabel: 'Mode de nettoyage',
    modeStripAll: 'Suppression totale',
    modePreserveOrient: 'Conserver l’orientation visuelle',
    qualityLabel: 'Qualité d’export',
    cleanAllBtn: 'Tout nettoyer',
    downloadZipBtn: 'Tout télécharger (.ZIP)',
    clearAllBtn: 'Vider',
    statusGps: 'GPS détecté',
    statusDevice: 'Info appareil',
    statusClean: 'Nettoyée',
    tagsRemainingZero: '0 balise EXIF restante',
    gpsAlertTitle: 'Coordonnées GPS exactes intégrées dans la photo',
    gpsMapsLink: 'Vérifier sur Google Maps',
    guideTitle: 'Guide de confidentialité photo et métadonnées EXIF',
    faqTitle: 'Questions fréquentes',
  }),
  de: makeLocalizedBundle({
    seoTitle: 'ExifCue — Clientseitiger EXIF-Viewer & GPS-Metadaten-Entferner',
    seoDescription:
      'Prüfen und entfernen Sie versteckte EXIF-, GPS-, Kamera-, IPTC- und XMP-Metadaten aus JPG, PNG und WebP zu 100% lokal im Browser ohne Upload.',
    h1: 'EXIF-, GPS- & Kameradaten lokal prüfen und restlos entfernen',
    subtitle:
      'Deterministischer Binär-Parser und Stapel-Datenschutzbereiniger für JPG, PNG und WebP. Kein Byte verlässt Ihren Arbeitsspeicher.',
    navInspector: 'Inspektor',
    navBatch: 'Stapel',
    navGuide: 'Datenschutz-Guide',
    navFaq: 'FAQ',
    zeroUploadBadge: 'Zero-Upload · 100% Lokaler Browserspeicher',
    zeroUploadSub: '0 Bytes über das Netzwerk gesendet',
    dropzoneTitle: 'JPG-, PNG- oder WebP-Fotos hier ablegen zum Prüfen & Bereinigen',
    selectFilesBtn: 'Fotos auswählen',
    loadDemoBtn: 'Demo-Foto mit simulierten EXIF/GPS-Daten laden',
    cleaningModeLabel: 'Bereinigungsmodus',
    modeStripAll: 'Alle Metadaten entfernen',
    modePreserveOrient: 'Visuelle Ausrichtung beibehalten',
    qualityLabel: 'Exportqualität',
    cleanAllBtn: 'Alle bereinigen',
    downloadZipBtn: 'Alle herunterladen (.ZIP)',
    clearAllBtn: 'Leeren',
    statusGps: 'GPS erkannt',
    statusDevice: 'Gerätedaten',
    statusClean: 'Bereinigt',
    tagsRemainingZero: '0 EXIF-Tags verbleibend',
    gpsAlertTitle: 'Exakte GPS-Koordinaten im Foto eingebettet',
    gpsMapsLink: 'Auf Google Maps prüfen',
    guideTitle: 'Leitfaden zu Fotometadaten & Browser-Datenschutz',
    faqTitle: 'Häufig gestellte Fragen',
  }),
  pt: makeLocalizedBundle({
    seoTitle: 'ExifCue — Removedor de Metadados EXIF, GPS e Privacidade de Fotos',
    seoDescription:
      'Inspecione e remova metadados ocultos EXIF, localização GPS, câmera, IPTC e XMP de fotos JPG, PNG e WebP 100% no navegador sem enviar arquivos.',
    h1: 'Inspecione e remova metadados EXIF, GPS e câmera localmente',
    subtitle:
      'Analisador binário determinístico e limpador de privacidade em lote para JPG, PNG e WebP. Zero bytes saem da memória do navegador.',
    navInspector: 'Inspetor',
    navBatch: 'Lote',
    navGuide: 'Guia',
    navFaq: 'FAQ',
    zeroUploadBadge: 'Zero-Upload · 100% Memória Local do Navegador',
    zeroUploadSub: '0 bytes transmitidos pela rede',
    dropzoneTitle: 'Solte fotos JPG, PNG ou WebP aqui para inspecionar e limpar',
    selectFilesBtn: 'Selecionar Fotos',
    loadDemoBtn: 'Carregar Foto de Exemplo com EXIF/GPS Simulado',
    cleaningModeLabel: 'Modo de Limpeza',
    modeStripAll: 'Remover Todos Metadados',
    modePreserveOrient: 'Preservar Orientação Visual',
    qualityLabel: 'Qualidade',
    cleanAllBtn: 'Limpar Todas',
    downloadZipBtn: 'Baixar Tudo (.ZIP)',
    clearAllBtn: 'Limpar Fila',
    statusGps: 'GPS Detectado',
    statusDevice: 'Info Dispositivo',
    statusClean: 'Limpa',
    tagsRemainingZero: '0 tags EXIF restantes',
    gpsAlertTitle: 'Localização GPS Exata Incorporada na Foto',
    gpsMapsLink: 'Verificar no Google Maps',
    guideTitle: 'Guia de Privacidade em Fotos e Metadados EXIF',
    faqTitle: 'Perguntas Frequentes',
  }),
  ar: makeLocalizedBundle({
    seoTitle: 'ExifCue — عارض ومزيل بيانات EXIF والموقع الجغرافي من الصور محلياً',
    seoDescription:
      'افحص وأزل بيانات EXIF وGPS ونوع الكاميرا وIPTC وXMP المخفية من صور JPG وPNG وWebP بنسبة 100% داخل ذاكرة المتصفح دون رفع أي ملفات.',
    h1: 'افحص وأزل بيانات EXIF والموقع الجغرافي والكاميرا محلياً',
    subtitle:
      'محلل ثنائي دقيق ومنظف خصوصية بالدفعات لصور JPG وPNG وWebP. لا يغادر أي بايت ذاكرة متصفحك.',
    navInspector: 'الفاحص',
    navBatch: 'قائمة الدفعة',
    navGuide: 'دليل الخصوصية',
    navFaq: 'الأسئلة الشائعة',
    zeroUploadBadge: 'بدون رفع · 100% داخل ذاكرة المتصفح المحلية',
    zeroUploadSub: '0 بايت مرسلة عبر الشبكة',
    dropzoneTitle: 'اسحب صور JPG أو PNG أو WebP هنا للفحص والتنظيف',
    selectFilesBtn: 'اختر الصور',
    loadDemoBtn: 'تحميل صورة تجريبية ببيانات EXIF وGPS محاكاة',
    cleaningModeLabel: 'وضع التنظيف',
    modeStripAll: 'إزالة كافة البيانات الوصفية',
    modePreserveOrient: 'حفظ الاتجاه البصري ثم المسح',
    qualityLabel: 'جودة التصدير',
    cleanAllBtn: 'تنظيف الكل',
    downloadZipBtn: 'تنزيل الكل (.ZIP)',
    clearAllBtn: 'مسح القائمة',
    statusGps: 'تم رصد GPS',
    statusDevice: 'بيانات الجهاز',
    statusClean: 'نظيفة',
    tagsRemainingZero: '0 وسم EXIF متبقٍ',
    gpsAlertTitle: 'إحداثيات GPS دقيقة مدمجة داخل الصورة',
    gpsMapsLink: 'التحقق عبر خرائط Google',
    guideTitle: 'دليل خصوصية الصور وبيانات EXIF',
    faqTitle: 'الأسئلة الشائعة',
  }),
  hi: makeLocalizedBundle({
    seoTitle: 'ExifCue — ब्राउज़र में EXIF और GPS मेटाडेटा हटाने वाला प्राइवेसी टूल',
    seoDescription:
      'JPG, PNG और WebP फ़ोटो से छिपा हुआ EXIF, GPS लोकेशन, कैमरा मॉडल, IPTC और XMP मेटाडेटा बिना सर्वर पर अपलोड किए 100% लोकल ब्राउज़र में साफ़ करें।',
    h1: 'फ़ोटो से छिपा EXIF, GPS और कैमरा मेटाडेटा लोकल रूप से हटाएँ',
    subtitle:
      'JPG, PNG और WebP के लिए ब्राउज़र मेमोरी में चलने वाला बैच प्राइवेसी क्लीनर। शून्य बाइट्स नेटवर्क पर भेजे जाते हैं।',
    navInspector: 'इंस्पेक्टर',
    navBatch: 'बैच कतार',
    navGuide: 'प्राइवेसी गाइड',
    navFaq: 'FAQ',
    zeroUploadBadge: 'Zero-Upload · 100% लोकल ब्राउज़र मेमोरी',
    zeroUploadSub: '0 बाइट्स नेटवर्क पर भेजे गए',
    dropzoneTitle: 'जाँचने और साफ़ करने के लिए JPG, PNG या WebP फ़ोटो यहाँ डालें',
    selectFilesBtn: 'फ़ोटो चुनें',
    loadDemoBtn: 'सिम्युलेटेड EXIF/GPS वाली डेमो फ़ोटो लोड करें',
    cleaningModeLabel: 'क्लीनिंग मोड',
    modeStripAll: 'सभी मेटाडेटा हटाएँ',
    modePreserveOrient: 'सही ओरिएंटेशन सुरक्षित रखें',
    qualityLabel: 'एक्सपोर्ट गुणवत्ता',
    cleanAllBtn: 'सभी साफ़ करें',
    downloadZipBtn: 'सभी डाउनलोड करें (.ZIP)',
    clearAllBtn: 'कतार साफ़ करें',
    statusGps: 'GPS मिला',
    statusDevice: 'डिवाइस जानकारी',
    statusClean: 'साफ़',
    tagsRemainingZero: '0 EXIF टैग शेष',
    gpsAlertTitle: 'फ़ोटो में सटीक GPS लोकेशन मौजूद है',
    gpsMapsLink: 'Google Maps पर जाँचें',
    guideTitle: 'फ़ोटो मेटाडेटा और ब्राउज़र प्राइवेसी गाइड',
    faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
  }),
  ru: makeLocalizedBundle({
    seoTitle: 'ExifCue — Удаление EXIF, GPS и метаданных с фото в браузере',
    seoDescription:
      'Просматривайте и удаляйте скрытые метаданные EXIF, GPS-координаты, модель камеры, IPTC и XMP из JPG, PNG и WebP на 100% локально без загрузки на сервер.',
    h1: 'Просмотр и удаление EXIF, GPS и данных камеры локально в браузере',
    subtitle:
      'Детерминированный бинарный парсер и пакетная очистка фото JPG, PNG и WebP. Ни один байт не покидает оперативную память браузера.',
    navInspector: 'Инспектор',
    navBatch: 'Очередь',
    navGuide: 'Руководство',
    navFaq: 'FAQ',
    zeroUploadBadge: 'Zero-Upload · 100% Локальная память браузера',
    zeroUploadSub: '0 байт передано по сети',
    dropzoneTitle: 'Перетащите фото JPG, PNG или WebP сюда для проверки и очистки',
    selectFilesBtn: 'Выбрать фото',
    loadDemoBtn: 'Загрузить демо-фото с симулированным EXIF/GPS',
    cleaningModeLabel: 'Режим очистки',
    modeStripAll: 'Удалить все метаданные',
    modePreserveOrient: 'Сохранить визуальную ориентацию',
    qualityLabel: 'Качество экспорта',
    cleanAllBtn: 'Очистить все',
    downloadZipBtn: 'Скачать всё (.ZIP)',
    clearAllBtn: 'Очистить список',
    statusGps: 'Обнаружен GPS',
    statusDevice: 'Данные устройства',
    statusClean: 'Очищено',
    tagsRemainingZero: '0 EXIF-тегов осталось',
    gpsAlertTitle: 'В фото вшиты точные GPS-координаты',
    gpsMapsLink: 'Проверить на Google Картах',
    guideTitle: 'Руководство по конфиденциальности фото и EXIF',
    faqTitle: 'Частые вопросы',
  }),
  zh: makeLocalizedBundle({
    seoTitle: 'ExifCue — 纯本地浏览器 EXIF 与 GPS 照片隐私元数据清理工具',
    seoDescription:
      '100% 在本地浏览器内存中查看并清除 JPG、PNG、WebP 照片隐藏的 EXIF、GPS 定位、相机型号、IPTC 与 XMP 元数据，零文件上传。',
    h1: '在本地检查并清除照片隐藏的 EXIF、GPS 与相机元数据',
    subtitle:
      '支持 JPG、PNG 与 WebP 的确定性二进制解析器与批量隐私清理器。零字节离开浏览器内存。',
    navInspector: '元数据检查',
    navBatch: '批量队列',
    navGuide: '隐私指南',
    navFaq: '常见问题',
    zeroUploadBadge: '零上传 · 100% 浏览器本地内存处理',
    zeroUploadSub: '网络传输 0 字节',
    dropzoneTitle: '将 JPG、PNG 或 WebP 照片拖放到此处进行检查与清理',
    selectFilesBtn: '选择照片',
    loadDemoBtn: '加载含模拟 EXIF/GPS 的示例照片',
    cleaningModeLabel: '清理模式',
    modeStripAll: '彻底清除所有元数据',
    modePreserveOrient: '保留视觉方向并清除标签',
    qualityLabel: '导出画质',
    cleanAllBtn: '全部清理',
    downloadZipBtn: '打包下载 (.ZIP)',
    clearAllBtn: '清空队列',
    statusGps: '检测到 GPS',
    statusDevice: '设备信息',
    statusClean: '已清理',
    tagsRemainingZero: '剩余 0 个 EXIF 标签',
    gpsAlertTitle: '照片中嵌入了精确 GPS 位置坐标',
    gpsMapsLink: '在 Google 地图中查看',
    guideTitle: '照片元数据与浏览器隐私指南',
    faqTitle: '常见问题解答',
  }),
  ja: makeLocalizedBundle({
    seoTitle: 'ExifCue — ブラウザ完結型 EXIF・GPS メタデータ確認＆削除ツール',
    seoDescription:
      'JPG・PNG・WebP 画像に埋め込まれた EXIF・GPS位置情報・カメラ機種・IPTC・XMP をサーバー送信ゼロで100%ローカル解析・一括削除します。',
    h1: '隠れた EXIF・GPS・カメラ情報をブラウザ内で確認して一括削除',
    subtitle:
      'JPG・PNG・WebP 対応のバイナリ解析＆一括プライバシー削除ツール。画像データがブラウザメモリから外部送信されることはありません。',
    navInspector: 'インスペクター',
    navBatch: 'バッチ処理',
    navGuide: 'プライバシーガイド',
    navFaq: 'FAQ',
    zeroUploadBadge: 'ゼロアップロード · 100% ローカルメモリ処理',
    zeroUploadSub: 'ネットワーク送信 0 バイト',
    dropzoneTitle: 'JPG・PNG・WebP 写真をここにドロップして解析・削除',
    selectFilesBtn: '写真を選択',
    loadDemoBtn: '疑似 EXIF/GPS 付きサンプル写真を読み込む',
    cleaningModeLabel: '削除モード',
    modeStripAll: 'すべてのメタデータを削除',
    modePreserveOrient: '表示の向きを保持して削除',
    qualityLabel: '書き出し品質',
    cleanAllBtn: 'すべて削除',
    downloadZipBtn: 'まとめて保存 (.ZIP)',
    clearAllBtn: 'リストをクリア',
    statusGps: 'GPS 検出',
    statusDevice: '機器情報あり',
    statusClean: '削除済み',
    tagsRemainingZero: '残存 EXIF タグ 0 件',
    gpsAlertTitle: '写真に正確な GPS 位置情報が埋め込まれています',
    gpsMapsLink: 'Google マップで確認',
    guideTitle: '写真メタデータとブラウザプライバシーガイド',
    faqTitle: 'よくある質問',
  }),
};
