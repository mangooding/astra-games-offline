# Astra 游戏库

**[项目主页](https://mangooding.github.io/astra-games-offline/)　·　[试玩 Mossmere](https://mangooding.github.io/astra-games-offline/games/mossmere/index.html?play=1)　·　[下载离线包](https://github.com/mangooding/astra-games-offline/archive/refs/heads/main.zip)**

按名称、类型或作者搜索 42 款网页游戏，点击封面上的爱心即可收藏。保存后可离线浏览全部条目，断网游玩《Mossmere》。其余 41 款提供原站链接，游玩时需要联网。

[![Astra 游戏库首页，展示 Mossmere 的月夜山谷和游戏目录](assets/preview.jpg)](https://mangooding.github.io/astra-games-offline/)

## 保存到浏览器

打开[项目主页](https://mangooding.github.io/astra-games-offline/)，点击「保存到浏览器」。等页面显示保存成功，就能用同一浏览器打开同一网址，断网查找游戏和游玩《Mossmere》。建议把网址加入书签。

浏览器副本约占 35 MB，只有主动点击后才会下载完整游戏。通过「离线指南」可以更新或移除副本。移除副本会保留收藏和城镇存档。浏览器可能在空间不足时清理缓存，需要长期保留时请下载 ZIP。

## 下载到电脑

1. [下载 ZIP](https://github.com/mangooding/astra-games-offline/archive/refs/heads/main.zip)，把整个文件夹解压到电脑上。
2. 用浏览器打开最外层的 `index.html`。浏览目录不需要安装依赖或启动服务器。
3. 点击「离线玩 Mossmere」进入城镇，或按 `/` 聚焦搜索框。其他卡片的「前往原站」会在新标签页访问各自的网站。

## 我的收藏

「我的收藏」可以和搜索、分类叠加使用。再次点击爱心可取消收藏。收藏只保存在当前浏览器的本地存储中，在线版和解压版各自独立。浏览器限制本地存储时，收藏仅在当前页面有效。

## Mossmere · A Living Miniature

这是 Ethan Mollick 制作的微缩城镇模拟游戏。随包提供 **4.5.0 英文无声版**，包含 99 张图鉴。建议使用支持 WebGL 2 的桌面浏览器并开启硬件加速。

| 按键 | 操作 |
| --- | --- |
| 空格 | 暂停或继续 |
| 1、2、3、4 | 切换为 1、2、4、12 倍速 |
| O | 打开图鉴 |
| H | 显示或隐藏界面 |

也可单独打开 `games/mossmere/index.html`。直接打开会先显示图鉴，从目录启动则直接进入城镇。浏览器对本地文件的存档支持各有不同。移动文件或更换浏览器前，可在 **Settings → Move a town → Save to file** 导出城镇。

## 目录与授权

- 条目和外链参考 [Astra 可玩游戏库](https://fucheng830.github.io/astra-games/)。游戏名称归各自权利人所有。41 款外链游戏不在本仓库分发，链接的可用性由原站决定。
- 本项目的目录代码、原创 SVG 封面和构建工具采用 [MIT 许可](LICENSE)。封面是示意图。原站游戏截图未随包分发。
- [Mossmere 上游源码](https://github.com/emollick/mossmere/tree/2215ef62de5fed48ce6cb1f99674911d54a13d91) © 2026 Ethan Mollick，按[原始 MIT 许可](games/mossmere/LICENSE)分发。离线构建去掉了音乐、音效和相应的播放控件。游戏内嵌的 Three.js、Lucide 和字体等保留[各自的许可声明](games/mossmere/third-party-notices.txt)。
- 首页月夜、雪景图片来自上游的 [Mossmere 图鉴](https://github.com/emollick/mossmere/tree/2215ef62de5fed48ce6cb1f99674911d54a13d91/public/moments)。春日集市截图取自本项目的离线版。

## 维护和构建

`catalog.js` 中每项的 `url` 指向原站，只有已获得分发许可并通过断网测试的游戏才设置 `local`。封面由 `covers.js` 按目录原始顺序生成。页面会将可离线游玩的项目排在前面。

以下步骤仅用于重新构建游戏。使用 Node.js 22.12+、npm 和 Git，在本项目根目录运行。检出的是已包含 MIT 许可的固定提交，首次构建需联网。

```sh
git clone --no-checkout --filter=blob:none https://github.com/emollick/mossmere.git ../mossmere-source
git -C ../mossmere-source sparse-checkout set --no-cone '/LICENSE' '/package*.json' '/scripts/offline.mjs' '/index.html' '/public/third-party-notices.txt' '/public/crest.svg' '/public/moments/*.webp' '/src/*' '!/src/*.test.mjs' '!/src/audio.js'
git -C ../mossmere-source checkout --detach 2215ef62de5fed48ce6cb1f99674911d54a13d91
npm --prefix ../mossmere-source ci --omit=dev --ignore-scripts --no-audit --no-fund
node tools/build-mossmere.mjs ../mossmere-source
```

脚本在临时目录调用上游的单文件构建工具，核对图鉴数量、版权声明和音频排除情况后写入 `games/mossmere/`。测试时断开网络，用新浏览器会话打开本地目录，检查搜索、筛选和离线入口，再确认城镇渲染正常、暂停和变速均有响应。
