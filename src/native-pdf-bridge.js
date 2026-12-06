import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { FileOpener } from '@capacitor-community/file-opener';
import { Share } from '@capacitor/share';

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      resolve(result.substring(result.indexOf(',') + 1));
    };
    reader.onerror = () => reject(reader.error || new Error('تعذرت قراءة ملف PDF'));
    reader.readAsDataURL(blob);
  });
}

async function savePdf(blob, fileName) {
  const data = await blobToBase64(blob);
  return Filesystem.writeFile({
    path: `pdf/${fileName || `document-${Date.now()}.pdf`}`,
    data,
    directory: Directory.Cache,
    recursive: true,
  });
}

window.Capacitor = Capacitor;

window.NativePdfBridge = {
  async openPdf(blob, fileName) {
    const saved = await savePdf(blob, fileName);
    await FileOpener.open({
      filePath: saved.uri,
      contentType: 'application/pdf',
      openWithDefault: true,
    });
  },
  async sharePdf(blob, fileName, title) {
    const saved = await savePdf(blob, fileName);
    await Share.share({
      title: title || fileName || 'ملف PDF',
      files: [saved.uri],
      dialogTitle: 'مشاركة ملف PDF',
    });
  },
};
