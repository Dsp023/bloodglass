export type Platform = 'Windows' | 'Linux' | 'macOS' | 'Wasm' | 'Mobile' | 'CLI';

export type TrustStatus = 'verified' | 'unverified';

export const PLATFORMS: readonly Platform[] = [
  'Windows',
  'Linux',
  'macOS',
  'Wasm',
  'Mobile',
  'CLI',
];

export interface ScrapedAsset {
  name: string;
  sizeLabel: string;
  sha256: string;
  url: string;
}

export interface ScrapedRelease {
  tag: string;
  name: string;
  publishedAt: string;
  prerelease: boolean;
  url: string;
  assets: ScrapedAsset[];
}

export interface IndexMeta {
  indexedAt: string;
  appCount: number;
  withReleasesCount: number;
  totalReleases: number;
}

export interface BloodApp {
  id: string;
  fullName: string;
  name: string;
  tagline: string;
  description: string;
  author: string;
  repoUrl: string;
  releaseUrl: string;
  stars: number;
  category: string;
  platforms: Platform[];
  trust: TrustStatus;
  version: string;
  compilerVersion: string;
  sha256: string;
  primaryAssetName: string;
  sizeLabel: string;
  updatedAt: string;
  featured?: boolean;
  emblemTone: 'crimson' | 'slate' | 'emerald' | 'amber' | 'cobalt' | 'plum';
  iconUrl: string;
  installCommand: string;
  releaseCount: number;
}

export function formatShortHash(hash: string): string {
  if (!hash) return 'no digest';
  return `${hash.slice(0, 8)}…${hash.slice(-6)}`;
}
