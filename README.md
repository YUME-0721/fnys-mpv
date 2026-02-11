# fntv 桌面客户端

![Electron](https://img.shields.io/badge/Electron-47848F?style=for-the-badge&logo=Electron&logoColor=white)
![Vue](https://img.shields.io/badge/Vue.js-4FC08D?style=for-the-badge&logo=vue.js&logoColor=white)

> 🔀 本项目基于 [QiaoKes/fntv-electron](https://github.com/QiaoKes/fntv-electron) 二次开发，感谢原作者的开源贡献。

飞牛影视桌面客户端，基于Electron构建，提供更好的桌面体验和增强功能。

<img src="resource/docs/switch.png" width="90%">
<img src="resource/docs/simple.png" width="90%">


## ✨ 主要功能

- **原生桌面体验** - 基于飞牛影视Web端构建的桌面应用，提供类原生体验
- **多账户管理** - 支持自动登录，支持多账户管理，自由切换账户和服务器
- **硬解播放** - 使用MPV播放器，支持H264 / HEVC / VP9 / AV1等编码格式
- **直链播放** - 适配官方直链 / STRM播放，默认使用302重定向，可以在托盘处调整为nas代理模式
- **进度回传** - MPV播放器支持实时将进度回传到飞牛服务器
- **弹幕支持** - MPV播放器支持弹幕自动匹配加载，无法匹配时支持手动搜索
- **现代化界面** - 采用ModernZ界面框架，提供现代化的用户界面和更丰富的交互体验
- **视频增强** - 内置anime4K着色器以及对应预设模式
- **智能跳过** - 可在MPV播放器界面设置。支持三种跳过片头片尾模式：章节检查，手动设置片头片尾，快捷键跳过固定时长



您的每一次 star ⭐ 都是我持续优化的动力。让我们一起维护这个用爱发电的项目！


## 📦 安装方法

### 预编译版本

前往 [Releases页面](https://github.com/QiaoKes/fntv-electron/releases) 下载最新版本：

* 文件名: `FNMedia_${version}_${os}_${arch}.${ext}`

1.字段含义：

- version：版本号
- os：操作系统
- arch：系统架构
- ext：文件扩展名

2.安装步骤

- windows直接安装即可使用

### 从源码构建

1. 克隆仓库：

```bash
git clone https://github.com/QiaoKes/fntv-electron.git
cd fntv-electron
```

2. 安装依赖：

```bash
npm i
```

3. 运行开发模式：

```bash
npm start
```

5. 构建安装包：

```bash
npm run build:win
```

## 常用问题Q&A

### 1.弹幕相关问题？

弹幕问题查看uosc_danmaku的文档，根据文档内容调整配置。虽然播放器界面已从UOSC迁移到ModernZ，但弹幕功能模块仍沿用uosc_danmaku名称，功能完全可用。


### 2. 视频播放卡慢，双显卡，调用时发现使用核显

以下两种方法任选其一：

1) NVIDIA控制面板-管理3D设置-程序设置-添加飞牛影视-应用
2) 设置-系统-屏幕-图形显示-添加飞牛影视-选择高性能

## ⌨️ MPV播放器

1. 快捷键

```text
部分快捷键兼容potplayer
查看安装目录下
third_party\fntv-mpv\portable_config\input.conf
```

2. 播放器界面
   现在使用ModernZ界面框架，提供现代化的用户界面和更丰富的功能，包括：
   - 中文界面支持
   - 窗口控制按钮（最小化、最大化、关闭）
   - 增强的播放列表功能
   - 改进的字幕和弹幕控制
   - 更好的触摸设备支持

3. MPV配置由以下仓库单独管理:
   [fntv-mpv-config](https://github.com/QiaoKes/fntv-mpv-config)


## 🙏 特别感谢

本项目参考以下开源项目：

- [enable-chromium-hevc-hardware-decoding](https://github.com/StaZhu/enable-chromium-hevc-hardware-decoding) - Chromium HEVC硬解码支持
- [electron-media-patch](https://github.com/5rahim/electron-media-patch) - Electron硬解码补丁
- [fnToPotplayer](https://github.com/gudqs7/fnToPotplayer) - 飞牛影视调用Potplayer
- [fnos-tv](https://github.com/thshu/fnos-tv) - fnos-tv 支持弹幕的飞牛影视
- [mpv弹幕插件](https://github.com/Tony15246/uosc_danmaku) - uosc_danmaku 基于uosc的弹幕插件（注：虽然播放器界面已从UOSC迁移到ModernZ，但弹幕功能模块仍兼容运行）


## 📄 许可证

本项目采用 [GPL3.0 许可证](LICENSE)

Copyright (c) 2025 Tag mig hånden

---

**温馨提示**：本项目为第三方客户端，与飞牛影视官方无关。使用前请确保遵守相关服务条款。
