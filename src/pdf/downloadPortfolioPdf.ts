import { createElement, type ReactElement } from 'react';
import { pdf, type DocumentProps } from '@react-pdf/renderer';
import { PORTFOLIO_PDF_FILENAME } from '../data/portfolio';
import type { PortfolioContent } from '../types/content';
import {
  PortfolioDocument,
  registerPortfolioFonts,
  type PdfAssets,
} from './PortfolioDocument';

import manropeRegular from '../assets/fonts/Manrope-400.ttf';
import manropeSemibold from '../assets/fonts/Manrope-600.ttf';
import manropeBold from '../assets/fonts/Manrope-700.ttf';

// Fallback bundled screenshots for the built-in 8-page PDF layout
import hub01 from '../assets/images/hub-01-dashboard.jpg';
import hub02 from '../assets/images/hub-02-leads-pipeline.jpg';
import hub04 from '../assets/images/hub-04-onboarding-tracker.jpg';
import hub06 from '../assets/images/hub-06-delivery-timeline.png';
import hub07 from '../assets/images/hub-07-automation-due-date.png';
import hub08 from '../assets/images/hub-08-automation-reminder.png';
import hub09 from '../assets/images/hub-09-sop-library.jpg';

import nexus01 from '../assets/images/nexus-01-dashboard.jpg';
import nexus02 from '../assets/images/nexus-02-workload.jpg';
import nexus07 from '../assets/images/nexus-07-product-backlog.jpg';
import nexus08 from '../assets/images/nexus-08-sprint-board.jpg';
import nexus09 from '../assets/images/nexus-09-dependency.jpg';

function toAbsoluteUrl(src: string): string {
  if (!src) return '';
  if (/^https?:|^data:/.test(src)) return src;
  return new URL(src, window.location.origin).href;
}

async function rasterizeImageToPng(
  srcUrl: string,
  size = 160
): Promise<string | null> {
  if (!srcUrl) return null;
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.clearRect(0, 0, size, size);
        const w = img.naturalWidth || size;
        const h = img.naturalHeight || size;
        const scale = Math.min(size / w, size / h);
        const dw = w * scale;
        const dh = h * scale;
        ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = toAbsoluteUrl(srcUrl);
  });
}

async function prepareAssets(content?: PortfolioContent): Promise<PdfAssets> {
  const tools = content?.tools ?? [];
  const toolLogos = await Promise.all(
    tools.map(async (tool) => {
      const pngDataUrl = await rasterizeImageToPng(tool.logoUrl, 160);
      return {
        name: tool.name,
        src: pngDataUrl,
        initials: tool.fallbackInitials,
        color: tool.color,
      };
    })
  );

  const heroSrc = content?.profile.heroImageUrl ?? '';
  return {
    heroImage: toAbsoluteUrl(heroSrc),
    toolLogos,
    hub01,
    hub02,
    hub04,
    hub06,
    hub07,
    hub08,
    hub09,
    nexus01,
    nexus02,
    nexus07,
    nexus08,
    nexus09,
  };
}

export async function downloadPortfolioPdf(content?: PortfolioContent): Promise<void> {
  registerPortfolioFonts({
    regular: manropeRegular,
    semibold: manropeSemibold,
    bold: manropeBold,
  });
  const assets = await prepareAssets(content);
  const doc = createElement(PortfolioDocument, {
    assets,
    liveContent: content,
  }) as unknown as ReactElement<DocumentProps>;
  const blob = await pdf(doc).toBlob();

  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = PORTFOLIO_PDF_FILENAME;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
}
