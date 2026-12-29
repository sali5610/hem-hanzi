// Shared frozen import registry: browser and Worker use identical descriptors.
import { buildIdentityRegistry } from './storage-model-v2.mjs';
import { LEGACY_CARD_DESCRIPTORS, LEGACY_RADICALS, LEGACY_RADICAL_FORMS } from './storage-legacy-catalog.mjs';
const COURSE_DESCRIPTORS=[];
export function legacyIdentityRegistry(descriptors=COURSE_DESCRIPTORS){
 return buildIdentityRegistry([
  ...LEGACY_CARD_DESCRIPTORS.map(([senseId,h,kind,legacyAlias])=>({senseId,h,kind,legacyAlias,hsk:true})),
  ...descriptors.map(([senseId,h,kind])=>({senseId,h,kind,hsk:true})),
  ...LEGACY_RADICALS.map(h=>({h,senseId:'radical-'+h,kind:'radical',radical:true,hsk:true}))
 ],LEGACY_RADICAL_FORMS);
}
