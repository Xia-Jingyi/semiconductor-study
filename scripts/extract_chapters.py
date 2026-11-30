import json
import re
from pathlib import Path
import pymupdf

PDF_PATH = Path(r"D:\Netease\GameViewer\Download\ICF-SaT-plummer-griffin.pdf")
OUT_DIR = Path(r"D:\Semiconductor-Study\raw")
CHAPTERS_DIR = OUT_DIR / "chapters"
CHAPTERS_DIR.mkdir(parents=True, exist_ok=True)

HEADER_PATTERNS = [
    re.compile(r'^\s*[“"]Integrated Circuit Fabrication: Science and Technology[”"],\s*©\s*Plummer\s*&\s*Griffin\s*2022\s*$'),
    re.compile(r'^\s*Not for distribution\..*$'),
]


def clean_page_text(text: str) -> str:
    lines = text.splitlines()
    cleaned = []
    for line in lines:
        if any(p.match(line) for p in HEADER_PATTERNS):
            continue
        cleaned.append(line)
    return "\n".join(cleaned).strip()


def main():
    doc = pymupdf.open(str(PDF_PATH))
    total_pages = len(doc)

    # Save raw TOC (PDF pages 2..9 -> 0-indexed 1..8)
    toc_pages = []
    for p in range(1, 9):
        toc_pages.append(f"=== PDF PAGE {p + 1} ===\n" + clean_page_text(doc[p].get_text("text")))
    (OUT_DIR / "toc.txt").write_text("\n\n".join(toc_pages), encoding="utf-8")

    # Find chapter start pages (0-indexed)
    chapter_starts = []
    ch_regex = re.compile(r"CHAPTER\s+(\d+)\s*:\s*([^\n]+)", re.IGNORECASE)
    for idx in range(10, total_pages):
        txt = clean_page_text(doc[idx].get_text("text"))
        first_chunk = txt[:600]
        m = ch_regex.search(first_chunk)
        if m:
            ch_num = int(m.group(1))
            if not any(c["chapter"] == ch_num for c in chapter_starts):
                # Also grab next line if title wraps
                lines = [l.strip() for l in first_chunk.splitlines() if l.strip()]
                title = m.group(2).strip()
                chapter_starts.append({
                    "chapter": ch_num,
                    "title_raw": title,
                    "pdf_start": idx + 1,  # 1-indexed
                })

    chapter_starts.sort(key=lambda x: x["chapter"])

    manifest = []
    for i, ch in enumerate(chapter_starts):
        pdf_start = ch["pdf_start"]
        pdf_end = chapter_starts[i + 1]["pdf_start"] - 1 if i + 1 < len(chapter_starts) else total_pages
        book_start = pdf_start - 12
        book_end = pdf_end - 12

        chunks = []
        for p in range(pdf_start - 1, pdf_end):
            book_p = p + 1 - 12
            page_txt = clean_page_text(doc[p].get_text("text"))
            chunks.append(f"\n--- [Book Page {book_p} | PDF Page {p + 1}] ---\n{page_txt}")

        full_text = "\n".join(chunks).strip() + "\n"
        filename = f"ch{ch['chapter']:02d}.txt"
        out_file = CHAPTERS_DIR / filename
        out_file.write_text(full_text, encoding="utf-8")

        entry = {
            "chapter": ch["chapter"],
            "id": f"ch{ch['chapter']:02d}",
            "title_raw": ch["title_raw"],
            "file": str(out_file),
            "pdf_pages": [pdf_start, pdf_end],
            "book_pages": [book_start, book_end],
            "page_count": pdf_end - pdf_start + 1,
            "chars": len(full_text),
        }
        manifest.append(entry)
        print(f"ch{ch['chapter']:02d}: pdf p.{pdf_start}-{pdf_end} (book p.{book_start}-{book_end}, {entry['page_count']}p, {entry['chars']} chars) | {ch['title_raw']}")

    (CHAPTERS_DIR / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nDone! Extracted {len(manifest)} chapters from {total_pages} pages.")


if __name__ == "__main__":
    main()
