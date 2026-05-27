import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Clipping, ClippingDocument } from '../schemas/clipping.schema';
import { Category } from '../schemas/category.schema';
import * as path from 'path';
import * as fs from 'fs';
import { execSync } from 'child_process';

// Keyword → category slug mapping for auto-categorization
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  politics:    ['రాజకీయ', 'పార్టీ', 'ఎమ్మెల్యే', 'మంత్రి', 'election', 'party', 'minister', 'mp', 'mla', 'tdp', 'ysrcp', 'bjp', 'congress', 'వైకాపా', 'టీడీపీ'],
  crime:       ['అరెస్టు', 'నేరం', 'పోలీసు', 'దొంగతనం', 'కేసు', 'arrested', 'police', 'crime', 'theft', 'fraud', 'murder', 'మోసం', 'హత్య', 'లంచం'],
  accidents:   ['ప్రమాదం', 'మృతి', 'గాయాలు', 'accident', 'death', 'injured', 'collision', 'crash', 'ప్రమాదంలో'],
  sports:      ['క్రీడ', 'క్రికెట్', 'ఆట', 'sport', 'cricket', 'football', 'match', 'tournament', 'player'],
  farmers:     ['రైతు', 'వ్యవసాయ', 'పంట', 'farmer', 'agriculture', 'crop', 'irrigation', 'కృషి'],
  'real-estate': ['భూమి', 'భూసర్వే', 'నిర్మాణ', 'land', 'property', 'survey', 'construction', 'building'],
  education:   ['విద్య', 'పాఠశాల', 'కళాశాల', 'school', 'college', 'education', 'student', 'exam'],
  health:      ['ఆరోగ్య', 'వైద్య', 'ఆసుపత్రి', 'health', 'hospital', 'doctor', 'medicine', 'disease'],
  government:  ['ప్రభుత్వ', 'అధికారి', 'జిల్లా', 'government', 'officer', 'district', 'collector', 'scheme', 'పథకం'],
  business:    ['వ్యాపార', 'బజార్', 'మార్కెట్', 'business', 'market', 'trade', 'shop', 'GST', 'జీఎస్టీ'],
  environment: ['పర్యావరణ', 'అడవి', 'నది', 'environment', 'forest', 'river', 'pollution', 'flood'],
  entertainment: ['సినిమా', 'వినోద', 'నటుడు', 'film', 'movie', 'actor', 'cinema', 'entertainment'],
  devotional:   ['ఆధ్యాత్మిక', 'దేవుడు', 'దేవాలయ', 'పూజ', 'మందిర', 'ఆలయ', 'తీర్థ', 'devotional', 'temple', 'prayer', 'god', 'spiritual', 'festival', 'పండుగ', 'యాత్ర'],
};

function detectCategories(text: string): string[] {
  const lower = text.toLowerCase();
  const matched: string[] = [];
  for (const [slug, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some(kw => lower.includes(kw.toLowerCase()))) {
      matched.push(slug);
    }
  }
  return matched.length ? matched : ['government'];
}

@Injectable()
export class UploadService {
  constructor(
    @InjectModel(Clipping.name) private clippingModel: Model<ClippingDocument>,
    @InjectModel('Category') private categoryModel: Model<any>,
  ) {}

  private get publicImagesDir() {
    return path.resolve(__dirname, '../../../front/public/images');
  }

  async processUpload(file: Express.Multer.File, meta: {
    newspaper: string;
    edition: string;
    date: string;
    district: string;
    location: string;
  }) {
    const ext = path.extname(file.originalname).toLowerCase();
    const isPdf = ext === '.pdf';

    if (isPdf) {
      return this.processPdf(file, meta);
    } else {
      return this.processImage(file, meta);
    }
  }

  private async processImage(file: Express.Multer.File, meta: any) {
    // Find next available index for this newspaper/edition on a new page
    const existing = await this.clippingModel
      .find({ newspaper: meta.newspaper, edition: meta.edition })
      .sort({ page: -1 })
      .limit(1)
      .lean();

    const lastPage = existing.length ? (existing[0] as any).page : 0;
    const page = lastPage + 1;
    const index = 1;

    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const clipId = `${meta.newspaper}_${meta.edition}_p${page}_${index}`;
    const fileName = `${clipId}${ext}`;
    const destPath = path.join(this.publicImagesDir, fileName);

    fs.writeFileSync(destPath, file.buffer);

    // OCR for categorization using Python
    let ocrText = '';
    try {
      const python = this.findPython();
      ocrText = execSync(
        `${python} -c "from PIL import Image; import pytesseract; print(pytesseract.image_to_string(Image.open('${destPath}'), lang='tel'))"`,
        { timeout: 30000 }
      ).toString();
    } catch { /* OCR optional */ }

    const categoryText = ocrText || file.originalname;
    const slugs = detectCategories(categoryText);
    const catIds = await this.resolveCategoryIds(slugs);

    const clipping = await this.clippingModel.create({
      clipId,
      file: fileName,
      url: `/images/${fileName}`,
      newspaper: meta.newspaper,
      edition: meta.edition,
      page,
      index,
      date: meta.date,
      district: meta.district,
      location: meta.location,
      headline: '',
      categories: catIds,
    });

    return { clippings: [clipping], count: 1 };
  }

  private async processPdf(file: Express.Multer.File, meta: any) {
    // Save PDF to temp file
    const tmpDir = path.join(require('os').tmpdir(), 'newspaper-upload');
    fs.mkdirSync(tmpDir, { recursive: true });
    const tmpPdf = path.join(tmpDir, `upload_${Date.now()}.pdf`);
    fs.writeFileSync(tmpPdf, file.buffer);

    // Extract images using Python
    const python = this.findPython();
    const outDir = path.join(tmpDir, `extracted_${Date.now()}`);
    fs.mkdirSync(outDir, { recursive: true });

    let extractedFiles: string[] = [];
    const pdfPath = tmpPdf.replace(/\\/g, '/');
    const outPath = outDir.replace(/\\/g, '/');

    // Write Python script to a temp file (avoids shell escaping issues on Windows)
    const scriptFile = path.join(outDir, 'extract.py');
    fs.writeFileSync(scriptFile, `import sys, os
import numpy as np
from PIL import Image

def split_into_clippings(page_img, out_dir, prefix):
    """
    Detect individual news clippings on a newspaper page using
    horizontal/vertical projection profiles (PIL + numpy only).
    Returns list of saved file paths.
    """
    w, h = page_img.size
    gray = np.array(page_img.convert("L"), dtype=np.float32)

    # Binary: 1 = dark (text/lines), 0 = light (background)
    binary = (gray < 200).astype(np.uint8)

    # ------ Step 1: find horizontal row separators ------
    h_proj = binary.sum(axis=1)  # dark pixels per row
    row_threshold = w * 0.015    # <1.5% of row width = separator row

    def find_segments(proj, threshold, min_size_frac, total):
        segs, in_seg, start = [], False, 0
        for i, v in enumerate(proj):
            if v > threshold and not in_seg:
                in_seg, start = True, i
            elif v <= threshold and in_seg:
                in_seg = False
                if (i - start) >= total * min_size_frac:
                    segs.append((start, i))
        if in_seg and (total - start) >= total * min_size_frac:
            segs.append((start, total))
        return segs

    h_segs = find_segments(h_proj, row_threshold, 0.06, h)

    # If page looks like one big block, keep the full page
    if len(h_segs) <= 1:
        dest = os.path.join(out_dir, f"{prefix}_00.jpg")
        page_img.save(dest, "JPEG", quality=85)
        return [dest]

    clips = []
    for (y1, y2) in h_segs:
        strip_bin = binary[y1:y2, :]
        v_proj = strip_bin.sum(axis=0)  # dark pixels per column
        col_threshold = (y2 - y1) * 0.02  # <2% of strip height = separator col

        v_segs = find_segments(v_proj, col_threshold, 0.08, w)

        if len(v_segs) <= 1:
            # Single column block — use full width
            clips.append((0, y1, w, y2))
        else:
            for (x1, x2) in v_segs:
                clips.append((x1, y1, x2, y2))

    # Merge very small clips with their neighbor
    merged = []
    for clip in clips:
        x1, y1, x2, y2 = clip
        clip_h = y2 - y1
        clip_w = x2 - x1
        if clip_h < h * 0.08 or clip_w < w * 0.08:
            if merged:
                px1, py1, px2, py2 = merged[-1]
                merged[-1] = (min(px1,x1), min(py1,y1), max(px2,x2), max(py2,y2))
            continue
        merged.append(clip)

    if not merged:
        dest = os.path.join(out_dir, f"{prefix}_00.jpg")
        page_img.save(dest, "JPEG", quality=85)
        return [dest]

    paths = []
    for i, (x1, y1, x2, y2) in enumerate(merged):
        crop = page_img.crop((x1, y1, x2, y2))
        dest = os.path.join(out_dir, f"{prefix}_{i:02d}.jpg")
        crop.save(dest, "JPEG", quality=85)
        paths.append(dest)
    return paths

# ---- Render PDF pages then split each page ----
pdf = r"${pdfPath}"
out = r"${outPath}"

try:
    try:
        import pymupdf as fitz
    except ImportError:
        import fitz
    doc = fitz.open(pdf)
    for page_idx in range(len(doc)):
        page = doc.load_page(page_idx)
        pix = page.get_pixmap(matrix=fitz.Matrix(2, 2))
        # Save full page temp
        tmp = os.path.join(out, f"_page_{page_idx:03d}.jpg")
        pix.save(tmp)
        page_img = Image.open(tmp).convert("RGB")
        clips = split_into_clippings(page_img, out, f"p{page_idx:03d}")
        for c in clips:
            print(c, flush=True)
        os.remove(tmp)
    sys.exit(0)
except ImportError:
    pass

# Fallback: pdf2image
try:
    from pdf2image import convert_from_path
    pages = convert_from_path(pdf, dpi=150)
    for pi, pg in enumerate(pages):
        clips = split_into_clippings(pg.convert("RGB"), out, f"p{pi:03d}")
        for c in clips:
            print(c, flush=True)
    sys.exit(0)
except Exception:
    pass

# Fallback: pypdf embedded images
from pypdf import PdfReader
import io
reader = PdfReader(pdf)
idx = 0
for page in reader.pages:
    for img_obj in page.images:
        try:
            img = Image.open(io.BytesIO(img_obj.data)).convert("RGB")
            dest = os.path.join(out, f"img_{idx:03d}.jpg")
            img.save(dest, "JPEG", quality=85)
            idx += 1
            print(dest, flush=True)
        except Exception:
            pass
`);

    try {
      const result = execSync(`${python} "${scriptFile}"`, { timeout: 180000 }).toString().trim();
      result.split('\n').filter(f => f.trim()).forEach(f => extractedFiles.push(f.trim()));
    } catch (e: any) {
      fs.unlinkSync(tmpPdf);
      throw new Error('PDF extraction failed: ' + (e.stderr?.toString() || e.message));
    }

    fs.unlinkSync(tmpPdf);

    if (!extractedFiles.length) return { clippings: [], count: 0 };

    // Get starting page number
    const existing = await this.clippingModel
      .find({ newspaper: meta.newspaper, edition: meta.edition })
      .sort({ page: -1 }).limit(1).lean();
    let pageNum = existing.length ? (existing[0] as any).page + 1 : 1;

    const saved = [];
    for (const [i, srcPath] of extractedFiles.entries()) {
      const clipId = `${meta.newspaper}_${meta.edition}_p${pageNum}_${i + 1}`;
      const fileName = `${clipId}.jpg`;
      const destPath = path.join(this.publicImagesDir, fileName);

      fs.copyFileSync(srcPath, destPath);

      let ocrText = '';
      try {
        ocrText = execSync(
          `${python} -c "from PIL import Image; import pytesseract; print(pytesseract.image_to_string(Image.open('${destPath.replace(/\\/g, '/')}'), lang='tel'))"`,
          { timeout: 30000 }
        ).toString();
      } catch { /* OCR optional */ }

      const slugs = detectCategories(ocrText || clipId);
      const catIds = await this.resolveCategoryIds(slugs);

      const clipping = await this.clippingModel.create({
        clipId, file: fileName, url: `/images/${fileName}`,
        newspaper: meta.newspaper, edition: meta.edition,
        page: pageNum, index: i + 1,
        date: meta.date, district: meta.district, location: meta.location,
        headline: '', categories: catIds,
      });
      saved.push(clipping);
    }

    // Cleanup
    extractedFiles.forEach(f => { try { fs.unlinkSync(f); } catch {} });
    try { fs.rmdirSync(outDir); } catch {}

    return { clippings: saved, count: saved.length };
  }

  private async resolveCategoryIds(slugs: string[]): Promise<Types.ObjectId[]> {
    const cats = await this.categoryModel.find({ slug: { $in: slugs } }).lean();
    return (cats as any[]).map(c => c._id);
  }

  private findPython(): string {
    for (const p of ['python3', 'python', '/c/Python311/python', 'C:\\Python311\\python.exe']) {
      try { execSync(`${p} --version`, { timeout: 3000 }); return p; } catch {}
    }
    return 'python';
  }
}
