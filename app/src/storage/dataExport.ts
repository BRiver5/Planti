import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export async function shareJsonExport(data: unknown): Promise<void> {
  const file = new File(Paths.cache, `planti-export-${Date.now()}.json`);
  file.create();
  file.write(JSON.stringify(data, null, 2));

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Export Planti data' });
  }
}
