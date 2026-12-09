# 通用阿特利尔语完整参考手册 v8.2

Parlal de Ataliar Komunik · Torma Pleniv de Konsultal
Parlal-Skrimal Konsil de Ataliar Federik Republal（阿特利尔联邦共和国阿特利尔语委员会），2093

> 本文件是手册在仓库里的底稿，词库 `lexicon.json` 的「手册」层由它生成。
> v8.2 = v8.1 + 2026-12-09 审定的同形词拆分与七部机构名。v8.1 = 项目里的 v8 + 找回的三节（§3.9 引语与转述、§3.10 话语标记、§4.2 时间表达）。这三节在 2026-08-21 的会话里写入过 v8 的 docx，但项目里那份 docx 没有它们；本次按当时写文档的脚本原文还原。
> 改手册时直接改这里；`node lang/check.mjs` 每次运行都会重新读取它。

## 版权页

Parlal de Ataliar Komunik
Torma Pleniv de Konsultal
Torma de Parlal de Torma Blava de Ataliar
Ataliar Universal Prestal
Kompilon-konsil de Torma de Parlal
Kompilon primik: Telius Uloriak, Parlologi, Sirakuza Universal
Kompilon: Mitean Lofaste, Parlologi, Borologa Universal
Kompilon: Vendris Ankelor, Parlologi ko Skrimalogi, Kerla Universal
Ni un kina povu re-skrida, magre o porta ta torma sina skridit permital de Ataliar Universal Prestal.
Prim-skrimo: Anteus kavora 2093, Sirakuza
Ataliar Federik Republal, Parlal-Skrimal Konsil

## 第一章 语音系统

通用阿特利尔语拥有 22 个辅音音位和 7 个单元音音位，采用固定重音制（倒数第二音节），整体音韵风格靠近拉丁语系，以开音节和元音结尾为主导倾向。辅音系统保留 /x/ 和 /h/ 作为狼族语音的独有特征。

### 1.1 辅音表

| 方式 | 双唇 | 唇齿 | 齿龈 | 硬腭 | 软腭 | 喉 |
| --- | --- | --- | --- | --- | --- | --- |
| 清塞音 | p |  | t |  | k |  |
| 浊塞音 | b |  | d |  | g |  |
| 清擦音 |  | f | s | ʃ | x | h |
| 浊擦音 |  | v | z | ʒ |  |  |
| 鼻音 | m |  | n |  | ŋ |  |
| 颤音 |  |  | r |  |  |  |
| 边音 |  |  | l |  |  |  |
| 近音 | w |  |  | j |  |  |

### 1.2 元音表

| 舌位 | 前 | 央 | 后 |
| --- | --- | --- | --- |
| 高 | i |  | u |
| 半高 | e |  | o |
| 半低 | ɛ |  | ɔ |
| 低 |  | a |  |

所有七个元音均可承担重音。双元音：/ai/, /au/, /ei/, /oi/, /ou/（下降）；/ja/, /je/, /wa/, /we/（上升）。

### 1.3 音节结构

模板：(C)(C)V(C)(C)。声母辅音丛遵循响度递升，韵尾遵循响度递降。重音固定于倒数第二音节。

### 1.4 阿特利尔语的倾向特点

开音节偏好，元音结尾偏好，辅音丛节制（复杂辅音丛保留给力量感语义场），颤音 /r/ 和流音 /l/ 高频使用。

### 1.5 响亮性序列原则

| 响亮性等级 | 元音 | 分配给的词类 | 理由 |
| --- | --- | --- | --- |
| 第一级（最响） | /a/ | 名词、外向动作动词 | 句子的重量承载者，需最大声学存在感 |
| 第三级 | /e/, /o/ | 内向状态动词(-e)、传递/交流动词(-o)、形容词 | 中等存在感的修饰与传递 |
| 第四级（最弱） | /i/, /u/ | 感知动词(-i)、功能词(-i)、情态动词(-u) | 语法螺丝钉，退居背景 |

### 1.6 动词四分法

| 结尾 | 类别 | 占比 | 示例 |
| --- | --- | --- | --- |
| -a | 外向动作（对世界施加改变） | ~45% | gara, trava, forga, belga, krasa |
| -e | 内向状态（心理/认知/情感） | ~25% | pense, sable, meve, dolve, kruve |
| -o | 传递/交流（从我到你） | ~15% | parlo, dovo, respo, enstro, servo |
| -i | 感知/接收（从外到我） | ~15% | miri, audi, fleri, viski, palmi, gusti |

-i 结尾动词的施事者后缀为 -dor：miri→miridor（观察者），audi→audidor（听者）。

### 1.7 礼貌与恭敬度系统

| 类型 | 词 | 功能 |
| --- | --- | --- |
| 敬称代词 | vena | 您（敬称第二人称） |
| 敬称代词 | volu | 他/她（敬称第三人称） |
| 日常礼貌 | len | 句末，软化请求 |
| 正式礼貌 | doru | 句末，庄重请求 |
| 最高恭敬 | grante | 句末，对长老/司辰 |
| 恭敬动词 | desira | 希望（替代 volenu） |
| 恭敬动词 | sollika | 请教（替代 kverido） |
| 恭敬动词 | preva | 恳请（替代 nordaro） |

### 1.8 限定词系统

| 类型 | 词 | 含义 |
| --- | --- | --- |
| 定冠词 | al | 特指/已知 |
| 不定冠词 | un / uns | 某个/一些 |
| 近指 | ta / tas | 这/这些 |
| 远指 | lo / los | 那/那些 |
| 物主 | miv | 我的 |
| 物主 | tev | 你的 |
| 物主 | vev | 您的 |
| 物主 | sev | 他的/她的 |

### 1.9 关系从句系统

| 关系词 | 功能 | 法语对应 | 示例 |
| --- | --- | --- | --- |
| ke | 主语关系 | qui | Al kina ke kavo trava = 走了的族人 |
| kem | 宾语关系 | que | Al torma kem vira kavo lerda = 我读过的书 |
| kev | 属格关系 | dont | Al forgon kev formo kavo ver trumba = 其建筑被毁的工匠 |
| kepa | 地点/时间 | ou | Al talona kepa vira kavo avanara = 我们契礼的教堂 |
| keral | 介词后 | lequel | Al tara por keral vira kavo belga = 我们为之战斗的大地 |

### 1.10 方向性运动动词

| 词 | 含义 | 方向 |
| --- | --- | --- |
| trava | 走（中性） | 无方向 |
| venra | 来 | 向心 |
| ira | 去 | 离心 |
| entra | 进入 | 由外向内 |
| sorta | 出去 | 由内向外 |
| monta | 上升 | 向上 |
| deskra | 下降 | 向下 |
| pasa | 经过 | 通过 |
| retrava | 返回 | 回归 |
| proksra | 靠近 | 趋近 |
| distara | 远离 | 趋远 |
| glida | 滑行 | 方式 |
| rampa | 匍匐 | 方式 |
| flota | 漂浮 | 方式 |
| sida | 坐 | 姿态 |
| stara | 站 | 姿态 |
| drema | 躺 | 姿态 |

方向 + 方式可组合：Venra roka! = 跑过来！Entra rampa = 匍匐进入。

## 第二章 派生规则

派生系统采用法语式短促后缀，结尾音覆盖 /o/, /i/, /e/, /a/ 及辅音。派生时允许词根尾元音脱落。

### 2.1 词类转换后缀

| 后缀 | 功能 | 示例 |
| --- | --- | --- |
| -or | 动词→施事者 | korda→kordor（守护者） |
| -mo | 动词→结果/产物 | forga→formo（建筑物） |
| -al | 动词→抽象名词 | belga→belgal（战争） |
| -ik | 名词→形容词（中性） | gorka→gorkik（山地的） |
| -iv | 名词/动词→形容词（动态） | belga→belgiv（好战的） |
| -el | 名词→形容词（本质归属） | Anka→ankel（属神的） |
| -os | 名词→形容词（充满） | flora→floros（花繁的） |
| -ens | 名词→形容词（缺乏） | sulma→sulmens（无灵的） |
| -ant | 动词→主动形容词 | krasa→krasant（燃烧着的） |
| -it | 动词→被动形容词 | brisa→brisit（破碎的） |
| -te | 形容词→抽象名词 | ankora→ankorte（神圣性） |
| -men | 形容词→副词 | ankora→ankormen（神圣地） |

### 2.2 人称后缀四分法

| 后缀 | 含义 | 适用 | 示例 |
| --- | --- | --- | --- |
| -or | 施事者（主动选择） | 需要决策的专业角色 | kordor, dekror, reskror |
| -on | 从事者（职能角色） | 行会/技术工种 | forgon, tekslon, navron |
| -der | 承担角色者（社会赋予） | 庄重社会地位 | velder（长老） |
| -nik | 过渡状态中的人 | 暂时身份 | dornik（青年） |

### 2.3 前缀系统

| 前缀 | 功能 | 示例 |
| --- | --- | --- |
| re- | 再次、重新 | re-forga（重建） |
| des- | 解除、逆向 | des-kovra（揭开） |
| pre- | 预先 | pre-mira（预见） |
| sur- | 过度、超越 | sur-gara（暴食） |
| kon- | 共同 | kon-belga（并肩作战） |
| nal- | 否定（固定词汇） | nalsable（无知的） |
| vel- | 先、前代 | velmana（祖母） |
| eks- | 向外 | eksporta（出口） |
| im- | 向内 | importa（进口） |
| prim- | 第一/首要 | primkana（新年） |

### 2.4 医学与科学术语构词规则

医学和科学术语使用专门的后缀和前缀体系，与日常词汇在音韵风格上有明显差异——更精密、辅音丛更密集，接近文言阿特利尔语的积木式逻辑。

#### 2.4.1 医学后缀

| 后缀 | 功能 | 示例 |
| --- | --- | --- |
| -mal | 疾病/病理状态 | melanmal（抑郁症），tumormal（肿瘤），kontmal（传染病） |
| -fla | 症状 | dermfla（皮肤症状） |
| -eda | 感知器官（从感知动词派生） | mireda（眼），audena（耳），flereda（鼻），parleda（口） |

#### 2.4.2 科学前缀

| 前缀 | 含义 | 来源 |
| --- | --- | --- |
| bio- | 生命/生物 | 从 vivra（活）概念域 |
| termo- | 热 | 从 krasa（燃烧）概念域 |
| elektro- | 电 | 独立科学词根 |
| geno- | 基因/遗传 | 独立科学词根 |
| neuro- | 神经 | 独立科学词根 |
| astro- | 星/天文 | 从 esira（星）概念域 |
| proto- | 原始/最初 | 从 pro- 反转 |

#### 2.4.3 颜色修饰前缀

| 词 | 含义 | 示例 |
| --- | --- | --- |
| klara | 浅的/明亮的 | klara selva = 浅蓝 |
| funka | 深的/暗的 | funka ruda = 深红 |

### 2.5 行政术语构词规则

行政术语采用「功能词根 + 机构后缀」的复合模式。制度名称用概念词根 + -al，行政角色用机构词根 + -on。口语中复合术语允许系统性缩略。

#### 2.5.1 机构后缀

| 后缀 | 含义 | 示例 |
| --- | --- | --- |
| -konsil | 委员会/合议机构 | Gover-konsil（行政院），Inspekt-konsil（监察委） |
| -kamra | 院/议事机构 | Parlam-kamra（国家议会） |
| -ofra | 办公室/署 | Transpalofra（透明办），Auditofra（审计署） |
| -tribunal | 法院/法庭 | Supratribunal（最高法院），Konstittribunal（宪法法庭） |

#### 2.5.2 行政词根

| 词根 | 含义 | 派生示例 |
| --- | --- | --- |
| gover- | 治理/执政 | goveron（委员），Goveral（行政法），Goverkorpa（政府） |
| konstit- | 宪制/根本法 | Konstital（基本法），Konstittribunal（宪法法庭） |
| parlam- | 议事/立法 | parlamon（议员），Parlamkamra（议会） |
| fiskal- | 财政 | Fiskalkolval（税收） |
| sivil- | 公民/民事 | Sivilnordal（公民权），Sivilvokral（选举） |
| inspekt- | 监察 | Inspekt-konsil（监察委员会） |
| audit- | 审计 | Auditofra（审计署） |
| presid- | 主持 | Presidon（联邦主席） |
| urgent- | 紧迫 | Urgental（紧急状态法），Urgentnordaral（临时命令） |

#### 2.5.3 设定中的政府机构名称表

| 中文 | 阿特利尔语 | 构词 |
| --- | --- | --- |
| 联邦政府 | Goverkorpa de Ataliar | gover- + korpo（v8.2 新增，2026-12-09） |
| 联邦行政院 | Goverkonsil | gover- + -konsil |
| 联邦主席 | Presidon | presid- + -on |
| 国家议会 | Parlamkamra | parlam- + -kamra |
| 最高法院 | Supratribunal | supra- + tribunal |
| 宪法法庭 | Konstittribunal | konstit- + tribunal |
| 透明政府办公室 | Transpalofra | transpal + -ofra |
| 国家监察委员会 | Inspektkonsil | inspekt- + -konsil |
| 国家审计署 | Auditofra | audit- + -ofra |
| 国防部 | Defralofra | defra + -al + -ofra |
| 国民保健署 | Medikalofra | medikal + -ofra |
| 联邦环境署 | Tarelofra | tara + -el + -ofra |
| 外事与外交部 | Eksalofra | eks- + -al + -ofra |
| 内政与司法部 | Sivilanordofra | sivil- + nordal + -ofra |
| 财政、劳动与经济部 | Fiskobramerkatofra | fiskal + obra + merkatal + -ofra |
| 卫生、农业与环境部 | Salvagriktarelofra | salve + agriko + tarel + -ofra |
| 教育与科学部 | Enstrareskofra | enstro + reskal + -ofra |
| 能源、工业与基础设施部 | Forsafondralofra | forsa + fondra + -al + -ofra |
| 民议院 | Vokalkamra | vokal- + -kamra |
| 参议院 | Keltkamra | kelta + -kamra |

> v8.2 更新：行政院七部合并后，原「卫生部 Salvalofra」并入卫生、农业与环境部，联邦环境署 Tarelofra 归该部管辖；国家议会 Parlamkamra 由民议院与参议院两院组成。（审定 2026-12-09）

### 2.6 科学术语构词规则

#### 2.6.1 学科·物理量·技术系统后缀

| 后缀 | 功能 | 示例 |
| --- | --- | --- |
| -logi | 学科名称 | Naturlogi（物理学），Biolologi（生物学），Ankalogi（神学） |
| -anta | 物理量/可测量属性 | forsanta（力），termanta（温度），rokanta（速度） |
| -mek | 机械/技术系统 | Vapormek（蒸汽机），Fusmek（聚变堆），Komputmek（计算机） |
| -tral | 网络/传输体系 | Komputtral（计算网络），Suprakondral（超导电网） |
| -ium | 化学元素（系统命名） | ferrium（铁），goldium（金） |
| -ava | 载具 | fernava（铁甲舰），vaporava（蒸汽船），aerava（飞行器） |

学者 = 学科名 + -or：naturlogor（物理学家），bioloror（生物学家）。

#### 2.6.2 主要学科名称表

| 学科 | 阿特利尔语 | 构词 |
| --- | --- | --- |
| 物理学 | Naturlogi | natur-（自然）+ -logi |
| 化学 | Reaktlogi | reakt-（反应）+ -logi |
| 生物学 | Biolologi | bio- + -logi |
| 天文学 | Astrolologi | astro- + -logi |
| 数学 | Numerlogi | numer-（数）+ -logi |
| 医学 | Mediklogi | medik- + -logi |
| 语言学 | Parlologi | parlo（说）+ -logi |
| 历史学 | Karonlogi | karona（纪元）+ -logi |
| 法学 | Nordlogi | nord-（正义）+ -logi |
| 经济学 | Merkatlogi | merkat-（交易）+ -logi |
| 工程学 | Struklogi | struk-（结构）+ -logi |
| 神学 | Ankalogi | Anka + -logi |

#### 2.6.3 数学运算术语

| 概念 | 词 | 构词 |
| --- | --- | --- |
| 加 | adra | ad-（增加）+ -ra |
| 减 | subtra | sub-（减少）+ -tra |
| 乘 | multra | mult-（倍增）+ -ra |
| 除 | divra | div-（分割）+ -ra |
| 等于 | egalra | egal- + -ra |
| 方程 | Egalmo | egal- + -mo |
| 变量 | Kambanta | kamba + -anta |
| 常量 | Permanta | perma + -anta |
| 无穷 | Karensa | kara + -ensa |
| 概率 | Porvanta | porva + -anta |
| 证明 | Verdamo | verdate + -mo |

## 第三章 语法系统

### 3.1 时态

所有时态标记以 ka- 起始。多标记叠加：时间框架→体态描述。

| 标记 | 含义 | 示例 |
| --- | --- | --- |
| （零） | 现在/一般 | Vira gara zuko |
| kavo | 过去 | Vira kavo gara |
| kiru | 将来 | Vira kiru gara |
| kasta | 进行 | Vira kasta gara |
| kasova | 完成 | Vira kasova gara |
| kavo kasta | 过去进行 | Vira kavo kasta gara |
| kiru kasova | 将来完成 | Vira kiru kasova gara |

> v8.2 更改：进行体标记原为 kesta，与数词「四」同形，且不以 ka- 起始，改为 kasta。kesta 只作数词「四」。（审定 2026-12-09）

### 3.2 否定·被动·使役

| 功能 | 标记 | 规则 | 示例 |
| --- | --- | --- | --- |
| 否定 | ni | 紧贴被否定成分前 | Vira ni kavo gara = 我没吃 |
| 被动 | ver | 时态→ver→动词 | Torma kavo ver skrida = 书被写了 |
| 施事者 | de | 被动句末引入 | ver skrida de sidona |
| 使役 | fara | 动词前 | fara lustra = 使净化 |
| 禁止 | nova | 替代 ni 用于祈使 | Nova trava! = 不要走 |

### 3.3 疑问系统

| 词 | 含义 |
| --- | --- |
| vo | 一般疑问（句末） |
| kve | 什么 |
| kvera | 谁 |
| kvelo | 为什么 |
| kvepa | 哪里 |
| kveka | 何时 |
| kvemo | 如何 |

> v8.2 更改：kvera 只作疑问词「谁」；动词「问」改为 kverido（第六章）。（审定 2026-12-09）

### 3.4 比较级与最高级

| 标记 | 功能 | 句式 |
| --- | --- | --- |
| mora | 更 | A mora + 形容词 + pra B |
| supra | 最 | A supra + 形容词 |
| meno | 不如 | A meno + 形容词 + pra B |
| komo | 一样 | A komo + 形容词 + ko B |
| pra | 比较标准 | 置于被比较对象前 |
| lev | 稍微 | 程度副词 |
| forte | 非常 | 程度副词 |
| preste | 几乎 | 程度副词 |

### 3.5 条件句

| 层级 | 标记 | 示例 |
| --- | --- | --- |
| 现实条件 | si + 一般/将来时 | Si lavra kiru falda, vira kiru trava |
| 假设条件 | si + vose | Si vira vose avra kara, vira vose trava vi maro |
| 反事实 | si + vose kavo | Si Anka vose kavo ni trava, kinas vose kavo ni vivra |
| 让步 | anke | Anke nokra esta, darva kiru devra |

### 3.6 祈使句

| 类型 | 形式 | 示例 |
| --- | --- | --- |
| 基本祈使 | 动词裸词根 | Trava! = 走！ |
| 强化命令 | + da | Trava da! = 走！（命令） |
| 请求/建议 | + ve | Trava ve. = 走吧 |
| 催促 | + no | Gara no. = 吃呀 |
| 禁止 | nova + 动词 | Nova trava! = 不要走 |
| 第一人称 | vira + V + ve | Vira trava ve. = 我们走吧 |
| 第三人称 | fara + 主语 + V | Fara olu parlo. = 让他说 |

> v8.1 更正：v8 此处例句写作 parla，与第六章动词表的 parlo 不一致，按动词表改为 parlo。

### 3.7 情态动词

| 词 | 含义 |
| --- | --- |
| povu | 能/可以 |
| devu | 必须 |
| volenu | 想要 |
| sevu | 应当 |
| porva | 也许（副词） |

### 3.8 句法总则

| 规则 | 结构 |
| --- | --- |
| 基本语序 | SVO |
| 时态 | S + 时间标记 + 体态标记 + V + O |
| 形容词 | 名词 + 形容词（后置） |
| 副词 | 动词 + 副词 |
| 所属 | 被修饰者 + de + 修饰者 |
| 从句 | ke（关系/宾语从句） |
| 目的 | por + 动词 |
| 复数 | -s（可选） |

| 词 | 含义 | 类 |
| --- | --- | --- |
| de | 从/属于 | 介词 |
| en | 在……里 | 介词 |
| su | 在……上 | 介词 |
| vi | 到/向 | 介词 |
| ko | 和 | 介词/连接词 |
| por | 为了 | 介词 |
| tra | 穿过 | 介词 |
| ante | 之前 | 介词 |
| posta | 之后 | 介词 |
| sina | 没有 | 介词 |
| o | 或 | 连接词 |
| mi | 但 | 连接词 |
| si | 如果 | 连接词 |
| ki | 因为 | 连接词 |
| dan | 所以 | 连接词 |
| ven | 当 | 连接词 |
| anke | 即使 | 连接词 |

### 3.9 引语与转述（v8.1 找回）

核心规则三条：

1. 用 ke 作从属连接词（与关系从句的 ke 同源）。
2. 时态不回退：间接引语保持原始发话时的时态。
3. 人称随视角转移。

| 类型 | 结构 | 示例 | 释义 |
| --- | --- | --- | --- |
| 直接引语 | 主语 + 言说动词 + :"……" | Olu kavo parlo: "Vira kiru venra." | 他说："我们会来。" |
| 间接引语 | 主语 + 言说动词 + ke + 从句 | Olu kavo parlo ke kinas kiru venra. | 他说他们会来。 |
| 间接疑问（是否） | 主语 + kverido + si + 从句 | Olu kavo kverido si vira kiru venra. | 他问我们是否会来。 |
| 间接疑问（特指） | 主语 + kverido + 疑问词 + 从句 | Olu kavo kverido kveka vira kiru venra. | 他问我们何时会来。 |
| 间接命令 | 主语 + nordaro + ke + 从句 | Olu kavo nordaro ke kinas trava. | 他命令他们走。 |
| 间接请求 | 主语 + preva + por + 动词 | Olu kavo preva por servo. | 他恳请侍奉。 |

补充：ke 在言说动词与从句相邻且无歧义时可省略。

### 3.10 话语标记与语篇连接（v8.1 找回）

独立标记词以 -i 结尾（功能词低响度原则），介词短语用 en + 名词。话语标记置于句首，后跟逗号。

| 词 | 含义 | 构词 |
| --- | --- | --- |
| primi | 首先 | prim-（第一）+ -i |
| posti | 随后/然后 | posta（之后）→ -i |
| finali | 最终 | final-（终）+ -i |
| entri | 同时/其间 | entra（进入）→ -i |
| tambi | 也/同样 | 独立词根 + -i |
| de plusa | 此外/而且 | de + plusa（更多） |
| oltrali | 另外 | oltra-（超越）+ -i |
| tameni | 然而/不过 | 独立词根 + -i |
| kontri | 反之/相反 | kontra-（相反）→ -i |
| en fakte | 事实上 | en + fakte（事实） |
| malgri | 尽管如此 | mal-（逆）+ gri → -i |
| porki | 因此/由此 | por + ki 融合 |
| resulti | 结果是 | result-（结果）+ -i |
| en soma | 总而言之 | en + soma（总和） |
| en korta | 简言之 | en + korta（短） |
| ta esti | 即/也就是说 | ta（这）+ esti（是，缩略） |
| en altra parla | 换言之 | en + altra（另一）+ parla（话语） |
| en verda | 确实/的确 | en + verda（真） |
| parenti | 显然/看来 | parent-（显现）+ -i |
| serti | 当然 | sert-（确定）+ -i |

dan（所以）、porva（也许）也可置于句首作话语标记。

示例：Tameni, al problema ni esta simpla. = 然而，问题并不简单。Porki, vira devu re-pense al plana. = 因此，我们必须重新思考方案。En soma, al sistema kavo ver forga por al stabilansa de volta. = 总而言之，这个体系是为世界的稳定而建造的。

> v8.2 更改：原作 en vera，vera 与 §5.15「道路」同形，改用 verda- 词根。（审定 2026-12-09）

## 第四章 数词与时间

### 4.1 数词系统

| 数 | 完整 | 缩略 |
| --- | --- | --- |
| 1 | una | un |
| 2 | dova | dov |
| 3 | trela | trel |
| 4 | kesta | kes |
| 5 | pima | pim |
| 6 | seka | sek |
| 7 | norva | nor |
| 8 | olda | old |
| 9 | nivra | niv |
| 10 | deka | dek |
| 0 | voka | vok |

| 词 | 含义 | 类 |
| --- | --- | --- |
| dek | 十 | 量级词 |
| sen | 百 | 量级词 |
| mil | 千 | 量级词 |
| tum | 万 | 量级词 |
| mega | 百万 | 量级词 |
| giga | 十亿 | 量级词 |
| va | 通用量词 | 量词 |
| ko | 生命体量词 | 量词 |
| to | 薄片状量词 | 量词 |
| ro | 长条状量词 | 量词 |

> v8.2：数词与同形实词分开。原与数词同形的「雪」（nivra）、「切」（seka）、「命令」（norva）分别改为 nevora、sekra、nordaro；数词不变。

11–19 融合前缀 de-：deun, dedov, detrel……；整十：dovka（二十）、trelka（三十）……。序数后缀 -ima。

### 4.2 时间表达体系（v8.1 找回）

时间表达依托 §5.3 中以 ka- 起首的时间词族与安特乌斯历法的天文参数。沃尔行星一日为 28 小时 05 分 00 秒（101,100 秒），一年 312 天（12 个月 × 26 天），每 7 年闰一日加于七月（27 天）。

#### 钟点

新增时间量词 kaora（小时，ka- + ora）和 kaminra（分钟，ka- + minra）。钟点表达为：en + 数词 + kaora（+ 数词 + kaminra）。民用时钟显示 00:00:00 至 28:04:59。

| 表达 | 阿特利尔语 | 说明 |
| --- | --- | --- |
| 三点整 | en trel kaora | 数词 + kaora |
| 三点三十分 | en trel kaora trelka kaminra | 30 = trelka |
| 上午九点 | en niv kaora de darva | de darva = 上午 |
| 下午三点 | en trel kaora de kremba | de kremba = 下午 |
| 夜间二十三点 | en dov-dek-trel kaora de nokra | de nokra = 夜间 |

#### 日期与月份

月份以数词缩略 + kama（月份）复合。日期格式：kana + 日数词 + de + 月名 + de + kavora + 年数词，即日-月-年顺序。

| 月序 | 名称 |
| --- | --- |
| 一月 | Unkama |
| 二月 | Dovkama |
| 三月 | Trelkama |
| 四月 | Keskama |
| 五月 | Pimkama |
| 六月 | Sekkama |
| 七月 | Norkama |
| 八月 | Oldkama |
| 九月 | Nivkama |
| 十月 | Dekkama |
| 十一月 | Deunkama |
| 十二月 | Dedovkama |

示例：kana dek-pima de Sekkama de kavora dov-mil old-nor = 2087 年六月十五日。简略形式可省略 kana 和 kavora：dek-pima de Sekkama, dov-mil old-nor。

#### 星期

阿特利尔历采用十三日一周制，源于安卡洛斯圣典中安卡洛斯神以十三日创造世界的记载。第 1 至第 11 日以沃森恒星系行星命名（按轨道由内至外，排除沃尔自身与最外侧不可见的 Umbrova），第 12 日以卫星 jorena（月亮）命名，第 13 日以母恒星 ankira（太阳）命名。后两日为周末，其中 Ankira 为安息日。星期名不加 -kana。

| 序号 | 星期名 | 天体来源 | 性质 |
| --- | --- | --- | --- |
| 第1日 | Fervela | 第1行星（近日灼热之星） | 工作日 |
| 第2日 | Klarvena | 第2行星（晨昏最亮，明路之星） | 工作日 |
| 第3日 | Nordana | 第3行星（轨道最规则，正义之星） | 工作日 |
| 第4日 | Verdola | 第5行星（泛绿光泽，丰饶之星） | 工作日 |
| 第5日 | Kordana | 第6行星（守护沃尔外侧） | 工作日 |
| 第6日 | Regalta | 第7行星（最亮外行星，庄严之星） | 工作日 |
| 第7日 | Grondira | 第8行星（望远镜时代发现，巨星） | 工作日 |
| 第8日 | Relvona | 第9行星（有环带结构） | 工作日 |
| 第9日 | Gelvana | 第10行星（冰蓝色表面） | 工作日 |
| 第10日 | Dormeva | 第11行星（极暗，近代发现） | 工作日 |
| 第11日 | Frostala | 第12行星（极寒，现代发现） | 工作日 |
| 第12日 | Jorena | 沃尔卫星（月亮） | 周末 |
| 第13日 | Ankira | 母恒星（太阳） | 安息日 |

注：第 13 行星 Umbrova（影星）因发现最晚且肉眼完全不可见，未纳入星期系统。沃尔（第 4 行星）亦不用于星期命名。

#### 相对时间词

| 词 | 含义 | 构词 |
| --- | --- | --- |
| takana | 今天 | ta + kana |
| antekana | 昨天 | ante + kana |
| postkana | 明天 | post- + kana |
| takama | 本月 | ta + kama |
| takavora | 今年 | ta + kavora |
| antekavora | 去年 | ante + kavora |
| postkavora | 明年 | post- + kavora |
| semana | 周（十三日周期） | 独立词根 |
| tasemana | 本周 | ta + semana |
| antesemana | 上周 | ante + semana |
| postsemana | 下周 | post- + semana |
| kaora | 小时 | ka- + ora |
| kaminra | 分钟 | ka- + minra |
| Umbrova | 第13行星（不入星期） | umbr- + -ova |

## 第五章 核心词汇表

### 5.1 代词

| 词 | 含义 |
| --- | --- |
| vira | 我/我们 |
| ena | 你/你们 |
| olu | 他/她/它/他们 |

### 5.2 自然·大地·地理

| 词 | 含义 |
| --- | --- |
| tara | 大地 |
| gorka | 山 |
| kroda | 岩石 |
| valora | 山谷 |
| pelga | 平原 |
| duna | 沙丘 |
| riva | 河 |
| maro | 海 |
| lako | 湖 |
| brona | 泉 |
| volta | 世界 |
| malka | 泥土 |
| ferga | 金属 |
| dorma | 尘土 |
| silka | 树 |
| brela | 草 |
| oliva | 橄榄 |
| rema | 根 |
| flora | 花 |

### 5.3 天体·时间·方位

| 词 | 含义 |
| --- | --- |
| ankira | 太阳 |
| jorena | 月亮 |
| esira | 星 |
| seira | 天空 |
| kara | 时间 |
| karona | 纪元 |
| kavora | 年 |
| kama | 月份 |
| kana | 日 |
| karima | 季节 |
| kavelda | 瞬间 |
| darva | 黎明 |
| ankana | 白昼 |
| kremba | 黄昏 |
| nokra | 夜 |
| norka | 北 |
| suda | 南 |
| orta | 东 |
| vespa | 西 |
| verna | 风 |
| nulga | 云 |
| lavra | 雨 |
| grima | 冰 |
| torva | 风暴 |
| nevora | 雪 |

### 5.4 颜色·材质

| 词 | 含义 | 层级 |
| --- | --- | --- |
| noka | 黑 | 古层 |
| blava | 白 | 古层 |
| ruda | 红 | 古层 |
| verda | 绿 | 古层 |
| golda | 金色 | 古层 |
| selva | 蓝 | 中层 |
| kalma | 天蓝/浅蓝 | 中层 |
| bruna | 棕 | 中层 |
| greva | 灰 | 中层 |
| purna | 紫 | 中层 |
| orva | 橙 | 中层 |
| kroda | 石 | 古层 |
| borka | 木材 | 古层 |
| oska | 骨 | 古层 |
| pelva | 皮/兽皮 | 古层 |
| teksla | 布/织物 | 中层 |
| vitral | 玻璃 | 中层 |
| kordal | 绳/索 | 中层 |
| fernik | 钢 | 中层 |
| kerma | 陶/瓷 | 中层 |
| sulfa | 燃料 | 中层 |

### 5.5 宗教·仪式

| 词 | 含义 |
| --- | --- |
| Anka | 神 |
| Ankalos | 神之化身 |
| ankora | 神圣的（仪式用） |
| ankel | 属神的（学术用） |
| anoda | 信仰 |
| sulma | 灵魂 |
| dalsora | 亵渎 |
| vorisa | 祝福 |
| nakova | 誓言 |
| talona | 教堂 |
| sidona | 司辰 |
| maskara | 圣所 |
| torma | 书卷 |
| ankatorma | 圣典 |
| avanara | 契礼 |
| doranara | 冠礼 |
| alkanara | 视礼 |
| salode | 祈祷 |
| vanare | 吟诵 |
| lustra | 净化 |
| donaro | 奉献 |
| merkoda | 洁堂 |
| ankruza | 安卡十字 |
| vorska | 仪式用水 |
| alvise | 内视 |
| modere | 冥想 |
| tremose | 敬畏 |
| suldove | 蒙召 |
| nordova | 戒律 |
| zula | 血（圣典/仪式语境） |

### 5.6 族群·家庭·社会

| 词 | 含义 |
| --- | --- |
| kina | 族人 |
| mana | 母亲 |
| para | 父亲 |
| filma | 子女 |
| frelna | 兄弟姐妹 |
| velmana | 祖母 |
| velpara | 祖父 |
| neva | 孙辈 |
| onkla | 叔伯姑姨 |
| prisma | 堂表亲 |
| sporna | 配偶（法律关系） |
| mevra | 婚姻/结婚 |
| mevral | 婚约 |
| komra | 伴侣（生活伴侣，不限于婚姻） |
| komral | 伴侣关系 |
| tervon | 搭档 |
| gardor | 监护人 |
| gardal | 监护关系 |
| mantik | 机械师（职能词汇） |
| velgar | 导师 |
| nolka | 幼崽/婴儿（未经契礼） |
| avika | 幼年者（已契礼） |
| dornik | 青年（已冠礼） |
| alkiv | 成年人（已视礼） |
| velder | 长老 |
| klanova | 家族 |
| dorva | 家庭（小家庭） |
| mela | 家（居所） |
| ronda | 社区 |
| tribva | 族群分支 |
| rektor | 首领 |
| servon | 公务员 |
| enstror | 教师 |
| forgon | 工匠 |
| medikor | 医师 |
| medikal | 医疗（名词）；医疗的 |
| reskror | 研究者 |

### 5.7 情感·心理

| 词 | 含义 | 类型 |
| --- | --- | --- |
| meve | 爱 | 基础 |
| teme | 恐惧 | 基础 |
| ire | 愤怒 | 基础 |
| dolve | 悲伤 | 基础 |
| galve | 喜悦 | 基础 |
| fide | 忠诚 | 社会性 |
| envle | 嫉妒 | 社会性 |
| vergne | 羞耻 | 社会性 |
| kulpe | 愧疚 | 社会性 |
| nostre | 思念 | 社会性 |
| grante | 感激 | 社会性 |
| kontre | 满足 | 社会性 |
| varnoke | 群离感（狼族特有） | 特有 |
| sulvre | 灵性震颤 | 特有 |
| kalmik | 平静 | 气质形容词 |
| nervos | 焦虑 | 气质形容词 |
| melanik | 忧郁 | 气质形容词 |
| ferviv | 热情 | 气质形容词 |
| stonik | 坚忍 | 气质形容词 |
| frangiv | 脆弱 | 气质形容词 |

### 5.8 身体部位

| 词 | 含义 |
| --- | --- |
| korpo | 身体 |
| kapro | 头 |
| mireda | 眼睛 |
| audena | 耳 |
| parleda | 口 |
| flereda | 鼻 |
| grifa | 爪 |
| korda | 心脏 |
| sangra | 血（医学/日常） |
| oska | 骨 |
| pelva | 皮肤 |
| nerva | 神经 |
| pulma | 肺 |
| viskra | 内脏 |
| muskra | 肌肉 |
| kauda | 尾巴 |

### 5.9 医学词汇

| 词 | 含义 | 构词 |
| --- | --- | --- |
| malte | 疾病（总称） | mal- + -te |
| dormav | 疼痛 | 独立词根 |
| felbra | 发热 | 独立词根 |
| vunda | 伤口 | 独立词根 |
| medike | 治疗（动词） | medik- + -e |
| medikor | 医师 | medike + -or |
| salve | 痊愈 | 独立词根 |
| tumormal | 恶性肿瘤 | tumor- + -mal |
| organmal | 器官衰竭 | organ- + -mal |
| genomal | 基因病 | geno- + -mal |
| kontmal | 传染病 | kont- + -mal |
| gravunda | 严重创伤 | grav- + vunda |
| sulmal | 精神疾病（总称） | sulma + -mal |
| melanmal | 抑郁症 | melan- + -mal |
| nervmal | 焦虑症 | nerv- + -mal |
| tremmal | 创伤后应激 | trem- + -mal |

### 5.10 食物·饮品·农业

| 词 | 含义 |
| --- | --- |
| zuko | 肉（总称） |
| karna | 生肉/鲜肉 |
| branda | 烤肉/熟肉 |
| salka | 腌肉 |
| fiska | 鱼 |
| volka | 猎物 |
| grana | 谷物 |
| panova | 面包 |
| frukta | 果实 |
| verdal | 蔬菜 |
| salma | 盐 |
| mielva | 蜜 |
| tavla | 食台 |
| fumra | 熏 |
| bolva | 煮 |
| salte | 腌 |
| sekra | 切割 |
| akva | 水（饮用水） |
| brava | 麦酒/啤酒 |
| vinelda | 葡萄酒 |
| destla | 烈酒 |
| tisna | 草药茶 |
| agriko | 农业 |
| semla | 种子 |
| kolva | 收获 |
| plovra | 犁地 |
| nursa | 灌溉 |
| pastol | 牧场 |
| grental | 粮仓 |
| voltra | 狩猎 |
| navpiska | 出海捕鱼 |
| pastora | 放牧 |

### 5.11 文化·艺术·节日

| 词 | 含义 |
| --- | --- |
| ulva | 嚎叫（狼嚎） |
| kanta | 歌 |
| melodra | 旋律 |
| ritma | 节奏 |
| kornal | 号角 |
| tambra | 鼓 |
| struna | 弦/弦乐器 |
| narva | 故事 |
| narvor | 说书人 |
| epika | 史诗 |
| poema | 诗 |
| legra | 传说 |
| pikra | 绘画 |
| pikror | 画师 |
| skulva | 雕刻 |
| skulvor | 雕刻师 |
| forma | 形态/造型 |
| kolra | 颜料 |
| festa | 节日/庆典 |
| frokala | 霜喉节 |
| kornada | 鸣角仪式 |
| solovoltra | 独行猎礼/初猎 |
| balansmo | 天平分肉 |
| frokalva | 霜喉赞歌 |
| lumva | 灯/火光 |
| fogra | 篝火 |
| gildra | 行会 |
| mestror | 行会大师 |
| aprentik | 学徒 |
| obrika | 工坊 |

### 5.12 抽象概念

| 词 | 含义 | 构词 |
| --- | --- | --- |
| verdate | 真理 | verda-（真/生长）+ -te |
| nordal | 正义 | nord-（戒律）+ -al |
| solvante | 宽恕 | solva + -ant + -te |
| komprete | 智慧 | kompre + -te |
| dubrante | 怀疑精神 | dubre + -ant + -te |
| kordante | 责任 | korda + -ant + -te |
| permante | 恒常 | perma + -ant + -te |
| sulmante | 灵性 | sulma + -ant + -te |
| librante | 自由 | libra- + -ant + -te |
| librik | 自由的 | libra- + -ik |
| egalte | 平等 | egal- + -te |
| regnalte | 主权 | regnal + -te |
| vokalte | 民意 | vok- + -al + -te |
| transpal | 透明度 | trans- + pal- |
| proportal | 比例原则 | pro- + por + -al |
| kontralte | 制衡 | kon- + tral- + -te |
| progral | 进步 | pro- + gral-（步伐） |

### 5.13 战争·武器·军事

| 词 | 含义 | 层级 |
| --- | --- | --- |
| klinga | 刃/刀刃 | 古层 |
| darga | 短刀/匕首 | 古层 |
| longra | 剑 | 古层 |
| lansa | 矛/长枪 | 古层 |
| arka | 弓 | 古层 |
| fleka | 箭 | 古层 |
| skuda | 盾 | 古层 |
| korsa | 甲/护甲 | 古层 |
| helma | 盔 | 古层 |
| fulma | 火药/爆炸物 | 中层 |
| tubar | 火铳 | 中层 |
| rifla | 步枪 | 新层 |
| kanona | 火炮 | 新层 |
| torpla | 鱼雷 | 新层 |
| bomra | 炸弹 | 新层 |
| armika | 武器（总称） | 跨层 |
| armada | 军队 | 中层 |
| legiona | 军团 | 中层 |
| kompra | 连/中型单位 | 中层 |
| skadra | 小队 | 中层 |
| flotva | 舰队 | 中层 |
| stormkorp | 城市突击队 | 新层 |
| defkorp | 国防军 | 新层 |
| stormor | 突击队员 | 新层 |
| komandor | 指挥官 | 中层 |
| kapiton | 队长 | 中层 |
| generor | 将军 | 中层 |
| soldik | 士兵 | 中层 |
| sentror | 哨兵 | 中层 |
| stratik | 参谋 | 中层 |
| stormik | 总（指挥） | 新层 |
| ataka | 进攻 | 中层 |
| defra | 防御 | 中层 |
| retra | 撤退 | 中层 |
| serkla | 包围 | 中层 |
| renda | 投降 | 中层 |
| sigra | 攻陷 | 中层 |
| embra | 伏击 | 中层 |
| fortra | 筑防 | 中层 |
| ranka | 列阵 | 中层 |
| fortal | 堡垒 | 中层 |
| murga | 城墙/墙 | 古层 |
| trensa | 壕沟 | 中层 |
| kaserna | 军营 | 中层 |
| arsenal | 兵工厂 | 新层 |
| rendika | 已投降者（受保护） | 新层 |
| rendal | 投降权 | 新层 |
| belgal-nordal | 战争伦理 | 新层 |
| grimorda | 过度杀戮 | 新层 |
| nalgov | 非法政府 | 新层 |
| fidsal | 效忠解除 | 新层 |

### 5.14 建筑·居住·城市

| 词 | 含义 |
| --- | --- |
| tekra | 屋顶 |
| planka | 地板 |
| porta | 门 |
| fenra | 窗 |
| skalda | 楼梯 |
| turma | 塔 |
| koluma | 柱 |
| arkva | 拱 |
| fondra | 地基 |
| balkra | 梁 |
| kornva | 烟囱 |
| kamra | 房间 |
| dormra | 卧室 |
| garven | 厨房 |
| lavral | 浴室 |
| saldra | 大厅 |
| studral | 书房 |
| keldra | 地窖 |
| kortva | 庭院 |
| palesta | 宫殿 |
| konsral | 市政厅 |
| biblioral | 图书馆 |
| museral | 博物馆 |
| tribunal | 法院 |
| skolra | 学校 |
| universal | 大学 |
| fabrida | 工厂 |
| stasra | 车站 |
| portra | 港口 |
| aerodral | 机场 |
| domra | 独栋住宅 |
| altmela | 公寓 |
| vilma | 庄园 |
| kapana | 棚屋 |
| urba | 城市 |
| vilka | 村庄 |
| strada | 街道 |
| plasa | 广场 |
| ponta | 桥 |
| kantra | 行政区 |
| parka | 公园 |
| akvadra | 引水渠 |
| klodra | 下水道 |
| luminal | 照明系统 |
| elektral | 电网 |
| fernikvera | 铁路 |
| fusmela | 聚变电站 |
| suprakondra | 超导电网 |
| krodmela | 石屋（高原） |
| borkamela | 木屋（海岸） |
| dunamela | 沙漠居所（荒漠） |

### 5.15 交通·航海

| 词 | 含义 |
| --- | --- |
| vera | 道路/路径 |
| senda | 小径 |
| pasra | 山口/隘口 |
| krusva | 十字路口 |
| travla | 旅行 |
| travlor | 旅者 |
| karta | 地图 |
| roda | 轮 |
| karvon | 马车 |
| selvon | 雪橇 |
| karavna | 商队 |
| vagra | 车厢 |
| lokra | 机车头 |
| trelva | 轨道 |
| motral | 汽车 |
| transra | 公共交通 |
| metral | 地铁 |
| nava | 船（总称） |
| barka | 小船/渔船 |
| galva | 帆船 |
| fernava | 铁甲舰 |
| vaporava | 蒸汽船 |
| submara | 潜艇 |
| velma | 帆 |
| ankra | 锚 |
| timra | 舵 |
| mastral | 桅杆 |
| prova | 船首 |
| popra | 船尾 |
| kaska | 船体 |
| navra | 航行 |
| navror | 航海家 |
| navron | 水手 |
| ankre | 下锚 |
| velkra | 扬帆 |
| rumba | 航向 |
| tidra | 潮汐 |
| naufral | 海难 |
| aera | 飞行 |
| aerava | 飞行器 |
| aerovor | 飞行员 |
| helikra | 直升机 |
| kargra | 货物 |
| kargre | 装载 |
| deskargre | 卸载 |
| magra | 仓库 |
| eksporta | 出口 |
| importa | 进口 |
| rutra | 路线/运输线 |

## 第六章 动词总表

| 词 | 含义 | 场 |
| --- | --- | --- |
| trava | 走 | 移动 |
| roka | 跑 | 移动 |
| salta | 跳 | 移动 |
| merka | 停 | 移动 |
| falda | 落 | 移动 |
| prena | 拿 | 操作 |
| dovo | 给 | 操作 |
| lanka | 释放 | 操作 |
| brisa | 打破 | 操作 |
| kovra | 覆盖 | 操作 |
| trega | 挖掘 | 操作 |
| gara | 吃 | 生存 |
| sova | 喝 | 生存 |
| norma | 睡 | 生存 |
| spira | 呼吸 | 生存 |
| vivra | 活 | 生存 |
| morka | 死 | 生存 |
| naksa | 出生 | 生存 |
| miri | 看 | 感知 |
| viski | 发现 | 感知 |
| audi | 听 | 感知 |
| fleri | 嗅 | 感知 |
| palmi | 触 | 感知 |
| gusti | 尝 | 感知 |
| parlo | 说 | 沟通 |
| kverido | 问 | 沟通 |
| nordaro | 命令 | 沟通 |
| prevalo | 申请 | 沟通 |
| respo | 答 | 沟通 |
| klamo | 喊 | 沟通 |
| skrida | 写 | 沟通 |
| lerda | 读 | 沟通 |
| namro | 命名 | 沟通 |
| silve | 沉默 | 沟通 |
| enstro | 教导 | 沟通 |
| pense | 想 | 认知 |
| sable | 知道 | 认知 |
| nolve | 不知 | 认知 |
| rembe | 记得 | 认知 |
| oblide | 忘记 | 认知 |
| kruve | 信任 | 认知 |
| dubre | 怀疑 | 认知 |
| kompre | 理解 | 认知 |
| korda | 守护 | 社会 |
| belga | 战斗 | 社会 |
| vinka | 胜 | 社会 |
| perda | 败 | 社会 |
| jurma | 聚集 | 社会 |
| regna | 统治 | 社会 |
| servo | 侍奉 | 社会 |
| forga | 建造 | 创造 |
| krasa | 燃烧/烤 | 创造 |
| molda | 塑造 | 创造 |
| trumba | 毁灭 | 创造 |
| sekra | 切 | 创造 |
| pleva | 编织 | 创造 |
| esta | 是 | 存在 |
| avra | 有 | 存在 |
| devra | 变成 | 存在 |
| perma | 留存 | 存在 |
| kamba | 变化 | 存在 |
| dekra | 判决 | 法律 |
| vokro | 投票 | 法律 |
| leksa | 立法 | 法律 |
| solvo | 赦免 | 法律 |
| mevra | 结婚 | 社会 |
| nurva | 养育 | 社会 |
| velta | 继承 | 社会 |
| kelta | 结盟 | 社会 |
| skinda | 断绝 | 社会 |
| medike | 治疗 | 医学 |
| salve | 痊愈 | 医学 |
| pikra | 绘画 | 文化 |
| skulva | 雕刻 | 文化 |
| kanta | 歌唱 | 文化 |
| ulva | 嚎叫 | 文化 |
| voltra | 狩猎 | 农业 |
| plovra | 犁地 | 农业 |
| kolva | 收获 | 农业 |
| ataka | 进攻 | 军事 |
| defra | 防御 | 军事 |
| retra | 撤退 | 军事 |
| serkla | 包围 | 军事 |
| renda | 投降 | 军事 |
| sigra | 攻陷 | 军事 |
| embra | 伏击 | 军事 |
| fortra | 筑防 | 军事 |
| ranka | 列阵 | 军事 |
| arkta | 设计 | 建筑 |
| elevra | 架设 | 建筑 |
| fondra | 奠基 | 建筑 |
| navra | 航行 | 交通 |
| aera | 飞行 | 交通 |
| travla | 旅行 | 交通 |
| kargre | 装载 | 交通 |
| deskargre | 卸载 | 交通 |
| ankre | 下锚 | 交通 |
| velkra | 扬帆 | 交通 |

## 第七章 音义关联框架

| 语义场 | 偏好元音 | 偏好辅音 | 音色 |
| --- | --- | --- | --- |
| 自然·大地 | /a/, /o/ | /k/, /g/, /r/, /l/ | 厚重、宽广 |
| 光·火·天空 | /e/, /i/, /a/ | /s/, /l/, /r/, /f/ | 明亮、向上 |
| 水·流动 | /ɛ/, /a/, /o/ | /l/, /v/, /n/, /r/ | 流动、变化 |
| 黑暗·深渊 | /u/, /ɔ/ | /x/, /g/, /z/, /ʃ/ | 沉重、压迫 |
| 族群·家庭 | /a/, /e/, /i/ | /m/, /n/, /l/, /w/ | 温暖、内聚 |
| 权威·法律 | /o/, /a/ | /t/, /k/, /d/, /r/ | 庄重、棱角 |
| 宗教·仪式 | /o/, /a/, /u/ | /d/, /n/, /l/, /s/ | 深沉、绵长 |
| 情感·心理 | /ɛ/, /ɔ/, /a/ | /v/, /n/, /ʒ/, /l/, /m/ | 柔软、不稳定 |

Anka 暗流效应：涉及神之本质的词汇包含 /ka/ 或 /an/ 回声；涉及根本性状态转换的动词包含 /ka/。凡俗活动词汇回避这两个音节。

## 第八章 综合例句

- Vira gara zuko. = 我吃肉。
- Al sidona kavo namro kina en talona. = 那位司辰在教堂为族人赐了名。
- Torma kavo ver skrida de sidona. = 书卷被司辰写了。
- Al kordor kavo belga por tara ankora. = 那位守护者为了神圣的土地而战。
- Vira devu re-forga al formo brisit. = 我们必须重建那座破碎的建筑。
- Ta gorka forte mora gorkik pra lo gorka. = 这座山远比那座山高大。
- Si Anka vose kavo ni trava vi seira, kinas vose kavo ni vivra. = 如果当初神没有走向天空，族人们就不会存活。
- Nova oblide ta nakova da! = 不要忘记这个誓言！
- Xanyin esta mantik ko gardor ko tervon de Lupo. Olu ni esta sporna, mi komra. = 寒陨是鲁珀的机械师、监护人和搭档。他不是配偶，而是伴侣。
- En frokala, al velders kavo sekra zuko su tavla, ko kavo balansmo por al kinas. = 在霜喉节，长老们在食台上分切猎肉，以天平分肉原则分配给族人。
- Al stormkorp kavo ataka al fortal de nalgov en nokra. Al komandor stormik kavo nordaro ke al soldiks devu defra al rendika. = 城市突击队在夜间进攻了非法政府的堡垒。总指挥下令士兵必须保护已投降者。
- Ven al kina renda, al belga devu merka. Ta esta al rendal. = 当一个人投降时，战斗必须停止。这就是投降权。
- Al akvadras de orta esta al mora ankel formo en volta. = 东部的引水渠是世界上最伟大的工程。
- Posta al belgal de 2083, vira kavo devu re-forga al urbas brisit. Un-mega soldiks kavo devra forgons. = 2083 年战争之后，我们必须重建那些破碎的城市。百万士兵转变为工匠。
- En kavora de 1743, al primik galvas kavo navra tra al maro gorkik, ko al travlors kavo viski tara ke ni un kina kavo miri ante. = 1743 年，首批帆船穿越了浩瀚的大海，旅者们发现了从未有族人见过的大地。
- Al navron sevu sable tidra komo sable sangra de olu. Si tidra kiru renda, nava povu navra. Si tidra kiru ataka, nava devu ankre. = 水手应当像了解自己的血液一样了解潮汐。若潮退，船可航行；若潮涌，船须抛锚。
- Anka kavo molda kina de zula ko malka. Posta ta, olu kavo dovo torma ko nordova. Ven al formo kasova esta, Anka kavo trava vi seira, ko ni kavo respo. = 神以血和泥塑成了族人。此后，他赐予了书卷与戒律。当造物完成之时，神走向了天空，不再回应。
- Dubrante ni esta dalsora. Dubrante esta al rema de komprete. = 怀疑不是亵渎。怀疑是智慧的根基。

> v8.1 更正：v8 例句里的 sidoni、kini、viska、deva 是旧拼写残留，按正文规则改为 sidona、kina、viski、devu。

## 第九章 待扩展

1. 文言阿特利尔语反向设计（根据通用语词根反构黏着语形态）
2. 卢恩符文与新书写系统的对接
3. 独立数字符号体系的视觉设计
4. 更多科学术语的具体应用（物理常数命名、化学命名法细则）
5. 文学语体与口语语体的系统性差异描述
