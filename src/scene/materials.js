import { MeshStandardMaterial } from 'three';

export const mat = (color, options) => new MeshStandardMaterial({ color, roughness: 0.85, ...options });

export const M = {
  muted:mat('#b2bdb7'),
  wall: mat('#F6EFE0'), brick: mat('#C8694A'), roof: mat('#8E3F2D'), stone: mat('#DCD3C1'), ink: mat('#2B3048'),
  grass: mat('#8DB27E'), soil: mat('#7C6048'), road: mat('#E6D9BC'), leaf: mat('#4F8757'), leaf2: mat('#6A9C58'),
  trunk: mat('#6F5139'), glass: mat('#6D87A8', { roughness: 0.4, emissive: '#FFCF73', emissiveIntensity: 0 }), teal: mat('#2E7F86'), red: mat('#C9402F'),
  violet: mat('#7463D6'), paper: mat('#FFFFFF'), sheetGreen: mat('#1F7A4D'),
  cross: mat('#1F8F55'), office: mat('#C3CFDD'),
  amber: mat('#F2A93B', { emissive: '#F2A93B', emissiveIntensity: 0.35 }),
  noticeFlap: mat('#5F4DC4'), stripeBlue: mat('#2B7FD6'),
  dial: mat('#FFFFFF', { emissive: '#FFF0C9', emissiveIntensity: 0 }), closed: mat('#8B8F96'),
  phoneOff: mat('#5C7391', { roughness: 0.4 }),
  delivered: mat('#2FC68A', { emissive: '#2FC68A', emissiveIntensity: 0.85 }),
  waiting: mat('#F2A93B', { emissive: '#F2A93B', emissiveIntensity: 0.85 }),
  inbox: mat('#8B7AE8', { emissive: '#8B7AE8', emissiveIntensity: 0.85 }),
  updated: mat('#2B7FD6', { emissive: '#2B7FD6', emissiveIntensity: 0.85 }),
};
