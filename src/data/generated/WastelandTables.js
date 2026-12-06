// 自动生成产物，请勿手改。唯一真源位于 content/data/*.csv（与 Unity 端共用）。
export const WASTELAND_DATA_TABLES = Object.freeze({
  "enemies": [
    {
      "id": 1001,
      "enemyDisplayName": "天启初级抹杀者",
      "maxHealth": 60,
      "attackPower": 18,
      "defencePower": 2,
      "detectionRadiusMeters": 14,
      "attackWindupSeconds": 0.65,
      "isBoss": false,
      "dropHighEntropyAlloy": 15
    },
    {
      "id": 1002,
      "enemyDisplayName": "钢牙猎犬",
      "maxHealth": 45,
      "attackPower": 14,
      "defencePower": 1,
      "detectionRadiusMeters": 16,
      "attackWindupSeconds": 0.5,
      "isBoss": false,
      "dropHighEntropyAlloy": 10
    },
    {
      "id": 1003,
      "enemyDisplayName": "辐射蟑螂",
      "maxHealth": 20,
      "attackPower": 8,
      "defencePower": 0,
      "detectionRadiusMeters": 9.5,
      "attackWindupSeconds": 0.45,
      "isBoss": false,
      "dropHighEntropyAlloy": 4
    },
    {
      "id": 1004,
      "enemyDisplayName": "MK-4轮式防御机器人",
      "maxHealth": 95,
      "attackPower": 20,
      "defencePower": 5,
      "detectionRadiusMeters": 11,
      "attackWindupSeconds": 0.75,
      "isBoss": false,
      "dropHighEntropyAlloy": 25
    },
    {
      "id": 2001,
      "enemyDisplayName": "白河断桥重型巡逻机",
      "maxHealth": 180,
      "attackPower": 28,
      "defencePower": 5,
      "detectionRadiusMeters": 18,
      "attackWindupSeconds": 0.85,
      "isBoss": true,
      "dropHighEntropyAlloy": 100
    }
  ],
  "scavengeNodes": [
    {
      "id": 3001,
      "lootDisplayName": "03号掩体应急补给箱",
      "highEntropyAlloyReward": 25,
      "flavorNote": "旧民防工程遗留的密封高熵合金片"
    },
    {
      "id": 3002,
      "lootDisplayName": "废车阵军用弹药箱",
      "highEntropyAlloyReward": 35,
      "flavorNote": "天启猎杀后残留的废墟物资"
    },
    {
      "id": 3003,
      "lootDisplayName": "青岩镇五金店工具箱",
      "highEntropyAlloyReward": 45,
      "flavorNote": "手搓工业所需的精密零件与合金块"
    },
    {
      "id": 3004,
      "lootDisplayName": "白河前哨补给箱",
      "highEntropyAlloyReward": 60,
      "flavorNote": "旧军事禁区前哨的紧急维修储备"
    }
  ],
  "lootRewards": [
    {
      "id": 101,
      "rarityTier": "COMMON",
      "rewardCategory": "ALLOY",
      "itemCode": "mat_alloy_shard",
      "displayName": "高熵合金微片",
      "weight": 35,
      "minQty": 5,
      "maxQty": 8,
      "alloyBonus": 6,
      "flavorNote": "从天启早期机械残骸剥离的零星合金碎屑"
    },
    {
      "id": 102,
      "rarityTier": "COMMON",
      "rewardCategory": "PARTS",
      "itemCode": "mat_scrap_parts",
      "displayName": "废金属与铜线零件",
      "weight": 30,
      "minQty": 2,
      "maxQty": 4,
      "alloyBonus": 0,
      "flavorNote": "用于工坊基础修复与铁板拼接的通用零件"
    },
    {
      "id": 103,
      "rarityTier": "COMMON",
      "rewardCategory": "MEDICAL",
      "itemCode": "item_grass_bread",
      "displayName": "变异牧草饼与粗绷带",
      "weight": 20,
      "minQty": 1,
      "maxQty": 2,
      "alloyBonus": 0,
      "flavorNote": "钢骨村自产干粮，食用回复 25 点生命"
    },
    {
      "id": 104,
      "rarityTier": "COMMON",
      "rewardCategory": "AMMO",
      "itemCode": "ammo_9mm",
      "displayName": "9mm 旧时代手枪弹",
      "weight": 15,
      "minQty": 4,
      "maxQty": 6,
      "alloyBonus": 0,
      "flavorNote": "适配 03 号掩体旧手枪的标准实弹"
    },
    {
      "id": 201,
      "rarityTier": "UNCOMMON",
      "rewardCategory": "ALLOY",
      "itemCode": "mat_alloy_block",
      "displayName": "高熵合金块",
      "weight": 30,
      "minQty": 12,
      "maxQty": 18,
      "alloyBonus": 15,
      "flavorNote": "硬度逾钢两倍的完整高熵块，强化武器核心货币"
    },
    {
      "id": 202,
      "rarityTier": "UNCOMMON",
      "rewardCategory": "PARTS",
      "itemCode": "mat_sic_scrap",
      "displayName": "碳化硅碎料与钢片",
      "weight": 25,
      "minQty": 2,
      "maxQty": 3,
      "alloyBonus": 0,
      "flavorNote": "奥森工坊强化武器与修补护甲的关键工业件"
    },
    {
      "id": 203,
      "rarityTier": "UNCOMMON",
      "rewardCategory": "MEDICAL",
      "itemCode": "item_med_herb_rad",
      "displayName": "止血药包与抗辐射药",
      "weight": 20,
      "minQty": 1,
      "maxQty": 2,
      "alloyBonus": 0,
      "flavorNote": "陈姐配伍止血粉剂或旧民防抗辐射胶囊，回复 50 HP"
    },
    {
      "id": 204,
      "rarityTier": "UNCOMMON",
      "rewardCategory": "AMMO",
      "itemCode": "item_grenade_ammo",
      "displayName": "旧时代手雷与弹匣",
      "weight": 15,
      "minQty": 1,
      "maxQty": 2,
      "alloyBonus": 0,
      "flavorNote": "破除 MK-4 正面重甲的实用战术爆破物资"
    },
    {
      "id": 205,
      "rarityTier": "UNCOMMON",
      "rewardCategory": "LORE",
      "itemCode": "lore_qingyan_note",
      "displayName": "青岩外围巡逻残页",
      "weight": 10,
      "minQty": 1,
      "maxQty": 1,
      "alloyBonus": 5,
      "flavorNote": "记录钢骨村通往青岩与白河断桥的天启猎犬巡逻规律"
    },
    {
      "id": 301,
      "rarityTier": "RARE",
      "rewardCategory": "ALLOY",
      "itemCode": "mat_alloy_ingot",
      "displayName": "高熵合金锭",
      "weight": 35,
      "minQty": 25,
      "maxQty": 35,
      "alloyBonus": 30,
      "flavorNote": "高密度军工合金锭，可直接支撑武器升阶或应急复活"
    },
    {
      "id": 302,
      "rarityTier": "RARE",
      "rewardCategory": "PARTS",
      "itemCode": "mat_servo_kit",
      "displayName": "精密机甲伺服套件",
      "weight": 25,
      "minQty": 1,
      "maxQty": 2,
      "alloyBonus": 0,
      "flavorNote": "东风-07 关节维护与肩挂改造必备的精密伺服组件"
    },
    {
      "id": 303,
      "rarityTier": "RARE",
      "rewardCategory": "MEDICAL",
      "itemCode": "item_mil_med_pack",
      "displayName": "军用急救包与手雷组",
      "weight": 20,
      "minQty": 1,
      "maxQty": 2,
      "alloyBonus": 0,
      "flavorNote": "满额回复生命并附带 2 枚旧时代军用破片手雷"
    },
    {
      "id": 304,
      "rarityTier": "RARE",
      "rewardCategory": "BLUEPRINT",
      "itemCode": "bp_machete_iron_armor",
      "displayName": "武器强化与铁板甲蓝图",
      "weight": 12,
      "minQty": 1,
      "maxQty": 1,
      "alloyBonus": 10,
      "flavorNote": "在 B02 工坊解锁林烈砍刀+1 与 E01 回收铁板护甲制作"
    },
    {
      "id": 305,
      "rarityTier": "RARE",
      "rewardCategory": "LORE",
      "itemCode": "lore_qmrt_brief",
      "displayName": "国家科学研究院 QMRT 残卷",
      "weight": 8,
      "minQty": 1,
      "maxQty": 1,
      "alloyBonus": 10,
      "flavorNote": "提及平川与蓉城节点档案的加密工程通告（合规正典碎片）"
    },
    {
      "id": 401,
      "rarityTier": "EPIC",
      "rewardCategory": "ALLOY",
      "itemCode": "mat_alloy_cache",
      "displayName": "高纯度高熵合金储备箱",
      "weight": 30,
      "minQty": 50,
      "maxQty": 65,
      "alloyBonus": 55,
      "flavorNote": "旧民防封存的高纯高熵储备，足以支撑机甲重装迭代"
    },
    {
      "id": 402,
      "rarityTier": "EPIC",
      "rewardCategory": "BLUEPRINT",
      "itemCode": "bp_df07_module",
      "displayName": "东风-07 外骨骼挂件蓝图",
      "weight": 30,
      "minQty": 1,
      "maxQty": 1,
      "alloyBonus": 15,
      "flavorNote": "在 B02 工坊解锁胸领甲/肩炮/Th-MSR 电池背匣外观与属性槽"
    },
    {
      "id": 403,
      "rarityTier": "EPIC",
      "rewardCategory": "LORE",
      "itemCode": "lore_tianqi_chip",
      "displayName": "天启早期侦察加密存储片",
      "weight": 20,
      "minQty": 1,
      "maxQty": 1,
      "alloyBonus": 20,
      "flavorNote": "高熵合金蚀刻片，记载天启重启青岩外环防线的绝密日志"
    },
    {
      "id": 404,
      "rarityTier": "EPIC",
      "rewardCategory": "MEDICAL",
      "itemCode": "item_tactical_kit",
      "displayName": "高危战备全套补给包",
      "weight": 20,
      "minQty": 1,
      "maxQty": 1,
      "alloyBonus": 10,
      "flavorNote": "含手雷×3、抗辐射药×3、精密伺服×2，专供攻坚白河断桥"
    }
  ]
});
