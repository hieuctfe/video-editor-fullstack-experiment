'use client';

export interface Asset {
  id: string;
  filename: string;
  type: 'image' | 'video' | 'audio';
  mimeType: string;
  size: number;
  bucketKey: string;
  width?: number;
  height?: number;
  duration?: number;
  status: 'pending' | 'processing' | 'ready' | 'error';
  transcodedKey?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Upload an asset file (image, video, audio)
 */
export async function uploadAsset(file: File): Promise<Asset> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/assets`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to upload asset');
  }

  return response.json();
}

/**
 * Get an asset by ID
 */
export async function getAsset(id: string): Promise<Asset> {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/assets/${id}`);

  if (!response.ok) {
    throw new Error('Failed to fetch asset');
  }

  return response.json();
}

/**
 * Get asset URL for preview/rendering
 * This would typically be a signed URL from S3
 */
export function getAssetUrl(asset: Asset): string {
  // For now, return a placeholder or local URL
  // In production, this would return a signed S3 URL
  return `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/assets/${asset.id}/file`;
}

/**
 * List all assets for the current user
 */
export async function listAssets(): Promise<Asset[]> {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/assets`);

  if (!response.ok) {
    throw new Error('Failed to fetch assets');
  }

  return response.json();
}
