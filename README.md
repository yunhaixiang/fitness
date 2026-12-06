# Fitness

独立的饮食、训练和数据记录网站。原来 `yhmath` 博客中健身计划的**可见内容**已经迁入本仓库，今后只在这里维护：

- `diet.md`：饮食页面；每周餐单表在 `_includes/diet-schedule.html`
- `treats.md`：旧放纵餐链接跳转；放纵餐现位于 `diet.md`
- `shopping.md`：独立购物清单
- `cooking.md`：独立做饭流程
- `strength.md`：力量与肌群训练量页面；动作表在 `_includes/strength-home-table.html` 和 `_includes/strength-gym-table.html`
- `cardio.md`：有氧页面；每周安排表在 `_includes/cardio-weekly-table.html`
- `stats.md`：营养和热量估计
- `tracker.html`：只读记录页面；已发布记录在 `_data/tracking_records.json`

首页“今日”按本地日期读取上述餐单和训练表。网页使用 Jekyll 构建，页面与资源部署到 Cloudflare Worker；健康同步记录保存在私人 D1 数据库。发布流程见下文。

网站默认使用低眩光暗色主题。页眉的“中文 / EN”可切换整站文字，语言选择保存在当前浏览器；切换不会改动饮食数据或训练记录。中文内容仍是计划的维护原稿，英文文本集中在 `assets/i18n.js`。

## 发布到 Cloudflare

私人入口：`https://fitness-private.yunhaixiang-fitness.workers.dev/fitness/`。所有页面和静态资源先经过 Access 及邮箱白名单验证。页面存放于无公开网址的 `fitness-assets`，由 `fitness-private` 通过内部服务绑定读取，不依赖 GitHub Pages；手机上传入口与凭据保持不变。

首次安装依赖：`bundle install`、`npm ci`。发布：`npm test`、`npm run build`、`npm run deploy`（本机需先 `npx wrangler login`）。`_site/fitness` 是自动生成的页面，不提交到 Git。

自动发布由 [GitHub Actions](.github/workflows/deploy-cloudflare.yml) 执行：推送到 `main` 后，安装固定版本依赖、运行测试、构建页面，再依次发布 `fitness-assets`、`fitness-private`、`fitness-ingest`。也可在仓库 Actions → Deploy to Cloudflare 手动运行。其他分支和拉取请求不会部署。

一次性设置：在仓库 Settings → Secrets and variables → Actions 添加名为 `CLOUDFLARE_API_TOKEN` 的 Repository secret，内容为仅限当前 Cloudflare 账户、具有 `Workers Scripts: Edit` 权限的用户 API token。密钥只存入 GitHub 加密的 Secrets，不写入代码或聊天。不要同时启用 Cloudflare Workers Builds，以免重复部署。使用公开仓库的标准 Ubuntu 执行器，不启用付费执行器。

发布凭据仅传给发布步骤；GitHub 权限仅为读取代码，不保留检出凭据。发布按顺序执行且不会并发打断，最多运行 20 分钟。三个服务逐个部署，不是原子切换；若中途失败，前面已成功的服务可能已更新，可在 Actions 修复后重试。

部署不执行 D1 数据库迁移、清空或导入，也不更改 Access 白名单或手机同步凭据。Hume 记录独立保留在 D1。已于 2026-11-09 验证 main 推送触发自动发布成功（[首次运行](https://github.com/yunhaixiang/fitness/actions/runs/42737354416)）。

确认私人入口工作后，在 GitHub 仓库 Settings → Pages，将发布分支设为 None 并保存。此操作只取消公开网站，不会删除仓库及历史内容。

本仓库的页面和仓库内容可能公开。迁移时没有复制原博客 Markdown 中的隐藏 HTML 注释和私密计算备注；今后也不要把不想公开的个人数据直接提交到仓库。

## 只读网站与记录维护

网站展示计划和记录；力量页面另支持已登录所有者记录实际训练。饮食计划可切换浏览，默认由目录中的 current/default 决定；选择不修改仓库或身体记录。有氧计划由仓库配置决定。已移除记录新增、删除、导入入口。力量训练每组勾选、购物勾选，以及做饭勾选和下一步推荐保留，进度保存在当前浏览器，刷新后恢复；它们不修改仓库计划或健康记录。力量页面的实际重量、次数、完成／跳过自动保存到私人D1，切换日期保留历史；总览中的旧勾选仍是本地临时进度，不作为实际记录。购物勾选按周保存，也可以手动清空本周勾选。保留语言、主题、日期、在家／健身馆的查看切换、食材搜索、趋势指标选择和 JSON 备份导出。记录页仅保留身体组成与放纵餐两个标签，不显示常规饮食、力量、有氧日志和 CSV 导出。

以后通过对话修改本仓库并发布。`_data/tracking_records.json` 中 `body`、`steps` 必须为空数组，`currentBody` 必须为空对象；公开版本的身体指标显示横线。放纵餐可按用户授权记录在 `cheatMeals` 中。私人网站通过邮箱验证后读取 D1，在返回页面时填入体重、体脂、步数与基于步数的消耗。同步健康数据不触发 Git 提交或网站部署。浏览器旧身体记录不会作为公开页面的回退数据。
只读并不等于私密：网站及提交到公开仓库的记录仍可被其他人看到。

## 本地预览与验证

已安装 Jekyll 时运行 `jekyll serve --baseurl /fitness`。测试：`node --test tests/*.test.js`。Cloudflare 使用 Jekyll 构建输出。

## 计划维护

力量训练（在家与健身馆）均为周一、二、四、五，每日6个动作×3个正式组，共18组，含热身约45分钟。动作顺序以复合动作为先；单侧动作两边完成计1组。组数、每组勾选及肌群统计共用动作表，修改时一起核对。

当前计划2的鸡蛋购买规格固定为 Great Value Large Eggs，12个装、每周1盒；每次做饭用6个，每周12个。恢复历史版本或改购物单时保留这一已确认规格，不沿用旧18个装的购买周期；餐单、流程、购物和费用一起核对。

`_data/meal_plans.json` 的 `default` 决定当前饮食计划（目前为计划2）。总览始终显示当前计划；饮食页面不带 `?plan=` 时默认跳转到当前计划。仅主动选择器或显式 `?plan=plan-1` 查看其他饮食计划；共享页面不沿用旧 localStorage 查看偏好，当前计划链接不带固定计划参数。做饭与购物记录的存储键绑定固定计划ID，不随当前计划切换。`scripts/create-meal-plan.py` 可以创建独立计划副本，网页可切换查看完整计划，购物和做饭勾选按计划独立保存。计划2来自 `40e269d^`（多样化后3餐之前）的历史版本，内容位于 `plans/plan-2/`、`_data/meal_plan_content/plan-2/` 与对应 includes。计划2保留历史营养估算，来源记录在 `provenance.json`。`_data/cardio_plans.json` 的 `default` 决定有氧计划；当前为约 200 kcal 的计划 2。修改计划时同步核对 `_data/plan_metrics.yml` 的参考消耗。切换饮食计划时，营养、赤字、餐单、购物和做饭随之切换；训练及身体记录共用。

`_data/nutrition_basis.json` 保存食材系数、标签参考和假设，`_data/meal_nutrition.json` 保存每餐数值。用 `scripts/recalculate-nutrition.py` 重算，核对餐单、购物、流程和营养一致后发布。购买费用按周期折算，生重、干重与含骨包装重量不混用。

做饭任务依赖页加载 `cooking-progress.js`，使用统一的本次做饭进度，保留完成勾选、刷新恢复与推荐高亮；不再记录正在做状态；旧的前／后半周记录自动迁移当前选中的一批。独立计时跟做模块仍按之前要求隐藏。

六项微量营养由 `_data/micronutrient_basis.json` 提供逐项数值、来源和假设，随 `scripts/recalculate-nutrition.py` 重算每餐和日均值；没有来源的商品项目使用明确记录的成分代理估算，不能当作实测值。

## 私人 Hume 同步

Cloudflare D1 与受 Access 保护的网站入口的部署及手机配置见 [Hume 同步设置](docs/hume-sync.md)。新的自动同步记录不提交到本仓库。页面直接部署到 Cloudflare；私人入口读取数据库中的身体记录和步数。

营养三档及克数／供能比由 `assets/nutrition-targets.js` 统一计算；私人年龄、性别、最新体重体脂由已有受保护数据注入，不能写成公开常量。修改范围前参见 `docs/nutrition-targets.md`，包含来源、规划边界及总糖／胆固醇的关联评价例外。

## 私人力量记录

`/strength/` 的动作卡片读取 `/api/training?date=YYYY-MM-DD`，仅 Access 白名单可读，只有 `OWNER_EMAIL` 能以同源 POST 保存。实际记录只在 D1 `training_entries` 表，不能提交到 Git。日期按 Toronto，禁止保存未来记录；每动作每日期三组，空白次数不算完成。每条记录带版本号，冲突返回409，页面保留未保存输入并要求刷新；失败可重试，未保存离开页面会提示。无浏览器永久记录缓存，不迁移旧临时勾选为实际次数。

公开 `_data/strength_exercises.json` 是动作稳定ID、默认重量、目标次数范围和负重单位；ID也在两个动作表中。修改动作或目标时同步目录与表，保持既有ID以保留历史。每个动作支持最近8次记录；提示按当前完成组和目标范围计算，重量不会自动增加。肌群训练量仍为计划量，实际历史在每张动作卡片展开查看。

首次上线需要先执行 `cloudflare/migrations/0006_training_entries.sql`，仅新增表与索引；现有Hume资料不变。自动部署不会执行迁移。

训练记录简化版：哑铃重量逐组从5 lb倍数中选择；取消统一重量和余力控件。次数可下拉选择或用±按钮逐次调整，首次点击从动作目标下限开始。旧余力字段仅为历史兼容保留，不显示、不参与建议；不删除历史记录。

训练输入默认值：新记录重量沿用上次完成组的配重，无历史时用计划配重；次数预填目标范围下限，三组仍为待完成。加载默认值不自动写入数据库，不计入完成进度；已有记录及手动清空的次数原样保留。

力量页的“查看示例记录”（`?training-demo=1`）生成最近五周的合成训练记录，展示完成、待完成、跳过、历史与建议，可在预览中修改。该模式不请求训练API，所有修改只在页面内存中，整页刷新重置；返回真实记录恢复正常API流程。周末进入预览自动定位最近力量日，历史默认展开。

每个动作只有一个配重控件，修改后自动用于当天该动作的三组，没有“应用到三组”按钮；次数与完成／跳过仍逐组记录。新训练日取最近完成组的配重作为统一默认值。历史不同配重不自动改写，显示原各组配重；只有主动改变配重才统一该记录，单改次数仍保留历史配重。

上次表现与历史记录使用统一摘要：日期、单一配重（双哑铃标每只）、三列第1／2／3组次数或未完成／跳过。历史不同配重仍逐组显示。进度比较明确指三组总次数变化。

统计页“有氧跳过”（`/tracker/#exercise-skips`）只展示私人D1的有氧跳过记录。力量不再单独记录整次skip：用户约定每次训练都会填写，以有效完成组数作为实际训练依据；没有完成组就是未练。保留部分训练中的逐组跳过，补练直接填写完成组。旧力量skip标记不参与计算。

纯自重动作不显示配重输入，只记录次数与完成／跳过；训练记录中的weight=0表示无外部配重，不是体重。自重和自重＋哑铃动作的计划统计负重仍由最新私人Hume体重计算，缺测沿用最新有效记录。


### Planned and estimated actual accounting

`assets/energy-accounting.js` uses the latest seven **completed America/Toronto calendar dates**, the same window as walking. Today enters the totals tomorrow. The current meal plan is the baseline for all seven dates; there are no historical meal-plan snapshots. Missing food/cardio exceptions mean assumed plan adherence. Strength follows the user’s explicit rule that every workout is logged: no completed sets means no workout. Metabolism uses the latest private profile/weight, and missing step dates use the existing available-day average. This is a record-adjusted estimate, not measured expenditure or a full diary.

Overview and nutrition default to Estimated actual when private records have loaded. `?accounting=plan` shows the untouched plan; unrelated meal plans are plan-only previews. Switching changes displayed daily/weekly balance, food energy, nutrient cards/tiers/shares and both breakdown charts together. Recipes/meal tables remain planned. Public pages cannot claim actual completeness without both injected `exerciseSkips` and `trainingSessions` arrays (empty arrays are valid loaded data).

Cheat meals in `_data/tracking_records.json` require `mode: extra|replacement`, kcal for the entire food consumed, and a `nutrition` object keyed like the nutrient rows (g except sodium/cholesterol/calcium/potassium/iron in mg, vitamins/iodine in µg). For a replacement, `replacedNutrition` must specify the omitted planned meal, including `energy`; subtract it before adding the consumed food. Missing values are unknown, never zero. Explicit zero is supported. Source, approximation and uncertainty belong in the record. Unknown energy makes actual intake/deficit unavailable; unknown nutrients receive no rating or proportion. Exception rows are deduplicated by ID, while different meals on the same date add independently.

Strength expenditure uses valid completed-set totals from private `training_entries`, aggregated by date/plan in `/api/records` as `trainingSessions`. Duplicate snapshots use the maximum count per date/plan; home/gym sets combine and credit is capped at 18 per day. Partial days scale by completed sets / 18; makeup days count even outside the schedule. Multiply equivalent sessions by the mean planned strength-session budget and current/private reference-weight ratio. Pending, skipped and absent sets contribute zero. Missing aggregate arrays mean unavailable, not zero. Cardio skips remain deduplicated by date and kind, count only on scheduled weekdays, and deduct weight-scaled current-plan net kcal capped at planned expenditure. Keep weekday and sets-per-session configuration aligned with the plan.

The Nov 30 unbranded crispy wings retain the earlier 1100 kcal estimate (rough range 800–1300), with rounded macro/sodium/cholesterol estimates based on comparable Pizza Pizza crispy wings scaled to eight pieces plus modest sweet sauce. These are not the actual product's label. Unreliable micronutrients remain unknown.


### Training progress statistics

Statistics → Training Progress (`/tracker/#training-progress`) loads `/api/training?view=progress` only when opened. Existing Access/allowlist checks apply; GET is available to allowed readers, is no-store and returns only the latest 56 Toronto calendar dates (including today). No training rows enter GitHub or static HTML. Refresh re-reads the private database; errors preserve previous data with a stale-data notice. Home and gym histories are separate.

Only explicitly completed, valid sets count toward recorded training days and weekly completed-set totals. Defaults/pending/skips contribute zero. Per-exercise weight and total-repetition plots use complete three-set sessions with a common weight. Latest two such sessions are compared: nondecreasing load and reps with at least one increase = Improved; nonincreasing with at least one decrease = Lower; identical = Stable; load/reps trade-off = Adjusted. Bodyweight and stationary-support movements compare repetitions only. Mixed-load legacy sessions and partials remain visible in the history but are excluded from progression comparisons. Summary shows improved/comparable exercise count, not a sum of unrelated weights or a claim of measured muscle gain. Unrecorded workouts are not treated as completed; absence means no workout for energy accounting under the user’s logging rule; no synthetic skip record is created.

当前计划2的ALA使用 `_data/meal_plan_content/plan-2/ala_basis.json` 逐食材估算。修改食材份量时同时更新该表，并运行 `python3 scripts/recalculate-plan2-ala.py`；它只更新ALA，不增加热量或总脂肪。来源含USDA显式ALA和注明的18:3代理值、品牌油脂推算，非实测标签值。
