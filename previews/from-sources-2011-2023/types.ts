export type AssetVerificationStatus =
  | 'PENDING_ASSET_VERIFICATION'
  | 'VERIFIED';

export type C2PAVerificationStatus =
  | 'UNVERIFIED'
  | 'VERIFIED_CRYPTOGRAPHICALLY'
  | 'NOT_PRESENT';

/** Provenance fields stay nullable until directly supplied or verified. */
export interface AssetProvenance {
  sourceUrl: string | null;
  sha256: string | null;
  photographer: string | null;
  usageRights: string | null;
  /** Date the photograph was taken; distinct from its publication date. */
  photoDate: string | null;
  /** Date the asset or source was published. */
  publicationDate: string | null;
  /** VERIFIED_CRYPTOGRAPHICALLY is allowed only after cryptographic confirmation. */
  c2paStatus: C2PAVerificationStatus;
}

export interface EvidenceItem {
  id: string;
  titleKey: string;
  descriptionKey: string;
  world: string;
  category: string;
  year: number | null;
  verificationStatus: AssetVerificationStatus;
  assetProvenance: AssetProvenance;
}
