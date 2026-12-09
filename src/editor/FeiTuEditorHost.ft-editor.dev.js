// FeiTuEditorHost.ft-editor.dev.js — 严格开发态按需挂载的 FTEditor 宿主桥接器（发包构建自动剥离，零残留）。
// 职责：
//   1. 仅当 URL 携带 ?ftEditor=1 / ?editor=1 或在 localhost 按下 F1 时动态加载 vendor/FTEngine/ft-editor/mountFtEditorIfDev.js；
//   2. 将钢骨村场景对象（含东大门 VILLAGE_EAST_GATE）、武器 Prefab（weapons.prefab.json）与东村口剧情（ch0_zhangyuan_arrival.story.json）双向同步至游戏运行期；
//   3. 将 Ctrl+S 保存路径精准映射到 content/data/scenes/steelbone_village.scene.json、content/data/prefabs/weapons.prefab.json 与 content/data/stories/ch0_zhangyuan_arrival.story.json。

import { mountFtEditorIfDev } from '../../vendor/FTEngine/ft-editor/mountFtEditorIfDev.js';
import {
  DEFAULT_STEELBONE_SCENE_CONFIG,
  DEFAULT_WEAPONS_PREFAB_CONFIG,
  DEFAULT_ZHANGYUAN_ARRIVAL_STORY,
} from '../data/WorldConfigLoader.js';

function buildEditorPrefabsFromWeaponsConfig(weaponsConfig) {
  const machete = weaponsConfig?.weapons?.weapon_scrap_machete || DEFAULT_WEAPONS_PREFAB_CONFIG.weapons.weapon_scrap_machete;
  const wrench = weaponsConfig?.weapons?.weapon_pipe_wrench || DEFAULT_WEAPONS_PREFAB_CONFIG.weapons.weapon_pipe_wrench;
  return [
    {
      id: 'weapon_scrap_machete',
      name: machete.name || '半熔废土砍刀（右手主武器）',
      category: 'prop',
      isPassThrough: true,
      visual: {
        glbUrl: machete.glbUrl || './assets/models/synty/weapon_machete.glb',
        proceduralFallback: { shape: 'scrap_machete', lengthMeters: 0.88 },
        offset: [...(machete.offset || [0.032, 0.075, -0.015])],
        rotationDeg: [...(machete.rotationDegrees || [180, 0, 0])],
        scale: [...(machete.scale || [1, 1, 1])],
        doubleSided: false,
        roughness: 0.52,
        metalness: 0.82,
        baseColorHex: '#8d99a8',
      },
      colliders: [{ type: 'box', offset: [0, 0, 0.38], size: [0.09, 0.22, 1.0] }],
      sockets: {
        Socket_Hand_R: {
          position: [...(machete.offset || [0.032, 0.075, -0.015])],
          rotationDeg: [...(machete.rotationDegrees || [180, 0, 0])],
        },
      },
    },
    {
      id: 'weapon_pipe_wrench',
      name: wrench.name || '重型红漆管钳（左手副武器）',
      category: 'prop',
      isPassThrough: true,
      visual: {
        glbUrl: wrench.glbUrl || './assets/models/synty/weapon_wrench.glb',
        proceduralFallback: { shape: 'pipe_wrench', lengthMeters: 0.65 },
        offset: [...(wrench.offset || [-0.032, 0.075, -0.015])],
        rotationDeg: [...(wrench.rotationDegrees || [0, 180, 0])],
        scale: [...(wrench.scale || [1, 1, 1])],
        doubleSided: false,
        roughness: 0.6,
        metalness: 0.75,
        baseColorHex: '#b94435',
      },
      colliders: [{ type: 'box', offset: [0, 0.03, 0.22], size: [0.08, 0.14, 0.88] }],
      sockets: {
        Socket_Hand_L: {
          position: [...(wrench.offset || [-0.032, 0.075, -0.015])],
          rotationDeg: [...(wrench.rotationDegrees || [0, 180, 0])],
        },
      },
    },
  ];
}

/**
 * 启动并挂载开发态 FTEditor（带实时 Three.js 场景/武器回写与目标文件精确映射）。
 */
export async function bootstrapFeiTuEditorDevHost({
  simulation,
  sceneRenderer,
  configs,
  autoOpen = true,
} = {}) {
  const sceneCfg = structuredClone(configs?.sceneConfig || DEFAULT_STEELBONE_SCENE_CONFIG);
  const weaponsCfg = structuredClone(configs?.weaponsConfig || DEFAULT_WEAPONS_PREFAB_CONFIG);
  const storiesList = Array.isArray(configs?.stories) && configs.stories.length > 0
    ? structuredClone(configs.stories)
    : [structuredClone(DEFAULT_ZHANGYUAN_ARRIVAL_STORY)];

  const sceneObjects =
    Array.isArray(sceneCfg.objects) && sceneCfg.objects.length > 0
      ? structuredClone(sceneCfg.objects)
      : [
          {
            id: 'VILLAGE_EAST_GATE',
            name: '东村口钢筋隔离大门',
            category: 'building',
            visible: true,
            locked: false,
            pivotBottom: true,
            size: [1.28, 4.4, 9.0],
            transform: {
              position: [...(sceneCfg.eastExitGate?.position || [92.5, 0, 26.0])],
              rotationDeg: [...(sceneCfg.eastExitGate?.rotationDegrees || [0, 0, 0])],
              scale: [...(sceneCfg.eastExitGate?.scale || [1.0, 0.88, 1.8])],
            },
            material: { baseColorHex: '#6b5442', roughness: 0.72, metalness: 0.45, doubleSided: false },
            colliders: [{ type: 'box', offset: [0, 2.1, 0], size: [1.4, 4.2, 9.0] }],
          },
        ];

  const prefabs = buildEditorPrefabsFromWeaponsConfig(weaponsCfg);

  // 定制 fetchImpl：把 FTEditor 通用默认保存路径无损映射为本项目规范配置文件，且实时同步内存配置
  const mappedSaveFetch = async (url, init = {}) => {
    if (url === '/__ft-editor/save' && init?.body) {
      try {
        const payload = JSON.parse(String(init.body));
        if (payload.kind === 'scene') {
          payload.path = 'content/data/scenes/steelbone_village.scene.json';
          const parsedScene = typeof payload.content === 'string' ? JSON.parse(payload.content) : payload.content;
          const gateObj = (parsedScene.objects || []).find((o) => o.id === 'VILLAGE_EAST_GATE');
          const mergedScene = {
            ...sceneCfg,
            objects: parsedScene.objects || sceneObjects,
            eastExitGate: gateObj
              ? {
                  ...(sceneCfg.eastExitGate || {}),
                  id: 'VILLAGE_EAST_GATE',
                  position: [...gateObj.transform.position],
                  rotationDegrees: [...gateObj.transform.rotationDeg],
                  scale: [...gateObj.transform.scale],
                }
              : sceneCfg.eastExitGate,
          };
          payload.content = JSON.stringify(mergedScene, null, 2);
          sceneRenderer?.applySceneConfig?.(mergedScene);
        } else if (payload.kind === 'prefab') {
          const parsedPrefab = typeof payload.content === 'string' ? JSON.parse(payload.content) : payload.content;
          if (parsedPrefab?.id && weaponsCfg.weapons?.[parsedPrefab.id]) {
            const targetWeapon = weaponsCfg.weapons[parsedPrefab.id];
            targetWeapon.offset = [...(parsedPrefab.visual?.offset || targetWeapon.offset)];
            targetWeapon.rotationDegrees = [...(parsedPrefab.visual?.rotationDeg || targetWeapon.rotationDegrees)];
            targetWeapon.scale = [...(parsedPrefab.visual?.scale || targetWeapon.scale)];
            payload.path = 'content/data/prefabs/weapons.prefab.json';
            payload.content = JSON.stringify(weaponsCfg, null, 2);
            sceneRenderer?.applyWeaponPrefabConfig?.(weaponsCfg);
          }
        }
        init = { ...init, body: JSON.stringify(payload) };
      } catch {
        // 解析失败时原样转发由服务端返回明确错误
      }
    }
    return globalThis.fetch(url, init);
  };

  const handle = mountFtEditorIfDev({
    autoOpen,
    silentOnMissingModule: true,
    getContext: () => ({
      sceneObjects,
      prefabs,
      stories: storiesList,
      saveBridgeOptions: {
        endpoint: '/__ft-editor/save',
        fetchImpl: mappedSaveFetch,
      },
      onObjectMutated(mutatedObj) {
        if (!mutatedObj) return;
        if (mutatedObj.id === 'VILLAGE_EAST_GATE') {
          sceneRenderer?.updateEastExitGateTransform?.({
            position: mutatedObj.transform?.position,
            rotationDegrees: mutatedObj.transform?.rotationDeg,
            scale: mutatedObj.transform?.scale,
          });
        } else if (typeof mutatedObj.id === 'string' && mutatedObj.id.startsWith('PERIM_')) {
          sceneRenderer?.updatePerimeterSegmentTransform?.(
            mutatedObj.id,
            {
              position: mutatedObj.transform?.position,
              rotationDegrees: mutatedObj.transform?.rotationDeg,
              scale: mutatedObj.transform?.scale,
            },
            mutatedObj.size
          );
        }
      },
    }),
  });

  if (autoOpen) {
    await handle.mountNow();
    // 默认聚焦选中东大门（VILLAGE_EAST_GATE），方便进 Scene 视图直调微调
    globalThis.__ftEditor?.selectById?.('VILLAGE_EAST_GATE');
    globalThis.__ftEditor?.focusSelected?.(true);
  }
  return handle;
}
