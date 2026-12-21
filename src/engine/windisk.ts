// Volumi e dischi fisici di un PC Windows simulato: C: viene da os.disk, il resto da os.maint.
// Senza dipendenze, così lo usano sia i cmdlet (pwsh.ts) sia i programmi (winmaint.ts).

import type { WinPhysDisk, WinVolume } from './winmaint';
import type { WinOs } from './winos';

export function volumesOfOs(os: WinOs): WinVolume[] {
  const c: WinVolume = { letter: 'C', label: os.disk.label, fs: 'NTFS', type: 'Fixed', sizeGb: os.disk.totalGb, freeGb: os.disk.freeGb, disk: 0 };
  return [c, ...(os.maint?.volumes ?? [])];
}

/** I dischi fisici: se il PC non li descrive, un SSD solo. */
export function disksOfOs(os: WinOs): WinPhysDisk[] {
  const m = (os.maint ??= {});
  if (!m.disks) {
    const d = os.devices?.find((x) => x.cls === 'DiskDrive');
    m.disks = [{ n: 0, name: d?.name ?? 'NVMe SSD 512GB', media: 'SSD', bus: 'NVMe', sizeGb: os.disk.totalGb, style: 'GPT' }];
  }
  return m.disks;
}
