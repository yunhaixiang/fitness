/* Plan 2: historical recipe with shared interactive rendering. */
(function () {
 const definition = {
  "nodes": [
    {
      "id": "oven-heat-start",
      "label": [
        "开始预热烤箱",
        "Start Preheating Oven"
      ],
      "note": [
        "",
        ""
      ],
      "group": "oven",
      "before": [],
      "link": "#cook-oven-heat-start",
      "minutes": 1,
      "instant": true,
      "backgroundStart": true
    },
    {
      "id": "prep-potato",
      "label": [
        "备土豆",
        "Prepare Potatoes"
      ],
      "note": [
        "",
        ""
      ],
      "group": "prep",
      "before": [],
      "link": "#cook-prep-potato",
      "minutes": 3,
      "displayGroup": "oven"
    },
    {
      "id": "prep-chicken",
      "label": [
        "备鸡大腿肉",
        "Prepare Chicken Thighs"
      ],
      "note": [
        "",
        ""
      ],
      "group": "prep",
      "before": [],
      "link": "#cook-prep-chicken",
      "minutes": 3,
      "displayGroup": "oven"
    },
    {
      "id": "prep-ribs",
      "label": [
        "备排骨",
        "Prepare Ribs"
      ],
      "note": [
        "",
        ""
      ],
      "group": "prep",
      "before": [],
      "link": "#cook-prep-ribs",
      "minutes": 3,
      "displayGroup": "oven"
    },
    {
      "id": "oven-heat",
      "label": [
        "确认烤箱预热完成",
        "Confirm Oven Is Preheated"
      ],
      "note": [
        "",
        ""
      ],
      "group": "oven",
      "before": [
        "oven-heat-start"
      ],
      "link": "#cook-oven-heat",
      "minutes": 15,
      "confirmation": true
    },
    {
      "id": "potato-start",
      "label": [
        "放入土豆",
        "Load Potatoes"
      ],
      "note": [
        "放好并启动后勾选",
        "Check after loading and starting"
      ],
      "group": "oven",
      "before": [
        "oven-heat",
        "prep-potato"
      ],
      "link": "#cook-potato-start",
      "minutes": 1,
      "instant": true,
      "durationHint": 40
    },
    {
      "id": "potato",
      "label": [
        "确认土豆熟透、取出",
        "Check and Remove Potatoes"
      ],
      "note": [
        "按熟度确认；等待期间可做其他任务",
        "Confirm doneness; other tasks can be done while waiting"
      ],
      "group": "oven",
      "before": [
        "potato-start"
      ],
      "link": "#cook-potato",
      "minutes": 40,
      "confirmation": true,
      "waitFor": "potato-start",
      "waitKind": "food"
    },
    {
      "id": "chicken-start",
      "label": [
        "放入鸡大腿肉",
        "Load Chicken Thighs"
      ],
      "note": [
        "放好并启动后勾选",
        "Check after loading and starting"
      ],
      "group": "oven",
      "before": [
        "oven-heat",
        "prep-chicken"
      ],
      "link": "#cook-chicken-start",
      "minutes": 1,
      "instant": true,
      "durationHint": 27
    },
    {
      "id": "chicken",
      "label": [
        "确认鸡大腿肉熟透、取出",
        "Check and Remove Chicken Thighs"
      ],
      "note": [
        "按熟度确认；等待期间可做其他任务",
        "Confirm doneness; other tasks can be done while waiting"
      ],
      "group": "oven",
      "before": [
        "chicken-start"
      ],
      "link": "#cook-chicken",
      "minutes": 27,
      "confirmation": true,
      "waitFor": "chicken-start",
      "waitKind": "food"
    },
    {
      "id": "ribs-start",
      "label": [
        "放入排骨",
        "Load Ribs"
      ],
      "note": [
        "放好并启动后勾选",
        "Check after loading and starting"
      ],
      "group": "oven",
      "before": [
        "oven-heat",
        "prep-ribs"
      ],
      "link": "#cook-ribs-start",
      "minutes": 1,
      "instant": true,
      "durationHint": 20
    },
    {
      "id": "ribs",
      "label": [
        "确认排骨熟透、取出",
        "Check and Remove Ribs"
      ],
      "note": [
        "按熟度确认；等待期间可做其他任务",
        "Confirm doneness; other tasks can be done while waiting"
      ],
      "group": "oven",
      "before": [
        "ribs-start"
      ],
      "link": "#cook-ribs",
      "minutes": 20,
      "confirmation": true,
      "waitFor": "ribs-start",
      "waitKind": "food"
    },
    {
      "id": "meatballs-start",
      "label": [
        "开始微波牛肉丸",
        "Start Microwaving Meatballs"
      ],
      "note": [
        "6颗，微波1分半后检查",
        "6 meatballs; check after 1½ minutes"
      ],
      "group": "finish",
      "before": [],
      "link": "#cook-meatballs-start",
      "minutes": 1,
      "instant": true,
      "durationHint": 1.5,
      "holdsResource": "microwave",
      "releasesAt": "meatballs"
    },
    {
      "id": "meatballs",
      "label": [
        "确认牛肉丸热透、取出",
        "Check and Remove Meatballs"
      ],
      "note": [
        "1分半后检查热透，第4、7盘各3颗",
        "Check after 1½ minutes; 3 each for meals 4 and 7"
      ],
      "group": "finish",
      "before": [
        "meatballs-start"
      ],
      "link": "#cook-meatballs",
      "minutes": 1.5,
      "confirmation": true,
      "waitFor": "meatballs-start",
      "waitKind": "food",
      "resource": "microwave"
    },
    {
      "id": "rice-start",
      "label": [
        "淘米、加水并启动电饭煲",
        "Rinse Rice, Add Water and Start Cooker"
      ],
      "note": [
        "启动白米模式后勾选",
        "Check after starting White Rice mode"
      ],
      "group": "rice",
      "before": [],
      "link": "#cook-rice-start",
      "minutes": 4,
      "instant": true,
      "durationHint": 50,
      "backgroundStart": true
    },
    {
      "id": "rice",
      "label": [
        "确认电饭煲煮好、米饭分盘",
        "Check Rice Cooker and Portion Rice"
      ],
      "note": [
        "按熟度确认；等待期间可做其他任务",
        "Confirm doneness; other tasks can be done while waiting"
      ],
      "group": "rice",
      "before": [
        "rice-start"
      ],
      "link": "#cook-rice",
      "minutes": 50,
      "confirmation": true,
      "waitFor": "rice-start",
      "waitKind": "food"
    },
    {
      "id": "egg-water-start",
      "label": [
        "煮锅一开始烧水",
        "Start Heating Water in Pot 1"
      ],
      "note": [
        "开火后勾选；水开另行确认",
        "Check after turning on the heat; confirm boiling separately"
      ],
      "group": "pots",
      "before": [],
      "link": "#cook-egg-water-start",
      "resource": "pot-1",
      "minutes": 1,
      "instant": true,
      "backgroundStart": true
    },
    {
      "id": "egg-water",
      "label": [
        "确认煮锅一水开",
        "Confirm Pot 1 Is Boiling"
      ],
      "note": [
        "",
        ""
      ],
      "group": "pots",
      "before": [
        "egg-water-start"
      ],
      "link": "#cook-egg-water",
      "manual": true,
      "resource": "pot-1",
      "minutes": 1,
      "confirmation": true,
      "waitFor": "egg-water-start",
      "waitKind": "boil"
    },
    {
      "id": "pasta-water-start",
      "label": [
        "煮锅二开始烧水",
        "Start Heating Water in Pot 2"
      ],
      "note": [
        "开火后勾选；水开另行确认",
        "Check after turning on the heat; confirm boiling separately"
      ],
      "group": "pots",
      "before": [],
      "link": "#cook-pasta-water-start",
      "resource": "pot-2",
      "minutes": 1,
      "instant": true,
      "backgroundStart": true
    },
    {
      "id": "pasta-water",
      "label": [
        "确认煮锅二水开",
        "Confirm Pot 2 Is Boiling"
      ],
      "note": [
        "",
        ""
      ],
      "group": "pots",
      "before": [
        "pasta-water-start"
      ],
      "link": "#cook-pasta-water",
      "manual": true,
      "resource": "pot-2",
      "minutes": 1,
      "confirmation": true,
      "waitFor": "pasta-water-start",
      "waitKind": "boil"
    },
    {
      "id": "eggs-start",
      "label": [
        "放入鸡蛋",
        "Load Eggs"
      ],
      "note": [
        "放好并启动后勾选",
        "Check after loading and starting"
      ],
      "group": "pots",
      "before": [
        "egg-water"
      ],
      "link": "#cook-eggs-start",
      "resource": "pot-1",
      "minutes": 1,
      "instant": true,
      "durationHint": 9,
      "holdsResource": "pot-1",
      "releasesAt": "eggs"
    },
    {
      "id": "eggs",
      "label": [
        "确认鸡蛋熟透、取出",
        "Check and Remove Eggs"
      ],
      "note": [
        "按熟度确认；等待期间可做其他任务",
        "Confirm doneness; other tasks can be done while waiting"
      ],
      "group": "pots",
      "before": [
        "eggs-start"
      ],
      "link": "#cook-eggs",
      "resource": "pot-1",
      "minutes": 9,
      "confirmation": true,
      "waitFor": "eggs-start",
      "waitKind": "food"
    },
    {
      "id": "pasta-start",
      "label": [
        "放入意面",
        "Load Spaghetti"
      ],
      "note": [
        "放好并启动后勾选",
        "Check after loading and starting"
      ],
      "group": "pots",
      "before": [
        "pasta-water"
      ],
      "link": "#cook-pasta-start",
      "resource": "pot-2",
      "minutes": 1,
      "instant": true,
      "durationHint": 8,
      "holdsResource": "pot-2",
      "releasesAt": "pasta"
    },
    {
      "id": "pasta",
      "label": [
        "确认意面熟透、取出",
        "Check and Remove Spaghetti"
      ],
      "note": [
        "按熟度确认；等待期间可做其他任务",
        "Confirm doneness; other tasks can be done while waiting"
      ],
      "group": "pots",
      "before": [
        "pasta-start"
      ],
      "link": "#cook-pasta",
      "resource": "pot-2",
      "minutes": 8,
      "confirmation": true,
      "waitFor": "pasta-start",
      "waitKind": "food"
    },
    {
      "id": "peel-eggs",
      "label": [
        "剥壳、分配鸡蛋",
        "Peel and Portion Eggs"
      ],
      "note": [
        "",
        ""
      ],
      "group": "prep",
      "before": [
        "eggs"
      ],
      "link": "#cook-peel-eggs",
      "minutes": 5,
      "displayGroup": "pots"
    },
    {
      "id": "prep-salmon",
      "label": [
        "备三文鱼",
        "Prepare Salmon"
      ],
      "note": [
        "",
        ""
      ],
      "group": "prep",
      "before": [],
      "link": "#cook-prep-salmon",
      "minutes": 3,
      "displayGroup": "air"
    },
    {
      "id": "air-heat-start",
      "label": [
        "开始预热空气炸锅",
        "Start Preheating Air Fryer"
      ],
      "note": [
        "",
        ""
      ],
      "group": "air",
      "before": [],
      "link": "#cook-air-heat-start",
      "minutes": 1,
      "instant": true
    },
    {
      "id": "air-heat",
      "label": [
        "确认空气炸锅预热完成",
        "Confirm Air Fryer Is Preheated"
      ],
      "note": [
        "预热期间可继续其他任务",
        "Continue Other Tasks While Heating"
      ],
      "group": "air",
      "before": [
        "air-heat-start"
      ],
      "link": "#cook-air-heat",
      "minutes": 4,
      "confirmation": true
    },
    {
      "id": "salmon-start",
      "label": [
        "放入三文鱼",
        "Load Salmon"
      ],
      "note": [
        "放好并启动后勾选",
        "Check after loading and starting"
      ],
      "group": "air",
      "before": [
        "air-heat",
        "prep-salmon"
      ],
      "link": "#cook-salmon-start",
      "minutes": 1,
      "instant": true,
      "durationHint": 8,
      "holdsResource": "air",
      "releasesAt": "salmon"
    },
    {
      "id": "salmon",
      "label": [
        "确认三文鱼熟透、取出",
        "Check and Remove Salmon"
      ],
      "note": [
        "按熟度确认；等待期间可做其他任务",
        "Confirm doneness; other tasks can be done while waiting"
      ],
      "group": "air",
      "before": [
        "salmon-start"
      ],
      "link": "#cook-salmon",
      "minutes": 8,
      "confirmation": true,
      "waitFor": "salmon-start",
      "waitKind": "food"
    },
    {
      "id": "haddock-start",
      "label": [
        "放入天妇罗黑线鳕2块",
        "Load 2 Tempura Haddock Fillets"
      ],
      "note": [
        "冷冻直接入锅，400°F",
        "Cook from frozen at 400°F"
      ],
      "group": "air",
      "before": [
        "air-heat"
      ],
      "link": "#cook-haddock-start",
      "minutes": 1,
      "instant": true,
      "durationHint": 6,
      "holdsResource": "air",
      "releasesAt": "haddock"
    },
    {
      "id": "haddock-turn",
      "label": [
        "中途轻摇鱼排、推回",
        "Shake Fillets Halfway and Return Basket"
      ],
      "note": [
        "约6–7分钟后",
        "After about 6–7 minutes"
      ],
      "group": "air",
      "before": [
        "haddock-start"
      ],
      "link": "#cook-haddock-turn",
      "minutes": 6,
      "confirmation": true,
      "waitFor": "haddock-start",
      "waitKind": "food",
      "resource": "air"
    },
    {
      "id": "haddock",
      "label": [
        "确认黑线鳕熟透、取出",
        "Check and Remove Haddock"
      ],
      "note": [
        "累计12–14分钟，按包装及熟度检查",
        "12–14 minutes total; follow package and check doneness"
      ],
      "group": "air",
      "before": [
        "haddock-turn"
      ],
      "link": "#cook-haddock",
      "minutes": 6,
      "confirmation": true,
      "waitFor": "haddock-start",
      "waitKind": "food",
      "resource": "air"
    },
    {
      "id": "spinach",
      "label": [
        "菠菜",
        "Spinach"
      ],
      "note": [
        "",
        ""
      ],
      "group": "large-wok",
      "before": [],
      "link": "#cook-spinach",
      "minutes": 5
    },
    {
      "id": "ground",
      "label": [
        "鸡肉末，豌豆，胡萝卜",
        "Ground Chicken, Peas and Carrots"
      ],
      "note": [
        "",
        ""
      ],
      "group": "large-wok",
      "before": [],
      "link": "#cook-ground",
      "minutes": 8
    },
    {
      "id": "curry-water-start",
      "label": [
        "小锅开始烧咖喱用水",
        "Start Heating Curry Water"
      ],
      "note": [
        "水约300 mL；开火后勾选",
        "About 300 mL water; check after starting"
      ],
      "group": "small-wok",
      "before": [],
      "link": "#cook-curry-water-start",
      "minutes": 1,
      "instant": true,
      "holdsResource": "small-wok",
      "releasesAt": "curry-start"
    },
    {
      "id": "curry-water",
      "label": [
        "确认咖喱用水烧开",
        "Confirm Curry Water Is Boiling"
      ],
      "note": [
        "",
        ""
      ],
      "group": "small-wok",
      "before": [
        "curry-water-start"
      ],
      "link": "#cook-curry-water",
      "minutes": 1,
      "manual": true,
      "confirmation": true,
      "waitFor": "curry-water-start",
      "waitKind": "boil"
    },
    {
      "id": "curry-start",
      "label": [
        "加入咖喱、开始小火煮",
        "Add Curry and Start Simmering"
      ],
      "note": [
        "",
        ""
      ],
      "group": "small-wok",
      "before": [
        "curry-water"
      ],
      "link": "#cook-curry-start",
      "minutes": 2,
      "instant": true,
      "durationHint": 5,
      "holdsResource": "small-wok",
      "releasesAt": "curry",
      "waitFor": "curry-water-start"
    },
    {
      "id": "curry",
      "label": [
        "确认咖喱酱完成、分盘浇饭",
        "Check and Portion Curry Sauce"
      ],
      "note": [
        "",
        ""
      ],
      "group": "small-wok",
      "before": [
        "curry-start"
      ],
      "link": "#cook-curry",
      "minutes": 5,
      "confirmation": true,
      "waitFor": "curry-start",
      "waitKind": "food"
    },
    {
      "id": "tomato",
      "label": [
        "拌番茄意面",
        "Finish Tomato Spaghetti"
      ],
      "note": [
        "",
        ""
      ],
      "group": "small-wok",
      "before": [
        "pasta"
      ],
      "link": "#cook-tomato",
      "minutes": 4
    },
    {
      "id": "broccoli-start",
      "label": [
        "开始微波西兰花",
        "Start Microwaving Broccoli"
      ],
      "note": [
        "125 g西兰花＋15 mL水，高火先2分钟",
        "125 g broccoli + 15 mL water; high for 2 minutes initially"
      ],
      "group": "finish",
      "before": [],
      "link": "#cook-broccoli-start",
      "minutes": 1,
      "instant": true,
      "holdsResource": "microwave",
      "releasesAt": "broccoli",
      "durationHint": 2
    },
    {
      "id": "broccoli",
      "label": [
        "确认西兰花熟透、分盘",
        "Check and Portion Broccoli"
      ],
      "note": [
        "翻动检查，不够时每次追加30秒",
        "Stir and check; add 30 seconds at a time if needed"
      ],
      "group": "finish",
      "before": [
        "broccoli-start"
      ],
      "link": "#cook-broccoli",
      "minutes": 2,
      "confirmation": true,
      "waitFor": "broccoli-start",
      "waitKind": "food",
      "resource": "microwave"
    },
    {
      "id": "prep-bread",
      "label": [
        "备菠菜、铺面包、量蛋黄酱",
        "Prepare Spinach, Bread and Mayonnaise"
      ],
      "note": [
        "",
        ""
      ],
      "group": "finish",
      "before": [],
      "link": "#cook-prep-bread",
      "minutes": 2
    },
    {
      "id": "sandwich",
      "label": [
        "组装三明治",
        "Assemble Sandwich"
      ],
      "note": [
        "",
        ""
      ],
      "group": "finish",
      "before": [
        "prep-bread",
        "haddock",
        "peel-eggs"
      ],
      "link": "#cook-sandwich",
      "minutes": 4
    },
    {
      "id": "refrigerate",
      "label": [
        "入冰箱",
        "Refrigerate"
      ],
      "note": [
        "",
        ""
      ],
      "group": "finish",
      "before": [
        "rice",
        "potato",
        "chicken",
        "ribs",
        "peel-eggs",
        "salmon",
        "spinach",
        "curry",
        "tomato",
        "sandwich",
        "broccoli",
        "meatballs",
        "ground"
      ],
      "link": "#cook-refrigerate",
      "minutes": 5
    },
    {
      "id": "clean",
      "label": [
        "清洗",
        "Clean Up"
      ],
      "note": [
        "",
        ""
      ],
      "group": "finish",
      "before": [
        "refrigerate"
      ],
      "link": "#cook-clean",
      "minutes": 7
    }
  ],
  "instructionSections": [
    [
      "rice",
      "rice",
      [
        "rice-start",
        "rice"
      ]
    ],
    [
      "oven",
      "oven",
      [
        "oven-heat-start",
        "prep-potato",
        "prep-chicken",
        "prep-ribs",
        "oven-heat",
        "potato-start",
        "potato",
        "chicken-start",
        "chicken",
        "ribs-start",
        "ribs"
      ]
    ],
    [
      "air-fryer",
      "air",
      [
        "prep-salmon",
        "air-heat-start",
        "air-heat",
        "salmon-start",
        "salmon",
        "haddock-start",
        "haddock-turn",
        "haddock"
      ]
    ],
    [
      "pot-one",
      "pots",
      [
        "egg-water-start",
        "egg-water",
        "eggs-start",
        "eggs",
        "peel-eggs"
      ]
    ],
    [
      "pot-two",
      "pots",
      [
        "pasta-water-start",
        "pasta-water",
        "pasta-start",
        "pasta"
      ]
    ],
    [
      "small-wok",
      "small-wok",
      [
        "tomato",
        "curry-water-start",
        "curry-water",
        "curry-start",
        "curry"
      ]
    ],
    [
      "large-wok",
      "large-wok",
      [
        "spinach",
        "ground"
      ]
    ],
    [
      "finish",
      "finish",
      [
        "meatballs-start",
        "meatballs",
        "broccoli-start",
        "broccoli",
        "prep-bread",
        "sandwich",
        "refrigerate",
        "clean"
      ]
    ]
  ]
};
 if (typeof module !== "undefined" && module.exports) module.exports = definition;
 else window.fitnessCookingDefinition = definition;
})();
