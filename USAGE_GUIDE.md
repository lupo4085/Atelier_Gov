# 阿特利尔联邦政府门户 — 上线与使用指南

## 一、架构

网站是纯静态的，全部由 GitHub Pages 提供。没有账号系统，不用 Firebase，也没有登录和注册。

```
访客浏览器 ──▶ GitHub Pages（读取 HTML / JSON / 媒体，无需令牌）
值班台     ──▶ GitHub REST API（写入仓库，需要访问令牌）
```

- 公开页面直接读取仓库里的 JSON。
- 写入只发生在值班台（`gov/desk.html`），由站长一人使用。令牌存在 sessionStorage，关闭标签页即清除。
- 网上办事的表单（`apply.html`）不向任何服务器提交数据，见第三节。

## 二、上线

1. 把代码推送到 `lupo4085/Atelier_Gov` 的 `main` 分支。
2. 仓库 Settings → Pages，来源选 `main` 分支根目录。部署有 1 到 3 分钟延迟。
3. 打开 `https://lupo4085.github.io/Atelier_Gov/` 确认首页正常。

### 生成访问令牌

GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens：

- Repository access 只选 `Atelier_Gov`
- Permissions → Contents 设为 Read and write
- 生成后在值班台登录框里粘贴

## 三、网上办事表单引擎

入口：`apply.html`。引擎在 `gov/form.js`，公共函数在 `gov/formlib.js`，每张表单一个文件放在 `gov/forms/`。

- 填写过程存在 sessionStorage，提交后清除；「我提交的申请」列表存在 localStorage（只在这台设备上）。
- 受理号把答案编码进去（例如 `EV 0761 050 140 5`），最后一位是校验码。任何人输入同一个受理号都看到同一条进度，但申请人姓名只在提交的那台设备上显示。
- 进度按阿特利尔历推进：受理、审核、补件、决定，节假日（12/16、12/18–21、1/1–3）不办公。
- 受理号里的日期按 64 天循环；超过约 60 天的申请会被当作新的申请重新推进。

### 新增一张表单

1. 在 `gov/forms/` 新建 `xxx.js`，照 `visa.js` 的结构导出：`id`、`prefix`、`n`（名称）、`q`（问题）、`notes`、`encode`、`decode`、`stages`、`stageOf`、`timeline`、`facts`、`print`。
2. 在 `gov/form.js` 的 `FORMS` 里登记。
3. 阿特利尔语只用 `lang/` 词库里的词，改完运行 `node lang/check.mjs`。

## 四、故障排查

- **页面 404**：检查文件名大小写和 `../` 前缀；Pages 部署要等几分钟。
- **值班台写入失败**：令牌过期或权限不足，重新生成；若提示 SHA 冲突，刷新后重试。
- **表单进度不变**：进度按阿特利尔历时间走，不按现实时间；节假日会停。

## 五、备份

```bash
git log --oneline            # 查看提交历史
git checkout <提交> -- 文件   # 回滚单个文件
git clone https://github.com/lupo4085/Atelier_Gov.git   # 完整备份
```

## 六、安全

- 不要把访问令牌写进代码或提交到仓库。
- 令牌只给 `Atelier_Gov` 一个仓库的 Contents 权限。
