// OutlinerCategoryTagger.js — 决策 #100 FTEditor Outliner 9 大标准分类自动标注器（<= 140L，零 DOM）。
// 严格对齐 FTEngine v0.6.6.0 OutlinerCategoryClassifier 的 9 大标准分类 key：
//   characters / buildings_terrain / props / lighting / cameras / vfx / ui_labels / colliders_ai / other

export const FT_OUTLINER_CATEGORY_KEYS = Object.freeze([
  'characters',
  'buildings_terrain',
  'props',
  'lighting',
  'cameras',
  'vfx',
  'ui_labels',
  'colliders_ai',
  'other',
]);

const VALID_KEYS = new Set(FT_OUTLINER_CATEGORY_KEYS);

/**
 * 为节点显式写入 userData.ftOutlinerCategory（合法性防呆）。
 */
export function tagOutlinerCategory(node, categoryKey) {
  if (!node || typeof node !== 'object') return false;
  const key = String(categoryKey || '').trim().toLowerCase();
  if (!VALID_KEYS.has(key)) return false;
  if (!node.userData || typeof node.userData !== 'object') node.userData = {};
  node.userData.ftOutlinerCategory = key;
  return true;
}

/**
 * 基于 FeiTuGameWorld 业务命名与结构约定推断最精准的 9 大 Outliner 分类。
 */
export function inferFeiTuOutlinerCategory(node) {
  if (!node || typeof node !== 'object') return 'other';
  const ud = node.userData || {};
  const existing = String(ud.ftOutlinerCategory || '').trim().toLowerCase();
  if (VALID_KEYS.has(existing)) return existing;

  const rawName = String(node.name || '');
  const hay = rawName.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_\-.]+/g, ' ').toLowerCase();

  if (node.isCamera || /\b(camera|camrig|viewport|optics)\b/.test(hay)) return 'cameras';
  if (node.isLight || ud.isSkyDome || ud.isCloudVolume || ud.isFogVolume || /\b(light|sun|hemi|sky|cloud|fog|probe|lantern|lamp|beam|shaft|ibl)\b/.test(hay)) {
    return 'lighting';
  }
  if (ud.isSdfText || /\b(sdf|sign|label|nameplate|overhead|hud|beacon|compass)\b/.test(hay)) return 'ui_labels';
  if (ud.physicsColliderId || ud.physicsCollider || ud.isTriggerVolume || /\b(collider|trigger|navmesh|waypoint|spawn|ai debug|gizmo|danger ring|lock ring)\b/.test(hay)) {
    return 'colliders_ai';
  }
  if (node.isPoints || /\b(vfx|particle|spark|slash|smoke|dust|mote|trail|splash|ripple|scan|flame|fire|shockwave)\b/.test(hay)) {
    return 'vfx';
  }
  if (node.isSkinnedMesh || ud.ftAnimTexture || ud.ftAnimComponent || /\b(hero|linchuan|player|npc|villager|enemy|boss|rat|hound|mech|roach|character|gpuvat)\b/.test(hay)) {
    return 'characters';
  }
  if (ud.isBuilding || ud.isGroundPlane || ud.isTerrain || /\b(building|house|wall|roof|floor|ground|terrain|cliff|tower|bunker|clinic|workshop|bridge|basement|road|village|b0[1-5]|h[01]\d|perim|horizon)\b/.test(hay)) {
    return 'buildings_terrain';
  }
  if (/\b(prop|crate|box|barrel|door|ladder|rock|stone|rubble|tree|grass|foliage|bench|desk|bed|shelf|loot|pickup|well|stove|grave|fence|gate|dummy|scavenge|scene kit|stairs|furniture)\b/.test(hay)) {
    return 'props';
  }
  return 'other';
}

/**
 * 批量扫描场景树，为全部主要业务节点打上清晰的 userData.ftOutlinerCategory 标签，并返回各分类统计。
 */
export function applySceneOutlinerCategories(sceneRoot) {
  const counts = {};
  for (const k of FT_OUTLINER_CATEGORY_KEYS) counts[k] = 0;
  if (!sceneRoot || typeof sceneRoot.traverse !== 'function') return counts;

  sceneRoot.traverse((node) => {
    if (!node || node === sceneRoot || node.userData?.ftEditorHelper === true) return;
    const cat = inferFeiTuOutlinerCategory(node);
    tagOutlinerCategory(node, cat);
    counts[cat] = (counts[cat] || 0) + 1;
  });
  return counts;
}
