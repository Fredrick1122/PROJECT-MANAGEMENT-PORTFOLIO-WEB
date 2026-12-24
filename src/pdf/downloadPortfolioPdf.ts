import { createElement, type ReactElement } from 'react';
import { pdf, type DocumentProps } from '@react-pdf/renderer';
import {
  PROFILE,
  TOOL_ITEMS,
  PORTFOLIO_PDF_FILENAME,
} from '../data/portfolio';
import {
  PortfolioDocument,
  registerPortfolioFonts,
  type PdfAssets,
} from './PortfolioDocument';

import manropeRegular from '../assets/fonts/Manrope-400.ttf';
import manropeSemibold from '../assets/fonts/Manrope-600.ttf';
import manropeBold from '../assets/fonts/Manrope-700.ttf';

// Direct static ES imports of raster screenshots used in the PDF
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

/**
 * Converts any SVG or PNG logo URL to a crisp raster PNG data URL so
 * @react-pdf/renderer renders official brand logos cleanly in color.
 */
async function rasterizeImageToPng(
  srcUrl: string,
  size = 160
): Promise<string | null> {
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
        const dx = (size - dw) / 2;
        const dy = (size - dh) / 2;
        ctx.drawImage(img, dx, dy, dw, dh);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = srcUrl;
  });
}

async function prepareAssets(): Promise<PdfAssets> {
  const toolLogos = await Promise.all(
    TOOL_ITEMS.map(async (tool) => {
      const pngDataUrl = await rasterizeImageToPng(tool.logo, 160);
      return {
        name: tool.name,
        src: pngDataUrl,
        initials: tool.fallbackInitials,
        color: tool.color,
      };
    })
  );

  return {
    heroImage: PROFILE.heroImage,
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

export async function downloadPortfolioPdf(): Promise<void> {
  registerPortfolioFonts({
    regular: manropeRegular,
    semibold: manropeSemibold,
    bold: manropeBold,
  });
  const assets = await prepareAssets();
  const doc = createElement(PortfolioDocument, { assets }) as unknown as ReactElement<DocumentProps>;
  const blob = await pdf(doc).toBlob();

  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = PORTFOLIO_PDF_FILENAME;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Release object URL after download starts
  setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
}
