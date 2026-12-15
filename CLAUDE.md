# CLAUDE.md

本文件为 Claude Code 提供项目上下文。所有指令必须严格遵守。

## 项目概述

阿特利尔联邦政府门户网站（Atelier Federal Government），模拟政府门户的静态网站项目。内容以中文为主，部分英文标题。

**技术架构：纯静态 GitHub Pages（公开读取）+ GitHub 仓库（数据存储）。没有账号系统，不用 Firebase；写入只走值班台 + GitHub 访问令牌。**

## 目录结构

```
├── gov/                       # GOV.AT 公共模块（gov.js、gov.css、机构名录、联邦公报）
├── weather/ transport/ rail/  # 国家气象厅、联邦交通局、国家铁路（独立子站）
├── atelier-gov-introduction/  # 国家介绍页（全屏滚动）
├── bank/                     # 阿特利尔国家银行子站（Bank_of_Atelier/ 只剩跳转）
├── stats/                    # 国家统计办公室子站（全站统计数字的唯一来源：stats/series.js）
├── supreme/ const/            # 最高法院、宪法法庭（独立子站；共用 courts/ 的程序、样式、侧像和案件数据）
├── parliament/               # 国家议会（民议院与参议院一个站；法案、预算、开会日、选举日历）
├── Centeral_Gov_service/     # 联邦部委（21 个页面，文件名用连字符）
├── Outside_Gov_service/      # 外部机构（电力公司、大学招生、铁路）
├── gov_Notice/               # 公告与旅行警告
├── local_gov/                # 地方政府门户
├── nationalicon/             # 国徽图片 (nationicon.png)
├── css/                      # 公共 CSS（federal, local, notice, external, bank）
├── content/                  # 内容数据（JSON 文件）
│   ├── index.json            # 所有内容的索引
│   ├── categories.json       # 分类定义
│   ├── tags.json             # 标签定义
│   └── submissions/          # 表单提交（签证申请等）
├── media/                    # 媒体文件
│   └── index.json            # 媒体索引
├── github-api.js             # 值班台用：令牌 + GitHub REST API
├── apply.html                # 网上办事（表单引擎入口）
├── admin-dashboard.html / admin-panel.html # 跳转到 gov/desk.html
├── index.html                # 政府主页
├── visa-application.html     # 跳转到 apply.html?f=visa
├── news.html                 # 新闻页（支持动态加载）
├── USAGE_GUIDE.md            # 上线部署与使用指南
└── CHANGELOG.md              # 迭代日志
```

## 开发命令

无构建系统、包管理器或测试套件。预览页面直接用浏览器打开 `.html` 文件。

## 核心架构

### 后端架构

```
访客浏览器 ──▶ GitHub Pages（公开读取 JSON/媒体，无需令牌）
值班台     ──▶ GitHub REST API（站长一人写入，需要访问令牌）
```

- **没有 Firebase、登录、注册或角色系统**（v0.36.0 起全部删除），不要重新加入
- **数据存储** 全部在 GitHub 仓库的 `content/`、`media/` 等目录中
- **值班台** `gov/desk.html` 只用 `github-api.js` 的 `getGitHubToken / setGitHubToken / clearGitHubToken / githubApiRequest`
- 旧的 `admin-dashboard.html`、`admin-panel.html` 是跳转到值班台的空壳

### 网上办事表单引擎

- 入口 `apply.html`（`data-page="form"`），引擎 `gov/form.js`，公共函数 `gov/formlib.js`，表单套件 `gov/forms/kit.js`；表单按部放在 `gov/forms/`（`visa.js`、`siv.js` 内政/外事/国防、`fis.js` 财政劳动经济、`ens.js` 教科/卫生）
- 答案只存在访客浏览器（sessionStorage 填写中，localStorage `fm-mine` 存「我提交的申请」），不提交到任何服务器
- 受理号编码全部答案 + 校验位，进度由受理号确定性地按阿特利尔历推进（节假日不办公，64 天循环）
- 值班台「个案」栏写 `gov/data/cases.json`：人工记录优先于自动进度（加写、截停、只显示加写、指定提交日）；这份文件公开
- `visa-application.html`、`research-permit.html` 跳转到对应表单；`contact-form.html` 跳转到政府机构页（联系各部用邮件）

### 国家统计办公室（全站数据源头）

- 统计办公室是独立机构，子站 `stats/`，不用 GOV.AT 外观；旧页 `Centeral_Gov_service/national-statistics.html` 只剩跳转
- **所有统计数字只从 `stats/series.js` 取**（物价、增长、就业、月薪、人口、发布日规则）；别的网站（如国家银行的消费物价）要引用，就 import 它，不另写一份
- `stats/tools/build.mjs` 每小时随天气发布运行：把气象厅存档、预警记录、全国事件表整理成 `stats/data/live.json`（气候、停电、寒潮、地震、磁暴、预警）；`stats/data/census.json` 是 AG 2093 年普查（各省、各城镇）
- 兰德政府时期（AG 2083–2092）的数据：未经核实的不发布、不估算；核实过的放在 `series.js` 的 `LANDE`

### 最高法院与宪法法庭

- 两院是独立司法机关，子站 `supreme/`、`const/`，不用 GOV.AT 外观；共用 `courts/app.js`、`courts/style.css`，同一套配色（深海军蓝、酒红、侧像金）
- 人工案件写在 `courts/data/cases.json`（值班台「法院案件」栏）；宪法法庭的临时命令备案从 `gov/data/gazette.json` 自动生成
- 格言是古典语，取自设计稿，不改

### 国家议会

- 子站 `parliament/`，民议院与参议院一个站；开会日、会期、选举日历、年度预算法都由 `parliament/app.js` 按阿特利尔历推算
- 财政立法只经民议院；其他法案由值班台「议会法案」栏写 `parliament/data/bills.json`，每个阶段日期一到才显示

### 公共假期

- 页面 `holidays.html`，数据与计算在 `gov/holidays.js`（日期、地区、依据、.ics/.json 导出），页面在 `gov/holpage.js`
- 新写的「节日」判断应当从 `gov/holidays.js` 取（`holidayOn`、`year`、`next`），不另写一份

### 关键配置常量（github-api.js）

```javascript
GITHUB_OWNER = 'lupo4085'
GITHUB_REPO  = 'Atelier_Gov'
```

## 前端设计规范

1. 每个页面使用 `<style>` 块 + CSS 自定义属性定义配色方案
2. `css/` 目录有按类别提取的公共 CSS，但现有页面仍保留内联样式
3. 统一视觉风格：深色 header + 橙色边框、卡片式布局、响应式设计、政府风格 footer
4. 内容语言：中文 (`lang="zh-CN"`)，部分英文标题
5. 国徽图片路径：`nationalicon/nationicon.png`（根目录页面）或 `../nationalicon/nationicon.png`（子目录页面）

## 开发规则

### 文件命名规则
所有 HTML 文件使用**小写 + 连字符**命名（如 `ministry-of-defence.html`）。禁止在文件名中使用空格或特殊字符。

### 添加新部门页面
在对应子目录创建 `.html` 文件，从现有页面复制结构和 CSS 变量，修改内容和配色。子目录页面的 JS/CSS/图片引用必须使用 `../` 前缀。

### 修改数据操作
值班台的写入扩展 `github-api.js`（保持上述四个函数签名不变）。

### 新增表单
用 `gov/forms/kit.js` 的 `kit({...})` 写一份说明（问题、code 编进参考编号的回答、flow 进度、cert 打印件），放进对应部的文件并在 `gov/form.js` 的 `FORMS` 里登记；在该部办事指南里加 `['a', [...], 'apply.html?f=…']` 链接。

## 限制与注意事项

- GitHub API 单文件上传限制 100MB（base64 编码后实际约 75MB）
- GitHub 仓库建议总大小 < 1GB
- GitHub Pages 部署有 1-3 分钟延迟
- 并发编辑 `index.json` 可能产生 SHA 冲突（需刷新重试）
- GitHub 访问令牌存在 sessionStorage，关闭标签页即清除

## 阿特利尔语

网站上的阿特利尔语只能用 `lang/` 词库里的词。规则见 `lang/README.md`，要点：

- 写阿特利尔语之前，先查 `lang/manual.md`（手册 v8.2）和 `lang/words.json`（手册以外的词）。
- 新造的词登记进 `lang/words.json`，状态 `待审`；新层词至少三个音节，不新造两音节裸词根。
- 阿特利尔语逐句对应中文，不压缩成大意。
- 古典语（国家格言 *Whir nol kron. Whir hald na kron.*、最高法院等）不按通用语改动。
- 国名是 *Ataliar Federik Republal*。
- 每次改动文字后运行 `node lang/check.mjs`，结果须为「未登记 0、已弃用 0」。

## 迭代日志

**每次代码变更后，必须在 `CHANGELOG.md` 中记录：**
1. 日期和版本标识
2. 修改了哪些文件
3. 实现了什么功能
4. 架构层面的变化（如有）
5. 已知的未完成功能或遗留问题

详见 `CHANGELOG.md`。
