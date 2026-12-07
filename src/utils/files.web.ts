export type PickedFile = { name: string; text: string };

export function pickTextFile(mimeTypes: string[]): Promise<PickedFile | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = [...mimeTypes, '.ics', '.json'].join(',');
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }
      file
        .text()
        .then((text) => resolve({ name: file.name, text }))
        .catch(reject);
    };
    input.oncancel = () => resolve(null);
    input.click();
  });
}

export async function saveTextFile(
  content: string,
  fileName: string,
  mimeType: string,
): Promise<'shared' | 'unavailable'> {
  const url = URL.createObjectURL(new Blob([content], { type: `${mimeType};charset=utf-8` }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'shared';
}
