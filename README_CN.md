# copilotbox (前端百宝箱)

> Web开发者必备的 CLI 工具集

[![npm](https://img.shields.io/npm/v/copilotbox)](https://www.npmjs.com/package/copilotbox)
[![license](https://img.shields.io/npm/l/copilotbox)](LICENSE)

## 特性

- ⚡ **一键快捷命令** - 无需记忆长命令
- 🏷️ **命名转换** - camelCase, kebab-case, snake_case, PascalCase 等互转
- 📦 **JSON 处理** - 格式化、压缩、比对
- 🔐 **编解码** - Base64, URL, Unicode
- 🎨 **颜色转换** - HEX, RGB, HSL 互转，支持颜色预览
- 🔢 **数字转换** - 时间戳、进制、px/rem/em
- 💡 **交互友好** - ora loading 效果 + inquirer 引导
- 📋 **一键复制** - 结果自动复制到剪贴板

## 安装

```bash
npm install -g copilotbox
```

## 快速开始

```bash
# 查看帮助
copilotbox --help

# 交互式菜单
copilotbox menu
```

## 🚀 快捷命令（推荐）

| 命令 | 功能 | 示例 |
|------|------|------|
| `b64 <text>` | Base64 编码 | `copilotbox b64 你好` |
| `b64 -d <text>` | Base64 解码 | `copilotbox b64 -d 5L2g5aW9` |
| `url <text>` | URL 编码 | `copilotbox url 你好` |
| `url -d <text>` | URL 解码 | `copilotbox url -d %E4%BD%A0` |
| `uni <text>` | Unicode 编码 | `copilotbox uni 你好` |
| `uni -d <text>` | Unicode 解码 | `copilotbox uni -d \u4f60\u597d` |
| `ts` | 当前时间戳 | `copilotbox ts` |
| `ts --now` | 当前时间戳 | `copilotbox ts --now` |
| `ts <timestamp>` | 时间戳转日期 | `copilotbox ts 1774772651` |
| `hex <num>` | 进制转换 | `copilotbox hex ff:16` |
| `px <value>` | px↔rem 转换 | `copilotbox px 16` |
| `col <color>` | 颜色转换 | `copilotbox col #ff0000` |

## 命令列表

### 命名转换 (case/c)

```bash
# 基本转换
copilotbox c "helloWorld" -t kebab    # hello-world
copilotbox c "hello_world" -t camel   # helloWorld
copilotbox c "helloWorld" -t snake    # hello_world
copilotbox c "helloWorld" -t pascal   # HelloWorld

# CSS 类名
copilotbox case "btn primary" --type css

# 批量转换
copilotbox case batch "line1\nline2" -t kebab
```

### JSON 处理 (json/j)

```bash
# 格式化
copilotbox j '{"a":1}' --format

# 压缩
copilotbox j '{"a":1}' --minify

# JSON 转 JS 对象
copilotbox json to-js '{"a":1}'

# JSON 比对
copilotbox json diff
```

### 编解码 (encode/e)

```bash
# Base64
copilotbox e base64 "你好"           # 编码
copilotbox e base64 "5L2g5aW9" -d    # 解码

# URL
copilotbox e url "你好世界"           # 编码
copilotbox e url "%E4%BD%A0" -d      # 解码
```

### 颜色转换 (color/col)

```bash
# 颜色互转
copilotbox col "#ff0000"
# 输出: HEX, RGB, HSL

# 调整透明度
copilotbox col alpha "#ff0000" 0.5

# 混合颜色
copilotbox col mix "#ff0000" "#0000ff" --weight 0.5
```

### 数字转换 (convert/conv)

```bash
# 时间戳
copilotbox conv timestamp 1774772242    # 转日期
copilotbox conv timestamp "2026-01-01"   # 转时间戳

# 进制转换
copilotbox conv base "ff:16"     # ff(16进制) -> 255
copilotbox conv base "1010:2"    # 1010(2进制) -> 10

# px/rem/em
copilotbox conv px 32            # 32px -> 2rem
```

## 全局选项

| 选项 | 说明 |
|------|------|
| `-V, --version` | 显示版本号 |
| `-c, --copy` | 自动复制结果到剪贴板 |
| `-h, --help` | 显示帮助 |

## 别名

| 命令 | 别名 |
|------|------|
| `case` | `c` |
| `json` | `j` |
| `encode` | `e` |
| `color` | `col` |
| `convert` | `conv` |

## 本地开发

```bash
# 安装依赖
npm install

# 调试运行
npm run dev

# 本地链接测试
npm link
```

## 许可证

MIT
