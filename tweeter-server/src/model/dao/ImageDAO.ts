// AI-assisted: see AI-ATTRIBUTION.md

export interface ImageDAO {
  // Stores the image and returns the public URL it can be loaded from.
  putImage(fileName: string, imageBase64: string, contentType: string): Promise<string>;
}
