# copilotbox User Manual

> Your Web Development Efficiency Tool

---

## What is copilotbox?

copilotbox (Frontend Toolbox) is a command-line tool designed specifically for web developers.

**What can it do for you?**

- Quickly convert various encoding formats (Base64, URL, etc.)
- Easily convert code naming styles (camelCase, kebab-case, etc.)
- Conveniently process JSON data
- Convert between color formats
- Convert number units

---

## Installation and Usage

### 1. Installation

First, install Node.js, then open your terminal (Command Prompt/PowerShell) and enter:

```bash
npm install -g copilotbox
```

### 2. How to Use

Simply type commands directly in the terminal. All commands start with `copilotbox`.

```bash
copilotbox [command] [options]
```

### 3. Global Options

| Option | Description |
|--------|-------------|
| `-c` or `--copy` | Automatically copy result to clipboard |
| `-h` or `--help` | Show help information |
| `-V` or `--version` | Show version number |

---

## Quick Start

### Method 1: Interactive Menu (Recommended for Beginners)

If you're not sure which command to use, simply enter:

```bash
copilotbox menu
```

Then follow the prompts to select a function.

### Method 2: Quick Commands

Common functions have quick commands for one-click completion:

```bash
# Base64 encode/decode
copilotbox b64 hello              # Encode: "hello" -> Base64
copilotbox b64 -d aGVsbG8=       # Decode: Base64 -> "hello"

# URL encode/decode (for Chinese characters or special characters in URLs)
copilotbox url hello world        # Encode
copilotbox url -d hello%20world   # Decode

# Timestamp conversion
copilotbox ts                      # Get current timestamp
copilotbox ts 1774772651          # Convert timestamp to date

# Pixel and rem conversion
copilotbox px 16                   # 16px = 1rem

# Color conversion
copilotbox col #ff0000            # View color in all formats
```

### Method 3: Unified Entry Point

If you know the target format, use the unified entry:

```bash
copilotbox to <target-format> <content-to-convert>

# Examples
copilotbox to b64 hello           # Base64 encode
copilotbox to url hello          # URL encode
copilotbox to hex 255            # Base conversion
```

### Method 4: Smart Detection

Enter content and the system will automatically identify the type and convert:

```bash
copilotbox run aGVsbG8=
```

The system will automatically detect this as Base64 and decode it.

---

## Detailed Feature Guide

### 1. Base64 Encoding/Decoding

**Purpose**: Base64 is an encoding method commonly used for data transmission and storage.

```bash
# Encode (convert Chinese or special characters to Base64)
copilotbox b64 hello
# Result: aGVsbG8=

# Decode (convert Base64 back to original text)
copilotbox b64 -d aGVsbG8=
# Result: hello
```

### 2. URL Encoding/Decoding

**Purpose**: Used for handling Chinese characters or special characters in URLs.

```bash
# Encode
copilotbox url hello world
# Result: hello%20world

# Decode
copilotbox url -d hello%20world
# Result: hello world
```

### 3. Case Conversion

**Purpose**: Convert between different code naming styles.

```bash
# Convert to camelCase
copilotbox case hello-world -t camel
# Result: helloWorld

# Convert to kebab-case
copilotbox case helloWorld -t kebab
# Result: hello-world

# Convert to snake_case
copilotbox case helloWorld -t snake
# Result: hello_world

# Convert to PascalCase
copilotbox case hello-world -t pascal
# Result: HelloWorld
```

### 4. JSON Processing

**Purpose**: Format JSON, minify JSON, compare differences.

```bash
# Format JSON (pretty print)
copilotbox json '{"a":1,"b":2}'
# Result:
# {
#   "a": 1,
#   "b": 2
# }

# Minify JSON (remove whitespace)
copilotbox json -c '{"a":1,"b":2}'
# Result: {"a":1,"b":2}
```

### 5. Timestamp Conversion

**Purpose**: Timestamp is how computers store time, the number of seconds since January 1, 1970.

```bash
# Get current timestamp
copilotbox ts

# Convert timestamp to date
copilotbox ts 1774772651

# Convert date to timestamp
copilotbox ts "2026-01-01"
```

### 6. px/rem Conversion

**Purpose**: Convert between pixel and rem units in web development.

```bash
# px to rem (assuming root font size is 16px)
copilotbox px 32
# Result: 32px = 2rem
```

### 7. Base Conversion

**Purpose**: Convert numbers between different bases.

```bash
# Hex to decimal
copilotbox hex ff
# Result: 255

# Specify base conversion (format: value:base)
copilotbox hex ff:16     # hex ff to decimal
copilotbox hex 1010:2   # binary 1010 to decimal
```

### 8. Color Conversion

**Purpose**: Convert between different color formats.

```bash
# View color in all formats
copilotbox color #ff0000
# Output: HEX: #ff0000, RGB: rgb(255, 0, 0), HSL: hsl(0, 100%, 50%)

# Adjust opacity
copilotbox color alpha #ff0000 0.5
# Result: rgba(255, 0, 0, 0.5)
```

---

## FAQ

### Q: What is "clipboard"?
A: The clipboard is a place in your computer where content is temporarily stored. Using the `-c` option will automatically copy the result to the clipboard, which you can then paste elsewhere.

### Q: What is the command line?
A: The command line (terminal/console) is a place where you enter text commands. On Windows, you can open "Command Prompt" or "PowerShell".

### Q: What's the difference between encoding and decoding?
A: Encoding converts normal text to a special format (like Base64), while decoding converts the special format back to normal text.

### Q: How to view all commands?
A: Enter `copilotbox --help` to see all available commands.

---

## Quick Command Reference

| Function | Command | Example |
|----------|---------|---------|
| Base64 encode | `copilotbox b64 <text>` | `copilotbox b64 hello` |
| Base64 decode | `copilotbox b64 -d <encoded>` | `copilotbox b64 -d aGVsbG8=` |
| URL encode | `copilotbox url <text>` | `copilotbox url hello` |
| URL decode | `copilotbox url -d <encoded>` | `copilotbox url -d hello%20world` |
| Case conversion | `copilotbox case <text> -t <type>` | `copilotbox case hello -t kebab` |
| JSON format | `copilotbox json <json-string>` | `copilotbox json '{"a":1}'` |
| JSON minify | `copilotbox json -c <json-string>` | `copilotbox json -c '{"a":1}'` |
| Current timestamp | `copilotbox ts` | - |
| px to rem | `copilotbox px <value>` | `copilotbox px 16` |
| Color conversion | `copilotbox color <color>` | `copilotbox color #ff0000` |
| Interactive menu | `copilotbox menu` | - |

---

## Support

If you have any questions or suggestions, please feel free to give feedback!

Version: 1.0.0
