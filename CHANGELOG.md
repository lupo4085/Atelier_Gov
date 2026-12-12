# 迭代日志 (CHANGELOG)

记录每次架构变更、功能实现和已知问题。

---

## v0.38.0 — 2026-12-12 | 其余各部十四张表单；大气层外科研许可指南

### 修改内容

- 新增 `gov/forms/siv.js`
  - 内政与司法部：申请或换发护照（PA）、申领出生/死亡/婚姻证明副本（CC，AG 2093 年以前的旧档案可能查不到）、申请狩猎许可（HL，没通过考核的显示停办页；许可证可打印）
  - 国家监察委员会：投诉警察（PC，可要求对警察机关保密身份；可能约面谈；可延长一次）
  - 外事与外交部：申请文书认证（DA，当面或邮寄；已被宣布无效的兰德政府文书不能认证）
  - 国防部：实弹训练损失赔偿（DC，26 日内；派人到场核实）、寻找失踪的军人（MS，没有截止日期；每 78 日回信说明进展；可提供基因样本）、施工前申请宪兵探测未爆弹药（UX）
- 新增 `gov/forms/ens.js`
  - 教育与科学部：申请大气层外科研许可（SP，100 公里以下显示「不需要本许可」；军事敏感轨道转国防部会签；许可证可打印）、申请科研伦理复核（ET，须先过大学初审；强制性神经改造和生物武器研究不受理）
  - 国家监察委员会：报告对学术的干预（AI）
  - 卫生、农业与环境部：登记进入荒野的路线（WR，逾期未报到由巡护站按路线寻找）、被改造的人申请免费治疗与维护（MT，不需要说明经过）、举报食品问题（FR，一日内到场）
- `gov/dept/ens.js`：新增指南「大气层外科研许可」（ENS/G-07），大学与研究分组
- 各部办事指南加上对应表单的链接：护照、狩猎许可、出生死亡婚姻登记、投诉警察、文书认证、实弹训练时间、寻找失踪的军人、未爆弹药、科研伦理审查、报告对学术的干预、进入荒野、食品检查、禁止的技术
- `research-permit.html` 跳转到大气层外科研许可表单；`contact-form.html` 改为跳转到政府机构页（联系各部用邮件）
- `lang/words.json`：新词 astromela（大气层外空间、太空）、astromek（火箭、航天器），待审；ignore 加 df
- `CLAUDE.md`：表单套件、个案、各部表单文件的说明

### 新定的设定（指南里没有，待作者审定）

- 护照加急另收 30 镑；狩猎季按三个月一季
- 施工前探测提前 13 日申请；探测期间现场 200 米内暂停通行
- 大气层外科研许可：由教育与科学部受理（旧页面写的「联邦科学技术部」不在七部之内）；免费；约 30 个办公日；不设加急；研究结束后 26 日内提交结题报告
- 寻找失踪军人的进展信每 78 日一封
- 荒野路线：逾期当天 20 时未报到即按路线寻找

### 已知问题

- 能源、工业与基础设施部只有「被改造的人申请免费治疗」一项链接（实际由国民保健署受理）；停电、电价归电力公司

---

## v0.37.0 — 2026-12-12 | 个案；表单套件；财政、劳动与经济部十张表单

### 修改内容

- 新增 `gov/forms/kit.js` 表单套件：一张表单写成一份说明（问题、要编进参考编号的几项、进度规则、事实表、打印件），套件生成编码、解码、进度和打印
  - 参考编号 = 前缀 + 数字 + 校验位，数字装着「提交日 mod 64」和 code 里列出的回答（混合进制）
  - 姓名、地址、说明等只存在提交它的设备上（`fm-mine` 现在保存全部回答）
- `gov/form.js`
  - 表单按部登记，网上办事首页按七部分组
  - 读取 `gov/data/cases.json`（个案），人工记录优先：加写记录、截停自动进度、只显示加写记录、指定提交日（不受 64 日循环限制）
  - 办结之后的附带记录（例如「退税已汇出」）不再把状态拉回「审核中」；标题改用表单自己的说法
- 值班台 `gov/desk.js` 新增「个案」栏：接管网上提交的申请，或按选项和提交日给故事人物新开一份申请；可预览进度
- 新增 `gov/forms/fis.js`：财政、劳动与经济部十张表单
  - 个人所得税网上申报（IT）：按分段税率自动计算，显示计算过程；逾期每日加收千分之一；更正申报；退税方式；核定通知可打印，带缴款编号
  - 企业所得税申报（CT）、用人单位年度工资报告（PR）
  - 申请延期申报（TX）、申请分期缴纳税款（TP，分期计划可打印）、申请复核税款核定（TR）
  - 申请社会保险账号（KN）
  - 企业登记：设立、变更与注销（BR，登记证可打印；经营食品的通知卫生、农业与环境部）
  - 申请劳动争议调解（LD，先书面向用人单位提出、等满 13 日，否则显示停办页）
  - 对基本生活保障的发放提出异议（BS，以政治、信仰或行为为由削减的同时转国家监察委员会）
- `gov/dept/fis.js`：个人所得税、基本生活保障、劳动权利、企业登记四份指南加上对应表单的链接
- `lang/words.json`：ignore 加 ct、mk、atv（编号前缀）

### 新定的设定（指南里没有，待作者审定）

- 企业所得税：利润前 50000 镑 15%，超出部分 25%；次年 6 月 26 日前申报
- 用人单位年度工资报告：次年 1 月 13 日前；税务所据此预填员工的申报表
- 分期缴纳：可分 2、3、6、12 个月；12 个月只适用于 3000 镑以上；连续错过两期则终止
- 复核由联邦税务署复核处办理，约 26 个办公日；不服可在 52 日内起诉
- 社会保险账号前两个字母取邮区代码；企业登记号格式 MK-邮区-六位数字

### 已知问题

- 其余各部的表单在下一批做
- 个案文件是公开的，写进去的姓名和说明任何人都能看到

---

## v0.36.0 — 2026-12-12 | 网上办事表单引擎、电子签证；全面移除 Firebase

### 修改内容

- 新增表单引擎 `gov/form.js` + `gov/formlib.js`，入口 `apply.html`（`data-page="form"`）
  - 一题一页：单选、下拉、阿特利尔历日期（每月 26 天）、文字、数字、确认；错误摘要；核对页可逐项修改
  - 答案只存在访客浏览器：填写中 sessionStorage `fm:<id>`，「我提交的申请」localStorage `fm-mine`；不提交到任何服务器
  - 受理号把答案编码进去，带校验位；同一受理号任何人查都看到同一条进度，姓名只在提交的设备上显示
  - 进度确定性地按阿特利尔历推进（受理 → 审核 → 补件 → 决定），节假日 12/16、12/18–21、1/1–3 不办公
  - 查询页、我提交的申请、打印页
- 新增第一张表单 `gov/forms/visa.js`：申请电子签证（外事与外交部）
  - 旅行、工作、学习、过境；12 个国籍（拉尔斯停办页）；抵达日期、停留天数、口岸、接待单位、荒野地区、路线、通讯设备
  - 签证费 60 镑；旅游税仅旅行与过境签证收（每天 20 镑，13 岁以下 10 镑）
  - 安比米特公民转内政与司法部复核，可能被拒（26 天内可复议）；荒野路线缺材料会要求补件，逾期 13 天终止
  - 批准后发电子签证号 ATV + 7 位，入境有效期 26 天，可打印
- `gov/gov.js`：接入表单页、标题、提交事件；`clock()` 找不到时钟时直接返回
- `gov/gov.css`：表单样式（含打印与手机）
- `gov/dept/eks.js`：签证指南链接改为 `apply.html?f=visa`
- 移除 Firebase 与账号系统
  - 删除 `login.html`、`register.html`、`auth.js`、`firebase-config.js`、`database.js`、`email-service.js`、`emailjs-config.js`、`test-system.html`、`config/users.json`、`config/workflow-logs.json`
  - 75 个页面去掉 Firebase/auth 脚本与 `auth-status`；14 个页面去掉内联 `checkAuthState`；`time-service.html` 去掉登录/注册按钮；`404.html` 不再加载 Firebase
  - `github-api.js` 精简为值班台所需的令牌与请求函数
  - `admin-dashboard.html`、`admin-panel.html` 跳转到 `gov/desk.html`；`visa-application.html` 跳转到 `apply.html?f=visa`；`contact-form.html`、`research-permit.html` 跳转到 `apply.html`
- `CLAUDE.md`、`README.md`、`USAGE_GUIDE.md` 按新架构重写
- `lang/words.json`：names 加 Wulirsu；ignore 加 txt、marine、fq

### 架构变化

- 网站不再有任何账号、登录或角色；写入只经值班台 + GitHub 访问令牌
- 表单引擎不需要后端：受理号即数据，进度由受理号和当前阿特利尔时间算出

### 已知问题 / 待办

- 受理号里的日期按 64 天循环，超过约 60 天的申请会被当作新申请重新推进
- 受理时刻由受理号的哈希决定，不是真实提交时刻
- 联系部门、居留许可、大气层外科研许可等表单尚未建立（对应旧页面暂时跳到网上办事首页）
- 值班台还没有「个案」页，故事里的申请不能手动改进度

---

## v0.35.0 — 2026-12-10 | 气象厅文字版：极简天气页与海区预报

### 修改内容

- 新增 `weather/tools/text.mjs`：生成两种纯文字页面，输出到 `weather/text/`
  - 极简天气页（`index.html` 阿特利尔语、`zh.html` 中文）：灾难与低带宽时用。依次是现行预警（今天、明天，按颜色与灾种合并省份）、各级预警该怎么做、正在发生的事件（全国事件表里的停电、寒潮阶段，过去一天 4 级以上的国内地震，磁暴）、你该做什么（应急广播、按当天灾种取避险指引、求救桩）、各省天气（今明两天）
  - 海区预报（`marine.html`、`marine-zh.html`）：仿英国航运预报的固定格式。警报摘要、天气形势（主要低压与高压的位置、中心气压、移动方向与速度、28 小时后的位置）、11 个海区逐项预报（风、海况、天气、能见度，必要时加船体积冰、海冰）、大风警报全文（含「即将／不久／稍后」）、各港 28 小时内的高低潮、用语说明
  - 单位：风力用蒲福风级，括号内是节；能见度用海里；海况按浪高分八档（微浪到怒涛）
  - 每个页面另出同样内容的 `.txt`；页面不加载字体、图片和脚本，大小 4–11 KB
- 发布时次：沃尔时间每天 4 次，每 7 小时一次（00、07、14、21 时），每年从第 1 号起编号；有效期 28 小时。`weather/text/issue.json` 记录已发布的时次，时次或剧本变了才重新生成
- `.github/workflows/weather.yml`：定时改为每小时一次（第 23 分），加上 `text.mjs` 一步并提交 `weather/text`；改动 `text.mjs` 也会触发发布
- 入口：气象厅各页页脚加「文字版」链接；海区页播报下方加「海区预报文字版」链接；各页 `<noscript>` 改为指向两种文字版
- `weather/i18n.js`：新增 textv、textsea 两条对照
- 词库：新造 navroka（节）、marodista（海里），待审

### 已知问题

- 定时任务每小时跑一次，新时次最晚约 1 小时后才上线
- 天气形势只写最强的两个低压和一个高压，以及寒潮冷锋；锋面以外的系统（槽、脊）暂不描述
- 海区预报的数值按发布时次重新计算，和交互式海区地图（按天计算）在同一天里可能略有出入
- 海况、能见度、积冰、移动速度的阿特利尔语暂用现有词组合（如 Maro forte、Miri meno），未单独造术语

---

## v0.34.1 — 2026-12-09 | 100 镑正面改为鲁珀·安卡洛斯画像

### 修改内容

- `bank/data.js`：100 镑银行间大额券正面的说明改为「鲁珀·安卡洛斯的画像，手持立宪联盟的旗帜」（作者设定）
- 词库：新造 Konstitkeltal（立宪联盟，konstit- + keltal），待审

### 未完成

- 「旗帜」暂用 signmo（标记）表示，国旗的阿特利尔语词仍未定

---

## v0.34.0 — 2026-12-09 | 阿特利尔国家银行子站

### 修改内容

- 新增国家银行子站 `bank/`，版式参考英格兰银行，按 Claude Design 画布「阿特利尔国家银行官网设计」：
  - 七页：首页、货币政策、纸币、统计、新闻与出版物（含单篇、分类、搜索）、本行职责、关于本行
  - 色块区分主题，颜色取自 2093 系列纸币（5 镑蓝、10 镑橙、20 镑紫、50 镑绿、100 镑金），货币政策用国旗深蓝
  - 标志用国徽；页眉写通用语名 Trezora de Ataliar 和古典语名 Ataliar Sen-Tral Val-Kred，页脚写国家格言
- 内容与数据（`bank/data.js`）：
  - 利率：基准 5.25%（AG 2093 年 6 月 4 日起），利率走廊贷款便利 6.00%、存款便利 4.50%，隔夜银行间平均 5.19%
  - 通胀目标 3%；AG 2093 年 1–11 月消费物价同比从 14.8% 降到 8.4%，次月 6 日由国家统计办公室发布
  - 货币政策委员会七人（行长任主席、两位副行长、四位外部委员），每 52 天开会，逢双月 4 日；历次六次决议与表决
  - 新闻五条：12 月 4 日与 10 月 4 日议息、2093 系列纸币流通、胜利债券按面值 40% 置换为 5 年期 3% 国债（窗口至 AG 2094 年 6 月 26 日）、分阶段解除战时提款限制
  - 纸币：5、10、20、50 镑流通，可翻看正反面；100 镑为银行间大额券，不对公众流通；票面文字为古典阿特利尔语
  - 地址叙拉古经院巷 184 号老银行大楼，总机 010 184 0000，公众咨询 184
- 随日期自动变化：下次议息日、日程（只列未到的）、已发布的物价月份、旧币截止提醒（AG 2093 年 12 月 26 日后自动撤下）
- 接入政府网站：政府机构页「独立机构」改名「阿特利尔国家银行」并指向 `bank/`；跳转页把 `bank/` 识别为独立的中央银行；旧网址 `Bank_of_Atelier/bank-of-atelier.html` 改为跳转页
- 词库：新造 pagalanta（利率）、kostamonta（通胀）、pagalperma（存款）、pagalprena（贷款）、pagalfolia（纸币）、Pagalkonsil（货币政策委员会），待审；stabilansa、sistema 取自手册 §3.10 例句，登记为正典；古典语加入 Ataliar Sen-Tral Val-Kred 与纸币面额用词；专名加入 Lande；`lang/check.mjs` 扫描范围加上 `bank/`
- 顺带修正政府机构页里邮政条目的旧词（kastas → skrimkargras，skrimos de nordal → leksskrimos）

### 已知问题

- 旧页面写的停止流通日「12 月 31 日」在阿特利尔历里不存在（每月 26 天），已改为 12 月 26 日
- 新写的设定待作者确认：利率与通胀数字、委员会人数与任期、行长由联邦主席任命且任期六年、胜利债券置换比例、存款保障 10 万镑、地址的阿特利尔语写法 Strada de al Skolra de Talona
- 持牌机构名录、存款保障、参与银行等链接暂无页面

---

## v0.33.1 — 2026-12-09 | 邮件单号的投递区编号定成固定的表

### 修改内容

- 新增 `post/data/districts.json`：现有 639 个投递区按当前顺序编号。表里的位置就是单号里的投递区编号，只往后加，不删除、不重排
- 新增 `post/tools/districts.mjs`：增加城镇或邮区以后运行 `node post/tools/districts.mjs`，把新的投递区补到表尾；表里有、现在已不存在的投递区保留编号，查件时提示查不到
- `post/mail.js`：编码底数固定为 720（最多 720 个投递区，八位序号最大 99 532 799），不再随投递区总数变化；`encode`、`decode` 不再需要传入邮编数据
- 邮政子站与值班台都改为按编号表取投递区；不在表里的投递区不能网上寄件，值班台会提示先补表
- 缓存版本号改为 `ps5`

### 架构变化

- 单号的路线从此与城镇数据的顺序脱钩：增删城镇或邮区，已开出的单号路线不变

### 未完成

- 编码底数从 639 改为 720，v0.33.0 期间开出的少量单号会对应到别的路线（当时值班台还没有开过单号）
- 「邮编」仍写作 postkoda（审定为要改）；邮资等数字待确认

---

## v0.33.0 — 2026-12-09 | 邮政：网上寄件、值班台开单号；邮筒改为 skrimkofra

### 修改内容

- 单号改为由路线编出来（新文件 `post/mail.js`，邮政子站与值班台共用）：
  - 八位序号 =（（寄出投递区 × 投递区总数 + 寄达投递区）× 64 + 交寄日 mod 64）× 3 + 重量档；639 个投递区按 `gov/postcode.js` 的 `build()` 顺序编号
  - 第二个字母决定受理钟点（9 到 17 时）；X 留给值班台
  - 单号自己就能推出全程，所有人查到的一样；交寄日按 64 天循环，网上保留 52 天
  - 序号解出的投递区不存在时，提示查不到
- 新增网上寄件页 `post/send.html`（导航第二项）：
  - 选种类（挂号信、包裹、回寄挂号；法定专递由机关寄出，不在网上办理），填寄件人和收件人的完整邮编，包裹选重量档
  - 生成回执：单号、路线、邮资、受理时间。受理时间按寄出地邮局柜台的收寄时间推算，过了收寄时间或遇停送日顺延到下一个能受理的日子
  - 开过的单号存在本机（`ps-mine`），查件页显示「我寄出的邮件」
- 值班台新增「邮件单号」一栏（`gov/desk.js`，写入 `post/data/mail.json`）：
  - 给故事里的邮件开单号：种类、寄件人和收件人邮编、交寄时刻、重量档
  - 可以加写记录（每行：年-月-日 时:分 | 城镇 | 中文 | 阿特利尔语 | 阶段），中文和阿特利尔语都必填
  - 可选「只显示加写的记录」，自动记录只留受理一条，适合扣留、丢失等故事情节
  - 值班台开的单号不受 52 天保留期限制
- 查件页：包裹显示重量档；还没到受理时间的单号显示预定的受理时间
- 导航「邮资与寄件」改为「邮资」，避免与寄件页重名
- 词库：邮筒 skrimfendala 改为 skrimkofra（skrim- + 新词根 kofra「箱」，作者选定，正典），skrimfendala 标为弃用；skrimkargra、gravanta 经作者审定为正典；单位 kg 加入忽略表
- 缓存版本号改为 `ps4`

### 未完成

- 投递区编号依赖城镇数据的顺序；以后增删城镇或邮区，旧单号会对应到别的路线
- 值班台加写的阿特利尔语记录写进 `post/data/mail.json`，同样要过 `node lang/check.mjs`
- 「邮编」仍写作 postkoda（审定为要改）；邮资等数字待确认

---

## v0.32.0 — 2026-12-09 | 邮政子站：查件追踪；阿特利尔语重译

### 修改内容

- 新增查件追踪页 `post/track.html`（导航第一项）：
  - 单号仿万国邮联格式：两个字母、八位序号、一位校验数字加 AT（如 CL 1150 1570 7 AT）。第一个字母是种类：C 包裹、R 挂号信、L 法定专递、V 回寄挂号。校验数字按万国邮联的加权算法
  - 全程由单号推算，所有人看到同样的记录：交寄局 → 本省邮件处理中心 → 铁路或航空运输 → 寄达省处理中心 → 派送 → 签收；每个单号每 420 天轮换一次，网上保留 52 天
  - 接入已有系统：寄达地遇停送日、红色预警顺延投递并写进记录，橙色预警或停电写「可能延误」；荒野投递区留局待领（保管 26 日）；法定专递须本人出示身份证件签收，不在时留通知单（保管 13 日）；回寄挂号原样寄回寄件人
  - 显示四段进度、种类、寄自与寄往（只到邮区）、交寄时间、预计送达和完整的邮件记录；页面上每天给出三个示例单号（已送达、运输中、刚受理）
  - 首页搜索框同时接受单号、邮编和城镇名，输入单号自动转到查件页
- 阿特利尔语全部重译，逐句对应中文：
  - 发现原文把「包裹」写作 kasta，与进行体标记 kasta 同形；「法定专递」没有用已登记的 leksskrimo；「正常」误用 klara（浅、明亮）；「大型信件」用了 gorkik（山地的）。均已改正
  - 改用已有词：邮局 servomela de Skrimos、邮件处理中心 magra de Skrimos、延误 tardal、邮资 kosta、受理 aksepa、监督 inspekta、通知单 klamal、保管 korda、单号 numer
  - 阿特利尔语界面不再出现中文：省名、邮区名改用气象厅地图上的拉丁写法；停电原因改用 Elektromerkal
- 新造三个词，登记为待审（`lang/words.json`）：skrimkargra（包裹）、gravanta（重量，替代未登记的 Peso）、skrimfendala（邮筒）
- 示例编码 CA、SY、KR 加入检查脚本的忽略表
- 三页缓存版本号改为 `ps3`

### 未完成

- skrimkargra、gravanta、skrimfendala 待作者审定
- 「邮编」仍写作 postkoda（审定为要改）；邮资等数字待确认

---

## v0.31.1 — 2026-12-09 | 邮政子站改为现代简约商业风格

### 修改内容

- 作者认为邮政子站与电力公司子站外观雷同，按现代简约商业网站重做外观；数据接入与查询逻辑不变
- `post/style.css` 整份重写：
  - 白底半透明吸顶细页眉，菜单改为文字链接，去掉深色通栏导航
  - 首页大标题区：宽体大字问句「今天能送到吗？」，胶囊形搜索框；右侧大幅路线 S 图形，页面加载时画线一次（尊重减少动态效果设置），手机上淡化为背景
  - 全国投递数字改为大号数字加竖分隔线；常用服务改为带邮资的列表行
  - 邮资页改为左侧吸顶目录加右侧价目表，邮资列右对齐；包裹表改为「重量、送达、邮资」顺序
  - 投递动态的日期切换改为分段控件
  - 页脚改为浅薄荷绿底，底部为超大字标「skrimos.」
- `post/app.js`：页眉、首页、邮资页、投递动态的结构随之调整；寄包裹说明改写，避开未登记的 peso
- 三页的样式与脚本缓存版本号改为 `ps2`
- `post/logo-white.svg` 已不在页面中使用，保留备用

### 未完成

- 发现邮资表表头「重量」写作 Peso，这个词不在词库里（因首字母大写未被检查脚本拦下），待作者定词
- 上一版的两项待定（邮资等数字、postkoda）仍未定

---

## v0.31.0 — 2026-12-09 | 阿特利尔邮政子站

### 修改内容

- 新增阿特利尔邮政子站 `post/`（`index.html` 查邮编与投递、`rates.html` 邮资与寄件、`status.html` 投递动态、`app.js`、`style.css`）
- 标志按作者选定的方案：路线 S 图形加字标「skrimos.」（`post/mark.svg`、`post/logo.svg` 应用图标、`post/logo-white.svg` 页脚），主色邮政绿 #0F6B45、送达绿 #5FA27D，不用红色；设计稿在 Claude Design 画布「阿特利尔邮政标志」
- 接入已有系统：
  - 全国邮编：`gov/postcode.js` 与值班台维护的 `gov/data/postcodes.json`，可按完整邮编、只填前半段或城镇名查询；荒野投递区与人工投递点照常识别
  - 国家气象厅预警：红色预警省份暂停投递、邮件留局，橙色预警可能延误
  - 全国事件表 `weather/data/script.json`：值班台发布的大停电、局部停电，柜台暂停营业、投递可能延误
  - 节日停送日：建国纪念日、圣安卡洛斯日、新年（与能源部邮政页一致）；停送日电报照常
- 投递动态页可看今后四天各城镇的暂停与延误；首页显示全国正常、延误、暂停的城镇数
- 邮资与寄件页：信件、包裹、挂号与保价、法定专递、回寄挂号（邮戳作时间凭证，公司不作说明）、国际邮件（不受理寄往拉尔斯）、电报、禁寄物品
- 接入政府网站：政府机构页「公营企业」加阿特利尔邮政；能源部下属机构与邮政页链接到子站；跳转页把 `post/` 识别为公营法定公司，离站时说明不是政府网站
- 检查脚本 `lang/check.mjs` 的扫描范围加上 `post/`；新文本未造新词

### 未完成

- 邮资、收寄时间、客服电话 108、保管期限等数字为新设定，待作者确认
- 「邮编」仍写作 postkoda（审定为要改）；邮政名已定为 Skrimos，邮编的阿特利尔语词待定

---

## v0.30.1 — 2026-12-09 | 政府机构页补回联邦交通局；自动运行检查

### 修改内容

- 政府机构页「专业机构」一栏补上联邦交通局（`gov/orgs.js`），与国家气象厅并列
- 自动运行检查：本地运行 `weather/tools/generate.mjs` 和 `gov/tools/gazette.mjs` 均正常；GitHub 上「发布天气预报」最近各次运行都成功
- `.github/workflows/weather.yml` 的触发路径加上 `gov/data/yearly.js` 和 `gov/data/heat.js`：公报年度公文移到这两个文件后，修改它们也会立即重新生成公报

### 遗留问题

- 定时任务（每 3 小时）在 AG 2093 年 12 月 9 日 03:49（UTC）之后没有再触发，推送触发的运行正常。可能是 GitHub 定时任务延迟，需继续观察

---

## v0.30.0 — 2026-12-09 | 六部二级页面按国防部标准加详

### 修改内容

- 外事与外交部、教育与科学部、财政、劳动与经济部、能源、工业与基础设施部、卫生、农业与环境部、内政与司法部的二级页面，按国防部样板加详，使用警示、提示框、联系方式等组件：
  - 外交：旅行保险、建议的判定方式、在国外去世、领事处联系方式、认证只证明签名、翻译、签证种类、入境不保证、旅游税额与例子
  - 教育：在校时升为红色预警、停课不补课、入学年龄与义务教育、转学、面谈形式、公立大学免学费、受试者权利、违规研究的后果、举报后的流程与防报复
  - 财政：个人所得税分段税率、逾期与延期、更正；预算编制与审计流程；配额内容、搬家或添丁自动调整；工时、加班、年假、解雇通知期与无效解雇；登记后自动税务登记、雇人；军用票兑换比率与破损票
  - 能源：负荷过高时的保障顺序、本户故障说明；医疗设备优先供电与备用电池；停暖时的安全；账单与缴费方式、冬季不因欠费断供；冬季行车；国内统一邮资与留局待领；拆阅他人信件的责任；主动申报不追究、被改造者的免费治疗
  - 卫生：琥珀线分档与查询方式、跨年度计算；绿色通道条件、处方与取药；低温症状与等待救援时的处理、三支族群耐寒差异；维生素 D 剂量与冬季缺乏的原因；检查结果公示与停业整改；开发恢复区说明
  - 内政：出生、死亡、婚姻登记的细则（死亡信息自动转送各部门）；护照照片要求与有效期；公共避寒点、邻里互助；狩猎考核内容与违规后果；庇护申请期间的居住、保障、翻译与法律援助；警察投诉的调查流程与防报复
- 新文本未造新词，检查脚本「未登记 0、已弃用 0」；51 个页面逐一打开，没有脚本错误

### 未完成

- 新写入的数字与做法（税率分档、琥珀线分档、旅游税额、签证停留天数、护照有效期、考核费等）列在审定表「二级页面待定」，等作者确认

---

## v0.29.1 — 2026-12-09 | 指南页加宽、字号按英国政府网站；国防部页面加详

### 修改内容

- 全站内容宽度由 960px 加宽到 1180px（`gov/gov.css`）
- 指南页字号与间距参照英国政府网站：正文 19px、摘要 24px、节标题 32px、小标题 24px；中文行高放宽到 1.8；对照模式下阿特利尔语与中文之间留出间距
- 新增四种正文组件（`gov/gov.js`）：警示（`w`，带感叹号）、提示框（`i`）、联系方式（`c`）、可展开的补充说明（`d`）
- 国防部页面加详：未爆弹药补充警示、打电话前的说明、在家里发现时怎么办、收藏和买卖；求救桩补充桩坏了怎么办和损坏的后果；训练赔偿的寄送和核实；寻找失踪军人补充档案处联系方式和核对耗时的说明；投降权补充举报信写法和监察委员会向议会报告

---

## v0.29.0 — 2026-12-09 | 七部二级页面全部改为指南格式

### 修改内容

- 外事与外交部（`eks.js`）、教育与科学部（`ens.js`）、财政、劳动与经济部（`fis.js`）、能源、工业与基础设施部（`for.js`）、卫生、农业与环境部（`sal.js`）、内政与司法部（`siv.js`）共 35 个二级页面，与国防部一样改为仿英国政府网站的指南格式：摘要、发布信息、目录、分节正文、更新记录、右栏相关内容
- 原有事实与译文原样保留，按读者要办的事分节；适当补充：
  - 外交：四级旅行建议的含义、出发前准备、撤离与被捕后的权利、不能认证的文书、入境检查、旅游税谁缴怎么缴
  - 教育：橙色预警与假期、无出生证明时先入学、辅导保密、同时申请几所大学
  - 财政：没收到申报表怎么办、基本生活保障被削减时的举报途径、劳动争议步骤、企业变更与注销、军用票截止后不再兑换
  - 能源：热源说明、负荷高时怎么做、电力公司停电查询链接、城际公路说明
  - 卫生：琥珀线清零、举报前先就医、进入荒野的安全提示（链接求救桩）
  - 内政：国外遗失护照、看望邻居、投诉受理期限
- 各页面之间加了互相链接（签证、求救桩、实弹训练时间、基本生活保障等）
- `siv.js` 里没有用到的旧「恢复公民身份」条目删除（页面一直由 `siv-back.js` 提供）
- 新文本未造新词，检查脚本「未登记 0、已弃用 0」；51 个部门页面与二级页面逐一打开，没有脚本错误

### 未完成

- 新补充的具体做法列在审定表「二级页面待定」页，等作者确认

---

## v0.28.1 — 2026-12-09 | 指南页改为英国政府网站样式；修复目录遮挡；审定表结果入库

### 修改内容

- 指南页（`gov/gov.js`、`gov/gov.css`）仿英国政府网站的指南页重排：
  - 标题区上方标出文种（办事指南、声明）
  - 正文开头是摘要，下面是发布信息（发布单位、发布日期、最后更新、依据、参考编号），取代原来的表格
  - 目录放在正文顶部，用破折号列出，不再固定在右栏
  - 章节标题去掉编号；实时内容（如训练时间表）作为第一节，并列进目录
  - 文末是「打印本页」和「本页更新记录」，更新记录可以展开
  - 右栏改为「相关内容」，列出本部门的其他服务
- 修复：右栏目录固定在屏幕上，滚动时会盖住下面的部门服务列表（用户截图）；目录移到正文后问题消失
- 审定表「重译新词」：36 个词定为正典；komunik 改为 generik（药品页、铁路普通席）
- 核武器页文种标为「声明」

---

## v0.28.0 — 2026-12-09 | 二级页面重写：国防部样板

### 修改内容

- 国防部九个二级页面（`gov/dept/def.js`）全部改为办事指南格式，与「恢复公民身份」指南同一套骨架：摘要、文件编号（DEF/G-01 至 G-08，核武器声明为 DEF/S-01）、主管、依据、适用日期、分章正文、修订记录
  - 发现未爆弹药：哪里可能有、识别、处置步骤、报警要说的内容、排爆队到场后的流程、施工单位须知
  - 求救桩：桩的构造和多语种说明、遇险步骤、按下后由边境警察和搜救队响应（原文写成军队，按设定更正）、庇护、设立缘由、爱护求救桩
  - 实弹训练时间：训练场名单、禁入范围、停训日子、误入时怎么做、损失赔偿；时间表保留在页面里
  - 红色预警时军队做什么：出动条件（含天灾临时命令）、军队做与不做的事、怎么求助
  - 征兵考试：谁参加、怎么分配、匿名阅卷与复核、报名；依据写为《兵役法》（起草中）
  - 寻找失踪的军人：适用范围（不问当时在哪一边）、申请材料、基因比对、回信期限与安葬费用、地址
  - 四军、投降的权利、关于核武器：补充职责、指挥关系、举报与背景
- 指南页面（`gov/gov.js`）：可以显示实时内容（如训练时间表）；目录下方加上本部门的服务列表，方便在二级页面之间切换
- 「打印本指南」「打印或存为 PDF」的阿特利尔语原为 Porta su torma（porta 是「门」），改为 Fara un torma
- 训练场「奥斯特沃恩近海」所属地区由「叙拉古省」改为「叙拉古特别行政区」（叙拉古不是省，原写法使天气预警对它永远不生效）
- 新文本未造新词，检查脚本「未登记 0、已弃用 0」

### 未完成

- 其余六个部的二级页面尚未改写
- 新写入的具体做法（到场时限、禁入范围、复核期限、安葬费用等）列在审定表「二级页面待定」页，等作者确认

---

## v0.27.0 — 2026-12-09 | 联邦公报公文重写

### 修改内容

- 每年固定刊登的公文从 `gov/tools/gazette.mjs` 移到新文件 `gov/data/yearly.js`（与 `heat.js` 同样的写法），并按正式公文格式重写：标题（关于……的规定/通告）、主送、导语（依据和目的）、逐条正文、结语「特此通告」、附注（联系单位）
  - 假期规定：写明依据《阿特利尔行政法》和行政院会议表决日期；补上值班表报备、紧急服务照常、假期加班一个月内补休
  - 年末值班通告：去掉「工作可以停，家不能停」一类口语；改为公文办结期限、昼夜值班与带班、值班表报备、一小时内报告突发事件
  - 圣火通告：传递时间与路线、队伍前后 500 米限速 40 公里、封闭车道每次不超过 30 分钟、路况发布渠道
  - 军队勤务通告：停止实弹和夜间训练、执勤人员补休、离营归营时间、随身证件与召回
  - 门廊灯通告：不燃底座、与可燃物相距一米、无人时熄灭、楼道禁用明火、发生火情的处置、市议会 12 月 18 日前分发
  - 建国纪念通告：纪念仪式、默哀一分钟、当日照常上班；国训照录古典语原文
- 供暖通告：主送补上漏译的「叙拉古特别行政区政府」；罚则一句原先压缩成大意，改为逐句对应；补结语和附注
- 公报排版（`gov/gov.js`、`gov/gov.css`）：法令和命令仍编「第 n 条」；通告不分章时编「一、二、」，分章时每章重新编「（一）（二）」；新增结语、附注（与落款印在一起，不单独跨页）、抄送
- 值班台人工公文（`gov/desk.js`）：新增导语、结语、附注、抄送四栏，中文和阿特利尔语都要填
- 已刊出的 AG 2093 年第 48 至 51 号公报按新文本同步（文号、日期不变）
- 新文本未造新词，检查脚本「未登记 0、已弃用 0」

### 未完成

- 新写进去的具体数字和做法（限速、距离、时限、默哀、纪念仪式等）属于新设定，等作者确认
- 「叙拉古特别行政区政府」暂译 al goverkorpa de Syrakuse，特别行政区还没有正式的阿特利尔语名
- 消防报警电话还没有设定，门廊灯通告只写「报告消防部门」
- 天灾临时命令和追认决定格式本来就较完整，这次没动

---

## v0.26.0 — 2026-12-09 | 检修 mekkorda；被压缩的阿特利尔语逐句重译

### 修改内容

- 「检修」从 kordal（绳）改为 mekkorda（mek- + korda），作者选定；`power/app.js` 20 处
- 被压缩成大意的阿特利尔语逐句重译，按 `lang/README.md`「逐句对应中文」：
  - 铁路：报站广播 announce()、车票与乘车说明（`rail/app.js`）
  - 七部与恢复公民身份指南：`gov/dept/def.js`、`eks.js`、`ens.js`、`fis.js`、`for.js`、`sal.js`、`siv.js`、`siv-back.js`
  - 法规、供暖通告、联邦公报模板与存档：`gov/laws.js`、`gov/data/heat.js`、`gov/tools/gazette.mjs`、`gov/data/gazette.json`
  - 首页、机构名录、跳转页：`gov/gov.js`、`gov/orgs.js`、`gov/go.js`
  - 气象厅：`weather/i18n.js`、`app.js`（含雷达一句）、`fields.js`、`quake.js`
  - 交通局与电力公司：`transport/app.js`、`transport/live.js`、`power/app.js`（海底电缆、优先供电住户登记）
- 压缩句从约 625 处降到 100 处；剩下的是专名、地名表、部长头衔、人名、程序代号（`desk.js` 字段类型、`script.json` 类型），按规则不改
- `lang/words.json`：重译用到的新词 37 个登记为「待审」（arktal、bioarmika、dentira、dovit、esiramek、fendala、fumral、fungala、interna、intra、keltorma、komunik、konmolda、korpomek、lumpikra、mekana、melavivanta、nalforsa、nordlogor、nuklik、numramek、pagaltorma、parlomek、permant、pikramek、prepara、remolda、resulta、Revoltal、sekurik、sivil、skridit、spiral、stasraplanka、transparlor、ulvanta、velkarik）；mekkorda 定为正典
- 顺手修正：`porta`（门）误作「携带」，改为 trava ko

### 未完成

- 37 个待审新词等作者审定；其中 intra、sivil、dovit 是两音节，可能需要按新层规则加长
- mekkorda 尚未写进 `lang/manual.md`，下次手册更新时补
- 检查脚本跳过含中文的嵌套模板字符串，报站一句的新词是手工登记的

---

## v0.25.1 — 2026-12-09 | 「政府」gover 改为 Goverkorpa

### 修改内容

- 「政府」单用的 gover（手册里 gover- 只作词根）改为 Goverkorpa（gover- + korpo，仿 merkorpa、obrakorpa），作者选定
  - 页头、网页标题、跳转页：Gover de Ataliar → Goverkorpa de Ataliar
  - 其余 20 处：al ofras de goverkorpa、al goverkorpas de kantra（省政府）等，涉及 `gov/go.js`、`gov/gov.js`、`gov/orgs.js`、`gov/data/heat.js`、`gov/data/gazette.json`、`gov/dept/eks.js`、`fis.js`、`for.js`、`siv.js`、`weather/i18n.js`
  - 代码里的机构代号 org: 'gover'、ORG、PRE 等不是阿特利尔语，不改
- `lang/manual.md` §2.5.2、§2.5.3 补入 Goverkorpa；`lang/words.json` 登记 Goverkorpa 为正典，gover 弃用

---

## v0.25.0 — 2026-12-09 | 同形词拆分，新词上线

### 修改内容

- 按审定表「新词候选」换词，全站 24 个文件：
  - 问 kvera → kverido（kvera 只作「谁」）；考试 → provanta；申请 petro/kvera → prevalo（申请人 prevalor，申请书 prevalal）
  - 进行体 kesta → kasta（36 处）；雪 nivra → nevora（连带 nevoratorva、nevoramek、nevorakada、nevoragaror）
  - 命令 norva → nordaro，norval → nordaral，Urgentnorval → Urgentnordaral；想要 volu → volenu（volu 只作敬称「他」）
  - 救援 salvakorda、庇护 asilkorda（取代 skudal、asila）；治安 sekurte；skudal 误作「绳」的两处改回手册的 kordal
  - 联合沃尔 Konkeltal de Vol；野生动物 vildavivanta；应急广播 Urgentradio；追究 punital；用人单位 obrakorpa；居民 melasidon
  - 药品统一 medikmo，「医疗」用 medikal；求救桩统一 klamek，klamal 只作「呼叫、通知」
  - 另修五处同形误用：外交部 Norva、停电页「检查邻居」、首页「申请公开文件」、电力公司「正在检修/停电」、气象厅「原因」（Kvera → Kvelo）
- `lang/manual.md` 升为 v8.2：§3.1 kasta、§3.3 说明、第六章 kverido/nordaro/prevalo/sekra、§3.7 volenu、§5.3 nevora、§5.6 medikor/medikal、§5.10 vinelda、§5.13 legiona、§3.10 en verda、§2.5.2 Urgentnordaral、§2.5.3 补七部与两院
- `lang/words.json`：新词 26 个登记为正典，旧词 21 个弃用并写明替代词；paga（支付）、leksmo（法律）/leksal（法令）定为正典
- `lang/check.mjs`：弃用词不再算作已知词

### 未完成

- 邮编 postkoda 等邮政名定下后再改
- korda（守护/心脏）作者决定不处理
- 电力公司把 kordal（绳）用作「检修」，需另起新词
- 检查脚本分不出同形词的误用（kvera、kesta、nivra、norva、seka、volu），写到这几个词要人工复核

---

## v0.24.1 — 2026-12-09 | 按审定表更新词库

### 修改内容

- `lang/words.json`：按「GOV.AT 阿特利尔语新词审定表」更新。收录的 242 个词改为正典；要改 11 个、再议 4 个；marova、kasa 弃用（改用手册的 tidra、dorva）；同形冲突各组记下审定结果（改手册／两边都改）
- `lang/check.mjs`：新增「要改」「再议」两种状态，单独列出，不算错误
- 网站上不需要新词就能改的几处：
  - `gov/dept/def.js`「不看家族……」kvera → miri
  - `gov/dept/siv-back.js`「常见情形」Al kveras → Kve povu esta
  - `weather/i18n.js`「告诉家人」Parla vi al kasa → Parlo vi al dorva；潮汐 Marova → Tidra（三处）

### 未完成

- 要改、再议的词，以及同形冲突各组，等作者从候选新词里选定后再替换
- kvera 作「申请」的各处原定改为 petro，但 petro 本身被审定为要改，等「申请」的新词定下后一起改；「考试」kveral 同理

---

## v0.24.0 — 2026-12-09 | 阿特利尔语词库

### 修改内容

- 新增 `lang/`，仓库里唯一的阿特利尔语词库
  - `lang/manual.md`：手册 v8.1 底稿。即项目里的 v8，加上找回的 §3.9 引语与转述、§3.10 话语标记、§4.2 时间表达（2026-08-21 写入过 v8 的 docx，但项目里那份没有）；例句里 sidoni、kini、viska、deva 四处旧拼写按正文更正，§3.6 例句 parla 改 parlo
  - `lang/words.json`：手册以外的 259 个网站用词（全部待审，kavokana、publika 弃用）、古典语、国名、11 组同形冲突、239 个专名、忽略的代码词
  - `lang/check.mjs`：扫描网站上的阿特利尔语，列出未登记和已弃用的词
  - `lang/README.md`：造词流程、词长规则（甲：新层至少三音节；丙：数词和语法词不动、改实词）、古典语与国名
- `CLAUDE.md`：新增「阿特利尔语」一节
- 国名统一为 Ataliar Federik Republal：`gov/gov.js`（页脚）、`gov/go.js`（跳转页）、`weather/i18n.js`、`gov/tools/gazette.mjs`（建国日公报）
- 拼写更正：`gov/orgs.js`、`gov/dept/fis.js` 宪法法庭 Konstitribunal → Konstittribunal；`weather/i18n.js` 未来四天 Keska kanas → Kes kanas；`gov/dept/def.js` 昨天 kavokana → antekana

### 架构

- 词库 = `lang/manual.md` + `lang/words.json`，检查脚本每次运行都直接读取两者，不生成中间文件
- 古典语句子登记在 `words.json` 的 `classical.phrases`，检查时跳过

### 未完成

- 259 个待审词等作者在「GOV.AT 阿特利尔语新词审定表」里审定后同步
- kvera 误用（考试、检查、情形）与「申请」改 petro 等，等审定表结果
- 同形冲突各组的新词待定；kvera 一组作者决定暂不处理
- 翻译压缩：报站（`rail/app.js`）、各部页面、`weather/i18n.js` 的 law 行（只译了国名）等，需按中文逐句重译

---

## v0.23.1 — 2026-12-09 | 电力公司标志定稿

### 修改内容

- `power/logo.svg`、`power/logo-white.svg`：定为第一稿（字母 A 与三道电线，深蓝方底白色图形），此后不再更改

---

## v0.23.0 — 2026-12-09 | 电力公司正式标志

### 修改内容

- `power/logo.svg`、`power/logo-white.svg`：换成作者的新方案（方块里三道线由竖转斜再向右分开，灵感来自电路板与叶脉，象征清洁电力），改为深蓝 #022F5E

---

## v0.22.4 — 2026-12-09 | 电力公司主色统一

### 修改内容

- `power/style.css`、`power/app.js`：网站主色由 #13294B 改为标志的 #022F5E（导航、页脚、标题、电网地图骨干线）

---

## v0.22.3 — 2026-12-09 | 电力公司标志改回第一稿

### 修改内容

- `power/logo.svg`、`power/logo-white.svg`：改回作者第一稿（字母 A 与三道电线），做成深蓝方底、白色图形

---

## v0.22.2 — 2026-12-09 | 电力公司标志第二稿

### 修改内容

- `power/logo.svg`、`power/logo-white.svg`：按作者第二稿（方底、白色 A、三道电线带闪电折口）重新绘制为矢量，统一笔画、间距和折口位置

---

## v0.22.1 — 2026-12-09 | 电力公司新标志

### 修改内容

- `power/logo.svg`、`power/logo-white.svg`：换成作者设计的标志（字母 A 与三道电线），由原图描成矢量

---

## v0.22.0 — 2026-12-09 | 值班台接入全国事件与联邦公报

### 修改内容

- `gov/desk.js`、`gov/desk.html`：值班台改为三栏
  - **全国事件**（`weather/data/script.json`）：寒潮、磁暴、地震、大停电、局部停电，可新增、修改、删除；日期按 26 天一月、28 小时一天校验，城镇和投递区都会核对
  - **联邦公报**（`gov/data/manual.json`）：人工公文，中文与阿特利尔语逐段对应，`#` 开头为章节；已刊出的只读；天灾临时命令自动改由联邦主席签发
  - **邮政编码**（`gov/data/postcodes.json`）：同上一版
  - 每栏单独「发布」，发布全国事件或公报后自动程序会重新发布天气与公报；手机上表格改为逐行显示
- `power/app.js`：读取全国事件表里的大停电（按城镇）与局部停电（按投递区）；跨日停电显示恢复的日期；各投递区户数按城市大小估算
- `gov/postcode.js`：温尔斯特省归入中部高原（西部 16、高原 13、东部 13）

### 架构

- 全国事件表就是天气剧本 `weather/data/script.json`，各站从这里读取。停电类事件用 `from2`/`to2`，不进入天气计算

### 未完成

- 铁路、交通局尚未读取停电事件；人事、法案等其他人工内容

---

## v0.21.0 — 2026-12-09 | 全国邮政编码与值班台

### 修改内容

- `gov/postcode.js`：**新建**，全国共用的邮政编码模块。42 个邮区（41 省 + 叙拉古特别行政区，代码沿用邮政制度设定），城镇投递区 1–29、荒野投递区 30 以上；格式 `SY12 4KR`。城镇投递区由城市数据推算（叙拉古 28 个），共 639 个投递区
- `gov/data/postcodes.json`：**新建**，人工维护的荒野投递点（巡护站、气象站、求救桩维护基地等），覆盖推算结果
- `gov/desk.html`、`gov/desk.js`：**新建**值班台（统一后台）第一栏「邮政编码」：查邮编、按邮区浏览投递区、新增或删除荒野投递点，用 GitHub 令牌保存到仓库；不登录只能浏览
- `power/app.js`：查询改为「邮编或城镇」；停电与检修落到投递区和扇区；荒野投递区显示独立供电；邮编错误分别提示
- `weather/tools/bump.mjs`：也给 `desk.js` 换版本号

### 架构

- 邮政编码 = 推算部分（`gov/postcode.js`）+ 人工部分（`gov/data/postcodes.json`）。各站只读这两处，后台只写后者

### 未完成

- 街道名称；邮政公司子站；全国事件表接入值班台

---

## v0.20.0 — 2026-12-09 | 电力公司补全阿特利尔语，加入核电站

### 修改内容

- `power/app.js`：阿特利尔语版全部改写为完整句子，新造约 30 个词（见对话记录与词表待审）
- 电站加入 3 座核电站（维尔米斯、纳尔凯斯、敦洛克），共 24 座；电站按月轮流停机检修，核电站顺带换料，停机期间由备用电锅炉供热
- 查询结果的"供电"改为供电区与变电站，不再写电从哪座电站来
- `power/style.css`：核电站图例、停机状态颜色

### 未完成

- 邮编系统与统一后台

---

## v0.19.0 — 2026-12-09 | 阿特利尔国家电力公司重建

### 修改内容

- `power/`：**新建**子站，三页：查询停电（`index.html`）、停电与检修（`outages.html`）、用电服务（`help.html`）；自有标志 `logo.svg`
  - 查询停电：选城镇，看现在有没有电、供电来自哪座电站、暖气由谁供应、今后五天的计划检修
  - 停电与检修：电网地图（超导骨干网沿干线走廊，区域高压网沿区域线走廊，配电线和海底电缆接到只通公路的城镇和海岛），故障停电、计划检修、电站与供热
  - 用电服务：停电了怎么办、优先供电登记、电价与配额、开户过户、计划检修通知、关于本公司
- 故障停电由各城镇当天天气推算，计划检修按日期推算，所有人看到同样的结果
- `Outside_Gov_service/national-power-company.html`：改为跳转到新站
- `gov/orgs.js`：机构名录链接改到新站
- `gov/go.js`：加入电力公司；前往电力公司显示公司名，不显示国家标识，也不要求确认
- `weather/tools/bump.mjs`：也给 `power/` 和 `net.js` 换版本号

### 架构

- 电力公司子站读取铁路的线路（`rail/net.js`）和气象厅的数据，不另存电网数据

### 未完成

- 停电专线 105、电站选址（聚变电站在主要城市，地热电站在高原各省省会）待确认
- 全国事件表建成后，大停电等事件应当覆盖推算结果

---

## v0.18.0 — 2026-12-09 | 国家铁路补上区域线

### 修改内容

- `rail/tools/branch.mjs`：**新建**。按公路网推出区域线：沿公路设站，干线已经通的路段不重复；太长的线在沿途较大的城镇拆开，首尾相接的短线合并
- `rail/branch.js`：**生成**62 条区域线（R 字头），铁路从 56 座城镇扩到 180 座；路尽头的小镇和两座海岛（8 处）只通公路或渡轮
- `rail/net.js`：区域线并入 `LINES`，另导出 `TRUNK`、`REGIONAL`、`ROAD_ONLY`
- `rail/app.js`、`rail/style.css`：运行情况只逐条列干线，区域线合成一行，受影响的收在下面；地图上区域线是细灰线，区域列车放大后才显示；乘车指南列出不通火车的城镇
- `transport/app.js`：公共交通页同样只列干线，加一行区域线汇总
- `gov/gov.js`：首页火车状况只看干线

### 架构

- 改了公路网以后，运行 `node rail/tools/branch.mjs` 重新生成区域线

### 未完成

- 区域线目前以起止站命名，以后可以起正式线名
- 输电网、热网按同样的三级结构做

---

## v0.17.0 — 2026-12-08 | 跳转画面改为国家标识

### 修改内容

- `gov/go.js`：撤下路牌。加载、旧网址迁移和政府机构之间的跳转改用国家标识（国旗、国名、国训）；前往国家铁路须先确认离开政府网站。404 不变

### 架构

- 独立公司的网站加载时不显示国旗

---

## v0.16.0 — 2026-12-08 | 跳转、加载与 404 画面

### 修改内容

- `gov/go.js`：**新建**。去另一个机构的网站时显示路牌，网页准备期间显示加载画面，超过 15 秒可以重试
- `404.html`：**新建**找不到页面，可搜索、可返回首页
- 十七个旧网址改用同一套跳转画面

### 架构

- 各应用页在 `#app` 之后同步加载 `gov/go.js`；样式类名为 `gogo`，避免与各站冲突
- 首页支持 `?q=` 直接搜索

---

## v0.15.0 — 2026-12-08 | 联邦公报改为纸面版式

### 修改内容

- `gazette.html`、`gov/gov.js`、`gov/gov.css`：公报按 Claude Design 的设计稿排成 A4 纸，自动分页，可打印或存为 PDF；目录页改为一期一张纸
- `gov/seal/`：**新增**国旗与各机关印章

### 架构

- 窄屏不分页，整期排成一张长纸

---

## v0.14.0 — 2026-12-08 | 法规库与二级页面样板

### 修改内容

- `laws.html`、`gov/laws.js`：**新建**法规库，收录 18 部法律，《公民身份法》第四章已有条文
- `gov/dept/siv-back.js`：办事指南样板《恢复公民身份》，分九章，带目录、依据和修订记录
- `gov/data/heat.js`：通告样板《冬季供暖》，编入联邦公报，带主送机关和分章条款
- 全站更正与《参考手册》冲突的词，启用新审定的行政法律词汇

### 架构

- 服务说明带 `ch` 字段时按分章指南显示；公报条目带 `to`、`pre` 字段时按正式公文显示

### 未完成

- 其余二级页面按样板改写，见 issue #1、#2

---

## v0.13.1 — 2026-12-08 | 失踪军人改用基因比对

### 修改内容

- `gov/dept/def.js`：寻找失踪军人不再以气味作辨认依据，改为基因比对

---

## v0.13.0 — 2026-12-08 | 七部门面完成

### 修改内容

- `home-affairs.html`、`foreign-affairs.html`、`economy.html`、`infrastructure.html`、`education.html`、`health.html`：**新建**其余六部，内容在 `gov/dept/`
- `Centeral_Gov_service/`：十一个旧部门页改为跳转
- `gov/tools/gazette.mjs`：天灾改由联邦主席发布临时命令，次日由行政院追认
- 首页与机构目录的链接改到新页面

### 架构

- 供热负荷跟随气温，停课与低温健康警报跟随气象厅预警，税期、邮件停送与办公时间跟随历法

### 未完成

- 公文文风需要更严肃、更具体，见 issue #1
- 最高法院、议会等独立机构仍是旧页面

---

## v0.12.0 — 2026-12-08 | 七部门面样板：国防部

### 修改内容

- `defence.html`：**新建**国防部门面与九项服务说明（`?s=` 切换），内容在 `gov/dept/def.js`
- `gov/gov.js`、`gov/gov.css`：新增部门骨架，七部共用，各部自带颜色
- `Centeral_Gov_service/ministry-of-defence.html`、`urban-assault-group.html`：改为跳转
- `gov/tools/gazette.mjs`：每年 12 月 10 日刊出国防部的节日勤务通告

### 架构

- 救援部队状态与实弹训练跟随气象厅预警自动变化
- 新增一个部：写 `gov/dept/xxx.js`，在 `gov.js` 的 `DEPT` 登记，再复制一个 html

### 未完成

- 其余六部

---

## v0.11.0 — 2026-12-08 | GOV.AT 重构第一步

### 修改内容

- `gov/`：**新建**。`gov.js` 与 `gov.css` 是全站共用的页眉、页脚、语言切换与预警横幅，`orgs.js` 是机构名录，`tools/gazette.mjs` 自动编印联邦公报
- `index.html`、`departments.html`：按原有界面风格重写，机构改为行政院与七部，首次打开显示阿特利尔语
- `gazette.html`：**新建**联邦公报；`news.html` 改为跳转
- `rail/`：运行情况显示行政院是否已认定天灾
- `weather/`、`transport/`、`rail/`：改正不合《参考手册》v8 的词，首次打开显示阿特利尔语
- `time-service.html`：修复失效的链接

### 架构

- 气象厅发布预报之后，Actions 接着编印公报。红色预警触发行政院令，认定天灾；已刊出的公报不再改动
- 人工公文写在 `gov/data/manual.json`，以后由后台写入

### 未完成

- 七部与独立机构暂时链到旧页面
- 登录与注册入口已从首页移除，等后台完成后再接回

---

## v0.10.0 — 2026-12-08 | 阿特利尔国家铁路独立官网

### 修改内容

- `rail/`：**新建**国家铁路官网，不再使用政府网站的外观。查车次与出票、车站大屏、单趟列车追踪与报站、运行地图、车票与退款、乘车指南
- `Outside_Gov_service/ANR.html`：改为跳转到新官网，去掉"隶属于联邦交通部"
- `transport/`：铁路线路改为从 `rail/net.js` 读取
- `departments.html`、`weather/tools/bump.mjs`：更新链接与版本号脚本

### 架构

- 时刻表写在 `rail/net.js`，由线路自动推算；晚点与停运取自气象厅引擎，按日期固定

### 未完成

- 除叙拉古–米斯特干线的里程碑数据外，其余线路、车次和票价为草拟
- 全站按叙拉古时间，未做五个时区换算

---

## v0.9.2 — 2026-12-08 | 补全阿特利尔语

### 修改内容

- `transport/app.js`、`transport/live.js`、`transport/zoom.js`：补全阿特利尔语，机构名、时钟、页面标题、除雪车名字与遇险指引都随语言切换；交通词汇改用参考手册里的词
- `weather/app.js`、`weather/i18n.js`、`weather/guide.js`：补全气象厅残余的中文，包括机构名、页面标题、单位与预警指引

### 未完成

- 参考手册没有的词为暂拟：klosmo 栏杆、reforgal 施工、trumbal 事故、tardal 延误、miramek 公路屏

---

## v0.9.1 — 2026-12-08 | 交通局标志与公路屏

### 修改内容

- `transport/logo.svg`：重新设计标志
- `transport/app.js`、`transport/style.css`：公路屏改为显示里程、行车时间、封路、事故与天气；祝福语只留在出城路牌上

---

## v0.9.0 — 2026-12-08 | 联邦交通局

### 修改内容

- `transport/`：**新建**联邦交通局网站。`index.html` 实时路况地图、计划行程与出行通告，`winter.html` 除雪车追踪，`public-transport.html` 铁路渡轮航空，`emergency.html` 遇险指引
- `weather/roadnet.js`：**新建**，路况、封路与查路线的共用模块
- `weather/tools/bump.mjs`：同时更新交通局的版本号
- `index.html`：政府机关列表新增联邦交通局

### 架构

- 交通局直接读取气象厅的引擎与数据，路况、封路与气象厅一致

### 未完成

- 气象厅的道路页仍用自己的一份路网代码，以后可改用 `roadnet.js`；修改封路规则时两处要一起改
- 大桥、渡轮航线、除雪车名字为草拟；事故与施工随机产生

---

## v0.8.3 — 2026-12-08 | 封路

### 修改内容

- `weather/app.js`、`i18n.js`、`style.css`：道路图新增封路牌与红白路段，新增封路清单与预计恢复日期，查路线时自动绕开封路

---

## v0.8.2 — 2026-12-08 | 道路图区分

### 修改内容

- `weather/app.js`、`i18n.js`、`style.css`：道路等级改用线型区分，路况改用色带加图标，可单独关闭；路线加起终点标记

---

## v0.8.1 — 2026-12-08 | 公路编号

### 修改内容

- `weather/data/roads.json`：全国公路按英国规则编号，M1–M4 自叙拉古、M5–M9 自温尔斯特，分九区；格式改为 `{ e: 路段, r: 公路 }`，并补了几段高速
- `weather/app.js`、`i18n.js`、`style.css`：道路页显示路牌、途经编号和公路总表

### 未完成

- 路线仍为草拟

---

## v0.8.0 — 2026-12-08 | 天气图、实况与出行

### 修改内容

- 新页面：`weather/pressure.html` 气压图、`satellite.html` 卫星云图、`observations.html` 观测、`roads.html` 城际道路、`marine.html` 海区、`mountain.html` 山地与雪崩
- 新模块：`fields.js` 气压、锋面、海区、山地、风暴命名；`guide.js` 避险指引；`data/roads.json` 路网；`data/warnings-log.json` 往期预警
- 预警页：并入地震与磁暴，新增避险指引和往期预警
- 导航改为分组，多一行二级导航
- `engine.js`：登陆风暴列表；气旋雨带不再随时间大幅旋转，与锋面一致
- `tools/generate.mjs`：每天记录往期预警

### 架构

- 导航在 `app.js` 的 `shell()` 中按组定义，新页面加入对应的组即可

### 未完成

- 路网、海区和风暴名单为草拟
- 观测值由同一个引擎推算，没有独立的观测误差

---

## v0.7.0 — 2026-12-08 | 极光与潮汐

### 修改内容

- `weather/aurora.html`、`tides.html`、`sky.js`：**新建**，极光预报、磁暴预警、月相与 16 个港口的潮汐
- `weather/data/script.json`：写入 AG 2094 年大寒潮后的强磁暴
- `weather/app.js`、`i18n.js`、`style.css`：导航新增「极光」「潮汐」，首页专报同步，磁暴时全站显示横幅

### 未完成

- 月亮的质量未设定，潮差按与地球的月亮等重估算
- 磁暴还没有影响电网等其他页面

---

## v0.6.0 — 2026-12-08 | 实时地震

### 修改内容

- `weather/earthquakes.html`、`quake.js`、`data/world.json`：**新建**，实时地震与沃尔世界地图。地震按沃尔时间自动发生，大震后有余震；可显示地震带、台站和震波传播
- `weather/app.js`、`i18n.js`、`style.css`：导航新增「地震」，首页的地震专报改为自动，达到预警程度时全站显示橙色或红色横幅
- `weather/engine.js`：剧本允许写入地震
- `weather/README.md`：补充地震的写法

### 未完成

- 地震预警还没有进入预警页的地图
- 国外地震带为草拟

---

## v0.5.1 — 2026-12-08 | 修复排版与缓存

- `weather/app.js`、`style.css`：首页天气文字不再压在波浪图上，阿特利尔语模式改用半角标点
- `weather/*.html`、`worker.js`、`tools/bump.mjs`：文件加版本号，避免浏览器继续使用旧版

---

## v0.5.0 — 2026-12-08 | 地图缩放、预警整理与长期预报

### 修改内容

- `weather/long-range.html`：**新建**，长期预报与信心（未来 39 天，分三段）
- `weather/engine.js`、`worker.js`：新增 20 次模拟的长期预报
- `weather/app.js`、`style.css`、`i18n.js`：预警地图重叠处只显示最高级，可按灾害筛选；所有地图可放大和拖动

---

## v0.4.1 — 2026-12-08 | 寒潮过程

### 修改内容

- `weather/engine.js`：新增完整的寒潮过程（回暖、冷锋、暴风雪、晴冷、回升）
- `weather/data/script.json`：写入 AG 2093 年 12 月的四场寒潮，以及 AG 2094 年 1 月 2 日至 7 日的大寒潮
- `weather/app.js`、`i18n.js`、`style.css`：首页新增「寒潮进程」
- `weather/README.md`：补充寒潮的写法

### 未完成

- 大寒潮的月份待确认

---

## v0.4.0 — 2026-12-08 | 国家气象厅新网站

### 修改内容

- `weather/`：**新建**，国家气象厅网站（预报、预警、雷达、历史天气），中文与通用阿特利尔语对照
- `weather/engine.js`：沃尔天气引擎，浏览器与 GitHub Actions 共用，时间起点与 `time-service.html` 相同
- `weather/tools/generate.mjs`、`.github/workflows/weather.yml`：**新建**，每 3 小时检查一次，沃尔进入新的一天时发布预报并存档前一天的天气
- `Centeral_Gov_service/metoffice.html`：改为跳转到新网站
- `index.html`、`departments.html`：气象台入口改为「国家气象厅」

### 架构说明

- 天气由日期决定，同一天永远得到同一个天气；`weather/data/script.json` 可以指定某几天的天气
- Actions 没有运行时，页面会在浏览器里用同一个引擎算出当天预报

### 未完成

- 新网站沿用气象厅自己的设计，没有使用旧的公共 CSS 与登录状态栏；政府网站其余部分待翻新
- 部分阿特利尔语气象词汇待确认

---

## v0.3.5 — 2026-03-15 | 添加 README + 双重许可证

### 修改内容

- `README.md`（根目录）：**新建**，中英双语，含虚构性质免责声明、世界设定简介、技术架构说明、目录结构、许可证声明
- `LICENSE`：**新建**，MIT 许可证正文（适用于源代码）
- `atelier-gov-introduction/README.md`：修正原文拼写错误（"webside" → "website"），扩充为子目录说明

### 架构说明

采用**双重许可（Dual License）**策略：
- 源代码（HTML/CSS/JS）→ MIT License
- 创意内容（世界设定、地名、历史叙事等）→ CC BY-SA 4.0

---

## v0.3.4 — 2026-03-15 | 全站恢复正常状态：清除所有风暴阿比斯残留内容

### 修改内容

**全面正常化处理（6 个文件）：**

- `Centeral_Gov_service/emergency-management.html`：
  - 将"官方行动指令"（风暴撤离令）替换为部门职责介绍
  - 将"生存指南：低温应对"替换为通用家庭应急准备指南
  - 将资源调配状态（除雪车/发电车）替换为常规备勤状态
  - 将"暴风雪将在36小时内减弱"侧边栏替换为"当前无活跃灾害事件"

- `Outside_Gov_service/ANR.html`：
  - 西海岸干线：`缩短运行` + "叙拉古段停运" → `正常`
  - 东部沿海线、中部平原线：`全线停运` → `正常`
  - 车站公告：候车厅转避难所 → 正常服务

- `local_gov/localgov.html`：
  - 垃圾回收：`服务暂停`（结冰停收）→ `正常运行`
  - 学校：`期限延长`（全部关闭）→ `正常运行`
  - 市政税：移除"冬季灾害减免"措辞
  - 停车与道路：`仅限急救` → `正常运行`
  - 出生/死亡/婚姻登记：移除"登记处已关闭"说明
  - 害虫控制：移除"因严寒"描述

- `Outside_Gov_service/national-power-company.html`：
  - 叙拉古首都圈：`部分中断 83%` → `运行中 61%`
  - 高地矿区：`高负载 78%` → `运行中 71%`
  - 冬季电价补贴通知 → 超导输电二期竣工公告
  - 数据时间戳更新至 2093-03-15

- `Centeral_Gov_service/NHS.html`：
  - 心理健康：移除"暴风雪幽闭焦虑"描述 → 通用心理咨询服务
  - "寒冷天气健康指南" → "健康资讯"（春季过敏 + 义体维护）
  - 急诊等待时间：6小时45分 +400% → 1小时20分 -10%

- `Centeral_Gov_service/NOA.html`：
  - 云量：95%/暴雪 → 18%/晴朗适宜观测
  - 望远镜状态：关闭（暴风雪）→ 正常运作
  - 极光预报：暴风雪遮挡视野 → 建议前往郊区观测

---

## v0.3.3 — 2026-03-15 | 移除灾害告示横幅 + 修复货币命名 + 统一许可协议名称

### 修改内容

**Part 1 — 移除临时气象/灾害告示横幅（6 个文件）：**
- `Centeral_Gov_service/emergency-management.html`：删除 `.emergency-banner`（温带气旋"阿比斯"紧急状态宣告）
- `Centeral_Gov_service/metoffice.html`：删除 `.alert-banner`（强辐射预警等级4）
- `Centeral_Gov_service/NHS.html`：删除 `.alert-banner`（红色警报，寒冷健康风险）
- `Outside_Gov_service/national-power-company.html`：删除 `.alert-banner`（叙拉古电力中断警报）
- `local_gov/localgov.html`：删除 `.local-alert`（暴风雪红色预警）
- `Outside_Gov_service/ANR.html`：删除 `.disruption-banner`（叙拉古列车停运公告）

**Part 2 — 修复货币命名（1 个文件）：**
- `Centeral_Gov_service/ministry-of-finance.html`：`新阿特利尔信用点 (NAC)` → `阿特利尔镑 (ATP)`，`1 KRM = 4.2 NAC` → `1 KRM = 4.2 ATP`

**Part 3 — 统一开放政府许可协议名称（11 个文件）：**
- `开放政府许可协议 v3.0` → `阿特利尔联邦开放政府数据许可协议 v1.0`
- 批量替换：`homeoffice.html`、`nationalgovdoor.html`、`data-research.html`、`departments.html`、`index.html`、`jobs.html`、`news.html`、`research-permit.html`、`service-business.html`、`service-citizen.html`
- 精准替换：`transparency.html`（正文标题、正文引用、footer 共 2 处）

### 未完成/遗留
- `gov_Notice/travel.html` 和 `trave2l.html` 的告示横幅为核心内容，未修改（符合预期）

---

## v0.3.2 — 2026-03-15 | 去现实世界化：替换所有真实世界引用

### 修改内容

**类别 A — 紧急号码（19 个文件）：**
- `911` → `999`（阿特利尔联邦统一紧急号码）
- 涉及：`Centeral_Gov_service/` 下 15 个文件、`Outside_Gov_service/` 下 3 个文件、`local_gov/localgov.html`

**类别 B — 电话区号（22 个文件）：**
- `010-555-` → `0870-555-`（移除现实世界北京区号）
- 涉及：上述 19 个文件 + `contact-form.html`、`departments.html`、`jobs.html`

**类别 C — 国际拨号前缀（4 个文件）：**
- `+00 (1) 555-0911` → `+870 555-0999`（`travel.html`）
- `+88 (02) 4921-2200` → `+892 (02) 4921-2200`（`travel.html`，米尔斯顿虚构国）
- `+00 (1) 800-VISA-BAN` → `+870 800-VIS-DENY`（`trave2l.html`）
- `+00 (1) 555-3321` → `+870 555-3321`（`trave2l.html`）
- `+00 (1) 555-0192` → `+870 555-0192`（`foreign_office.html`）
- `+00 (1) 800 123 4567` → `+870 800 123 4567`（`national-statistics.html`）

**类别 D — 现实国家名称（`visa-application.html`）：**
- `例如：中华人民共和国` → `例如：克洛维亚共和国`
- `+86-138XXXXXXXX` → `+870-138XXXXXXXX`

**类别 E — 货币符号：**
- `£482` → `₳482`（`national-statistics.html`）
- `£ 100` / `£482.50` → `₳ 100` / `₳482.50`（`bank-of-atelier.html`）
- `1 USD = 4.2 NAC` → `1 KRM = 4.2 NAC`（`ministry-of-finance.html`，KRM = 克洛缅马克）

**类别 F — 版权声明（`national-statistics.html`）：**
- `Open Government Licence v3.0` → `阿特利尔联邦开放政府数据许可协议 v1.0`

### 架构变化
无。纯内容替换，不涉及功能逻辑。

### 已知问题
无新增。

---

## v0.3.1 — 2026-03-15 | GitHub Pages 兼容性整理

### 修改内容

**文件重命名（16 个文件，空格改为连字符）：**
- `Bank of Atelier.html` → `bank-of-atelier.html`
- `Ministry of Defence.html` → `ministry-of-defence.html`
- `Ministry of Finance.html` → `ministry-of-finance.html`
- `Ministry of Education.html` → `ministry-of-education.html`
- `Ministry of Food, Fisheries and Agriculture.html` → `ministry-of-agriculture.html`
- `Ministry of Industry and Information Technology.html` → `ministry-of-industry.html`
- `Ministry of Natural Resources.html` → `ministry-of-natural-resources.html`
- `Ministry of Science and Technology.html` → `ministry-of-science.html`
- `National Office of Statistics.html` → `national-statistics.html`
- `Office of Government Transparency and Ethics.html` → `transparency-ethics.html`
- `Urban Assault Group.html` → `urban-assault-group.html`
- `Department of Emergency Managemen.html` → `emergency-management.html`
- `Federal Department of Justice  Supreme Court.html` → `justice-supreme-court.html`
- `Atelier National Time Service.html` → `time-service.html`
- `National Power Company.html` → `national-power-company.html`
- `Universities Admissions Service.html` → `universities-admissions.html`

**修复的问题：**
- 所有子目录 HTML 文件的 JS 引用路径修复（`firebase-config.js` → `../firebase-config.js` 等，共 28 个文件）
- 子目录页面的 `contact-form.html` 链接修复（添加 `../` 前缀）
- `contact-form.html`、`research-permit.html`、`test-system.html` 缺少 `github-api.js` 加载
- `departments.html` 中引用了不存在的 `Ministry of Justice.html`，修正为 `justice-supreme-court.html`
- 4 个不存在页面的链接改为 `#`（`clock.html`、`tracking.html`、`privacy.html`、`help.html`）
- 删除 `.bak` 备份文件（3 个）

**其他：**
- 重写 `USAGE_GUIDE.md`，添加完整上线部署指南

---

## v0.3.0 — 2026-03-15 | 国家介绍页整合 + 签证申请系统

### 架构变化

新增 EmailJS 纯前端邮件通知系统，用于签证审批结果通知。无需后端服务器，免费额度 200 封/月。

### 修改的文件

| 文件 | 操作 | 说明 |
|------|------|------|
| `visa-application.html` | 新建 | 签证申请表单页（6种签证类型，15个字段） |
| `emailjs-config.js` | 新建 | EmailJS 配置占位（需用户填入密钥） |
| `email-service.js` | 新建 | 邮件发送辅助函数（批准/拒绝通知） |
| `atelier-gov-introduction/index.html` | 修改 | 「访问联邦政府主页」→ `../index.html`，「申请电子签证」→ `../visa-application.html` |
| `index.html` | 修改 | header 导航添加「国家介绍」链接 |
| `service-citizen.html` | 修改 | 「签证与居留许可」链接改为 `visa-application.html` |
| `github-api.js` | 修改 | 新增 `ghUpdateSubmission()` 函数 |
| `database.js` | 修改 | 新增 `updateSubmission()` 包装函数（需 admin 权限） |
| `admin-dashboard.html` | 修改 | 新增签证管理 Tab（申请列表、统计、筛选、审批模态框）+ EmailJS 集成 |
| `CHANGELOG.md` | 修改 | 记录本次迭代 |

### 实现的功能

- [x] 国家介绍页与政府门户互链（双向跳转）
- [x] 签证申请表单（旅游/商务/工作/学生/记者/过境 6 种类型）
- [x] 签证申请提交到 `content/submissions/` 存储
- [x] 商务/工作签证时动态显示「邀请方信息」字段
- [x] 管理仪表板签证管理 Tab（统计条、筛选、列表）
- [x] 签证审批详情模态框（查看全部信息 + 批准/拒绝按钮）
- [x] `updateSubmission()` API（管理员更新提交状态）
- [x] EmailJS 邮件通知集成（批准/拒绝时发送邮件）

### 用户需完成的配置

- [ ] 注册 EmailJS（https://www.emailjs.com）并连接邮箱服务
- [ ] 创建 `visa_approved` 和 `visa_rejected` 两个邮件模板
- [ ] 在 `emailjs-config.js` 中填入 Public Key 和 Service ID

---

## v0.2.0 — 2026-03-15 | 迁移到 GitHub 存储 + 项目清理

### 架构变化

**从 Firebase 全家桶迁移到 Firebase Auth + GitHub 存储：**

```
旧架构：Firebase Auth + Firestore(内容/用户) + Storage(媒体文件)
新架构：Firebase Auth(仅认证) + GitHub Repo(内容JSON/媒体) + GitHub Pages(公开读取)
```

目的：消除 Firestore/Storage 的付费风险，实现完全免费运营。

### 修改的文件

| 文件 | 操作 | 说明 |
|------|------|------|
| `github-api.js` | 新建 | GitHub REST API 封装，含内容 CRUD、媒体上传、角色管理、工作流 |
| `firebase-config.js` | 重写 | 移除 Firestore/Storage 初始化，仅保留 Auth |
| `database.js` | 重写 | 18 个函数改为调用 `github-api.js`，保持函数签名不变 |
| `auth.js` | 重写 | 移除 Firestore 用户文档创建，角色检查改用 `config/users.json` + 邮箱后缀 |
| `admin-dashboard.html` | 修改 | SDK 替换 + 添加 GitHub PAT 设置模态框 + 修复 `.toDate()` 调用 |
| `admin-panel.html` | 修改 | SDK 替换 + 修复 `.toDate()` 调用 |
| `news.html` | 修改 | SDK 替换 + 添加从 GitHub Pages 动态加载内容的功能 |
| `index.html` | 修改 | SDK 替换 |
| `test-system.html` | 修改 | SDK 替换 + 连接测试改为测试 GitHub Pages/API |
| 其他 ~35 个 HTML | 修改 | 移除 `firebase-firestore-compat.js` 和 `firebase-storage-compat.js` |
| `content/index.json` | 新建 | 空内容索引 |
| `content/categories.json` | 新建 | 空分类数据 |
| `content/tags.json` | 新建 | 空标签数据 |
| `media/index.json` | 新建 | 空媒体索引 |
| `config/users.json` | 新建 | 初始管理员模板（需替换 UID） |
| `config/workflow-logs.json` | 新建 | 空工作流日志 |
| `USAGE_GUIDE.md` | 新建 | 完整使用说明文档 |
| `CHANGELOG.md` | 新建 | 本迭代日志 |
| `CLAUDE.md` | 重写 | 移除所有过时的 Firestore/Storage 指令，反映新架构 |
| `replace-images.js` | 删除 | 一次性图片路径替换脚本，已完成使命 |
| `firestore.rules` | 删除 | Firestore 安全规则，不再使用 |
| `DEPLOYMENT.md` | 删除 | 旧版部署指南（基于 Firestore/Storage），内容过时 |

### 实现的功能

- [x] GitHub REST API 完整封装（`github-api.js`）
- [x] 内容 CRUD：创建、读取、列表、搜索、更新、删除
- [x] 媒体文件上传到 GitHub 仓库（base64 编码）
- [x] 用户角色系统：`config/users.json` + 邮箱后缀自动判断
- [x] 工作流管理：提交审核、批准、拒绝 + 日志记录
- [x] 分类和标签管理
- [x] 表单提交存储
- [x] GitHub PAT 管理界面（管理面板内设置/清除）
- [x] `news.html` 动态从 GitHub Pages 加载最新内容
- [x] 所有 HTML 页面清理（移除 Firestore/Storage SDK）
- [x] 详细使用说明文档
- [x] 项目文件清理（删除过时脚本和规则文件）

### 未完成的功能

- [ ] `config/users.json` 需要手动填入真实 Firebase UID
- [ ] GitHub 仓库尚未推送到远程（需执行 `git push`）
- [ ] GitHub Pages 尚未启用（需在仓库 Settings 中配置）
- [ ] `admin-dashboard.html` 中的统计数据加载（仪表板数字显示为 `--`）
- [ ] `admin-dashboard.html` 中的「最近活动」加载（显示「暂无活动记录」）
- [ ] 内容编辑功能（`editContent()` 仍为占位函数 `alert`）
- [ ] 内容查看功能（`viewContent()` 仍为占位函数 `alert`）
- [ ] 分类管理页面 UI（显示「开发中...」）
- [ ] 标签管理页面 UI（显示「开发中...」）
- [ ] 媒体库浏览页面 UI（显示「开发中...」）
- [ ] 媒体上传页面 UI（显示「开发中...」）
- [ ] 待审核列表页面 UI（显示「开发中...」）
- [ ] 审核日志页面 UI（显示「开发中...」）
- [ ] 用户管理页面 UI（显示「开发中...」）
- [ ] 角色权限页面 UI（显示「开发中...」）
- [ ] `contact-form.html` 表单提交集成（需加载 `github-api.js` + `database.js`）
- [ ] 内容版本控制
- [ ] SHA 冲突自动重试机制
- [ ] 其他公开页面的动态内容加载（目前仅 `news.html` 实现）

---

## v0.1.0 — 2026-03-15 | 初始版本

### 说明

项目初始状态，从本地静态 HTML 项目演化而来。

### 包含内容

- 43+ 个政府部门/机构 HTML 页面（内联 CSS）
- Firebase 全家桶集成（Auth + Firestore + Storage）
- 基础管理面板 (`admin-panel.html`, `admin-dashboard.html`)
- 认证系统 (`auth.js`, `login.html`, `register.html`)
- Firestore 数据操作 (`database.js`)
- 安全规则 (`firestore.rules`, `storage.rules`)
- 公共 CSS 提取 (`css/` 目录)
- 国徽图片路径已从绝对路径 `G:\` 修正为相对路径
