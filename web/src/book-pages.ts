// References refer to printed pages of the September 2023 PDF.
export function citesPage(reference: string, page: number) {
  const pages = reference.replace(/（[^）]*）/g, '')
  return Array.from(pages.matchAll(/(\d+)(?:\s*[–—-]\s*(\d+))?/g))
    .some(([, start, end]) => page >= Number(start) && page <= Number(end ?? start))
}
