import { toPng } from 'html-to-image';
import html2canvas from 'html2canvas';

let isGenerating = false;

const waitForElementImages = async (element) => {
  if (!element) return;
  try {
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      await document.fonts.ready;
    }
  } catch {}

  const imgs = Array.from(element.querySelectorAll('img'));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete && img.naturalWidth > 0) {
        return typeof img.decode === 'function' ? img.decode().catch(() => {}) : Promise.resolve();
      }
      return new Promise((resolve) => {
        const done = () => resolve();
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
        setTimeout(done, 2500);
      });
    })
  );
};

export const downloadEntryPassAsImage = async (
  elementOrId,
  passId = 'Entry_Pass',
  fileSuffix = 'Entry_Pass'
) => {
  if (isGenerating) {
    console.warn('Pass generation already in progress...');
    return false;
  }
  isGenerating = true;

  try {
    const element =
      typeof elementOrId === 'string'
        ? document.getElementById(elementOrId)
        : elementOrId;

    if (!element) {
      throw new Error('Pass element not found');
    }

    await waitForElementImages(element);

    let dataUrl = null;

    try {
      dataUrl = await toPng(element, {
        pixelRatio: 2.5,
        backgroundColor: '#ffffff',
        cacheBust: true,
        quality: 1,
        style: {
          transform: 'none',
          margin: '0 auto',
        },
      });
    } catch (toImageError) {
      console.warn('html-to-image failed, falling back to html2canvas:', toImageError);
    }

    if (!dataUrl) {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        scrollX: 0,
        scrollY: 0,
      });
      dataUrl = canvas.toDataURL('image/png');
    }

    if (!dataUrl) {
      throw new Error('Could not generate pass image data');
    }

    const cleanId = String(passId || fileSuffix).replace(/[^a-zA-Z0-9_-]/g, '_');
    const cleanSuffix = String(fileSuffix || 'Pass').replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `${cleanId}_${cleanSuffix}.png`;

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return true;
  } finally {
    isGenerating = false;
  }
};

export const downloadSevaPassAsImage = async (elementOrId, booking) => {
  const passId = booking?.bookingId || booking?.refId || 'Seva_Pass';
  const suffix =
    booking?.bookingType === 'DEVOTEE_CONTRIBUTION' ? 'Contribution_Pass' : 'Seva_Pass';
  return downloadEntryPassAsImage(elementOrId, passId, suffix);
};

export const printEntryPass = () => {
  window.print();
};
