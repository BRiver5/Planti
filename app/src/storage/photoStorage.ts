import { Directory, File, Paths } from 'expo-file-system';
import * as Crypto from 'expo-crypto';

function plantsDirectory(): Directory {
  const dir = new Directory(Paths.document, 'plants');
  if (!dir.exists) {
    dir.create({ intermediates: true });
  }
  return dir;
}

export function savePlantPhoto(pickedUri: string): string {
  const dir = plantsDirectory();
  const source = new File(pickedUri);
  const dest = new File(dir, `${Crypto.randomUUID()}${source.extension || '.jpg'}`);
  source.copy(dest);
  return dest.uri;
}
