import { promises as fs } from 'fs';
import path from 'path';
import type { StorageFunction } from './storage-types.js';
import { yjsToDocxBlob, docxToYjsBytes } from './docx-conversion.js';

const DOCX_STORAGE_DIR = path.join(process.cwd(), 'docx-storage');


export const saveToDisk: StorageFunction = async (id: string, file?: Uint8Array) => {
  if (!file) return false;
  
  console.log("Writing docx to disk...");
  try {
    // Ensure storage directory exists
    await fs.mkdir(DOCX_STORAGE_DIR, { recursive: true });
    
    // Save DOCX file to disk
    const filePath = path.join(DOCX_STORAGE_DIR, `${id}.docx`);
    await fs.writeFile(filePath, file);
    
    console.log(`DOCX saved to disk: ${filePath}`);
    return true; // Return success
  } catch (error) {
    console.error('Error saving DOCX to disk:', error);
    return false;
  }
};

export const loadFromDisk: StorageFunction = async (id: string) => {
  try {
    const filePath = path.join(DOCX_STORAGE_DIR, `${id}.docx`);
    const docxBytes = await fs.readFile(filePath);
    return docxBytes;
  } catch (error) {
    console.error('Error loading DOCX from disk:', error);
    return null;
  }
};

