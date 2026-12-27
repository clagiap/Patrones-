export function readImageFile(file: File): Promise<{ src: string; width: number; height: number; name: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const src = reader.result as string;
      const img = new Image();
      img.onload = () => {
        resolve({
          src,
          width: img.naturalWidth || 1200,
          height: img.naturalHeight || 1200,
          name: file.name.replace(/\.[^.]+$/, ''),
        });
      };
      img.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
      img.src = src;
    };
    reader.onerror = () => reject(new Error('Error al abrir el archivo.'));
    reader.readAsDataURL(file);
  });
}

export function sanitizeFileName(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'patron-moldia'
  );
}
