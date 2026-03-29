#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import ora from 'ora';
import clipboard from 'clipboardy';

// 导入工具函数
import { createSpinner, copyToClipboard } from './utils.js';

// 导入命令模块
import * as caseCmd from './commands/case.js';
import * as jsonCmd from './commands/json.js';
import * as encodeCmd from './commands/encode.js';
import * as colorCmd from './commands/color.js';
import * as convertCmd from './commands/convert.js';

const program = new Command();

// 导出供命令使用
export { createSpinner, copyToClipboard };

// ========== 辅助函数 ==========

// ========== 智能转换命令（核心功能）==========

// Base64
function cmdBase64(text, options = {}) {
  const spinner = createSpinner('处理中...').start();
  try {
    const result = Buffer.from(text, 'utf-8').toString('base64');
    spinner.succeed(chalk.green('完成!'));
    console.log(chalk.cyan(result));
    if (options.copy) copyToClipboard(result);
    return result;
  } catch (error) {
    spinner.fail(chalk.red(error.message));
  }
}

function cmdBase64Decode(text, options = {}) {
  const spinner = createSpinner('处理中...').start();
  try {
    const result = Buffer.from(text, 'base64').toString('utf-8');
    spinner.succeed(chalk.green('完成!'));
    console.log(chalk.cyan(result));
    if (options.copy) copyToClipboard(result);
    return result;
  } catch (error) {
    spinner.fail(chalk.red('解码失败，请检查输入是否有效 Base64'));
  }
}

// URL
function cmdUrl(text, options = {}) {
  const spinner = createSpinner('处理中...').start();
  try {
    const result = encodeURIComponent(text);
    spinner.succeed(chalk.green('完成!'));
    console.log(chalk.cyan(result));
    if (options.copy) copyToClipboard(result);
    return result;
  } catch (error) {
    spinner.fail(chalk.red(error.message));
  }
}

function cmdUrlDecode(text, options = {}) {
  const spinner = createSpinner('处理中...').start();
  try {
    const result = decodeURIComponent(text);
    spinner.succeed(chalk.green('完成!'));
    console.log(chalk.cyan(result));
    if (options.copy) copyToClipboard(result);
    return result;
  } catch (error) {
    spinner.fail(chalk.red('解码失败，请检查 URL 编码'));
  }
}

// 时间戳
function cmdTimestamp(value, options = {}) {
  const spinner = createSpinner('获取中...').start();
  try {
    let timestamp, date;
    if (!value || value === 'now') {
      timestamp = Date.now();
      date = new Date(timestamp);
    } else {
      timestamp = parseInt(value);
      if (isNaN(timestamp)) {
        date = new Date(value);
        timestamp = date.getTime();
      } else {
        if (timestamp < 1e12) timestamp *= 1000;
        date = new Date(timestamp);
      }
    }
    spinner.succeed(chalk.green('完成!'));
    console.log(chalk.cyan('\n时间戳:'));
    console.log(chalk.white('  毫秒: '), timestamp);
    console.log(chalk.white('  秒:   '), Math.floor(timestamp / 1000));
    console.log(chalk.cyan('\n日期:'));
    console.log(chalk.white('  本地: '), date.toLocaleString('zh-CN'));
    console.log(chalk.white('  ISO:  '), date.toISOString());
    if (options.copy) copyToClipboard(Math.floor(timestamp / 1000).toString());
  } catch (error) {
    spinner.fail(chalk.red(error.message));
  }
}

// 进制转换
function cmdHex(value, options = {}) {
  const spinner = createSpinner('转换中...').start();
  try {
    const [num, fromBase] = value.includes(':') ? value.split(':') : [value, '10'];
    const base = parseInt(fromBase) || 10;
    const numInt = parseInt(num, base);
    if (isNaN(numInt)) throw new Error('无效的数字');
    spinner.succeed(chalk.green('完成!'));
    console.log(chalk.cyan(`\n${num} (${base}进制) 转换为:`));
    console.log(chalk.white('  十进制: '), numInt);
    console.log(chalk.white('  十六进制:'), '0x' + numInt.toString(16).toUpperCase());
    console.log(chalk.white('  八进制: '), '0o' + numInt.toString(8));
    console.log(chalk.white('  二进制: '), '0b' + numInt.toString(2));
    if (options.copy) copyToClipboard('0x' + numInt.toString(16).toUpperCase());
  } catch (error) {
    spinner.fail(chalk.red(error.message));
  }
}

// px/rem
function cmdPx(value, options = {}) {
  const spinner = createSpinner('转换中...').start();
  try {
    const px = parseFloat(value);
    if (isNaN(px)) throw new Error('无效的像素值');
    const rem = px / 16;
    spinner.succeed(chalk.green('完成!'));
    console.log(chalk.cyan(`\n${px}px 转换 (根字体 16px):`));
    console.log(chalk.white('  px:  '), px + 'px');
    console.log(chalk.white('  rem: '), rem.toFixed(4) + 'rem');
    if (options.copy) copyToClipboard(rem.toFixed(4) + 'rem');
  } catch (error) {
    spinner.fail(chalk.red(error.message));
  }
}

// 颜色
function cmdColor(value, options = {}) {
  const spinner = createSpinner('转换中...').start();
  try {
    // 简化版颜色转换
    let hex = value.startsWith('#') ? value : '#' + value;
    if (hex.length === 4) { // #RGB -> #RRGGBB
      hex = '#' + hex[1]+hex[1] + hex[2]+hex[2] + hex[3]+hex[3];
    }
    const r = parseInt(hex.substring(1, 3), 16);
    const g = parseInt(hex.substring(3, 5), 16);
    const b = parseInt(hex.substring(5, 7), 16);

    spinner.succeed(chalk.green('完成!'));
    console.log(chalk.bgHex(hex)(` ${hex} `) + ' \n');
    console.log(chalk.white('  HEX:  '), hex);
    console.log(chalk.white('  RGB:  '), `rgb(${r}, ${g}, ${b})`);
    if (options.copy) copyToClipboard(hex);
  } catch (error) {
    spinner.fail(chalk.red('无效的颜色值'));
  }
}

// ========== 主命令：一个 "to" 命令 + 目标格式 ==========

const toCmd = new Command('to')
  .description('🔄 格式转换: to <目标格式> <值>')
  .argument('<type>', '目标类型 (b64/url/hex/px/color/ts)')
  .argument('<value>', '要转换的值')
  .option('-c, --copy', '复制结果到剪贴板')
  .option('-d, --decode', '解码模式')
  .action(async (type, value, options) => {
    switch (type) {
      case 'b64':
      case 'base64':
        options.decode ? cmdBase64Decode(value, options) : cmdBase64(value, options);
        break;
      case 'url':
        options.decode ? cmdUrlDecode(value, options) : cmdUrl(value, options);
        break;
      case 'hex':
        cmdHex(value, options);
        break;
      case 'px':
      case 'rem':
        cmdPx(value, options);
        break;
      case 'color':
      case 'c':
        cmdColor(value, options);
        break;
      case 'ts':
      case 'time':
      case 'timestamp':
        cmdTimestamp(value, options);
        break;
      default:
        console.log(chalk.yellow(`未知类型: ${type}`));
        console.log(chalk.cyan('支持的类型: b64, url, hex, px, color, ts'));
    }
  });
program.addCommand(toCmd);

// ========== 更简单的：直接输入，自动推断 ==========

const runCmd = new Command('run')
  .description('🎯 智能转换: 自动识别输入类型')
  .argument('<input>', '要转换的内容')
  .option('-c, --copy', '复制结果到剪贴板')
  .option('-t, --to <type>', '指定目标格式 (默认自动识别)')
  .action(async (input, options) => {
    const spinner = createSpinner('智能识别中...').start();

    // 自动识别类型
    let detected = 'text';
    let result;

    if (options.to) {
      // 指定了目标格式
      const type = options.to;
      if (type === 'b64' || type === 'base64') {
        result = Buffer.from(input, 'utf-8').toString('base64');
      } else if (type === 'url') {
        result = encodeURIComponent(input);
      } else if (type === 'hex') {
        cmdHex(input, options);
        return;
      } else if (type === 'px' || type === 'rem') {
        cmdPx(input, options);
        return;
      } else if (type === 'color' || type === 'c') {
        cmdColor(input, options);
        return;
      } else if (type === 'ts' || type === 'time') {
        cmdTimestamp(input, options);
        return;
      }
      spinner.succeed(chalk.green(`转换为 ${type} 成功!`));
      console.log(chalk.cyan(result));
      if (options.copy) copyToClipboard(result);
      return;
    }

    // 自动检测
    if (/^[0-9]+$/.test(input)) {
      // 纯数字 -> 时间戳或进制
      if (input.length > 8) {
        detected = 'timestamp(ms)';
        cmdTimestamp(input, options);
      } else {
        detected = 'number';
        cmdHex(input, options);
      }
    } else if (/^\d{10}$/.test(input)) {
      detected = 'timestamp(s)';
      cmdTimestamp(input, options);
    } else if (input.startsWith('#') || /^[0-9a-fA-F]{3,6}$/.test(input)) {
      detected = 'color';
      cmdColor(input, options);
    } else if (/^[A-Za-z0-9+/]+={0,2}$/.test(input) && input.length % 4 === 0) {
      detected = 'base64';
      cmdBase64Decode(input, options);
    } else if (/%[0-9A-Fa-f]{2}/.test(input)) {
      detected = 'url';
      cmdUrlDecode(input, options);
    } else if (/^\\u[0-9a-fA-F]{4}/.test(input)) {
      detected = 'unicode';
      const result = input.replace(/\\u([0-9a-fA-F]{4})/g, (_, code) =>
        String.fromCharCode(parseInt(code, 16))
      );
      spinner.succeed(chalk.green('识别为 Unicode 解码!'));
      console.log(chalk.cyan(result));
      if (options.copy) copyToClipboard(result);
    } else {
      // 默认: 提供转换选项
      spinner.stop();
      console.log(chalk.yellow(`\n检测到文本 "${input.slice(0, 15)}${input.length > 15 ? '...' : ''}"，请选择转换方式:\n`));
      console.log('  1) Base64 编码');
      console.log('  2) URL 编码');
      console.log('  3) 时间戳转日期');
      console.log('  4) 颜色转换');
      console.log('  5) 进制转换');
      console.log('  6) px 转 rem\n');

      const { action } = await inquirer.prompt([
        {
          type: 'input',
          name: 'action',
          message: '请输入选项编号 (1-6):',
          validate: (input) => {
            const num = parseInt(input);
            return (num >= 1 && num <= 6) || '请输入 1-6 之间的数字';
          }
        }
      ]);

      const map = { '1': 'b64', '2': 'url', '3': 'ts', '4': 'color', '5': 'hex', '6': 'px' };
      const selected = map[action];

      // 执行选择的转换
      if (selected === 'b64') cmdBase64(input, options);
      else if (selected === 'url') cmdUrl(input, options);
      else if (selected === 'ts') cmdTimestamp(input, options);
      else if (selected === 'color') cmdColor(input, options);
      else if (selected === 'hex') cmdHex(input, options);
      else if (selected === 'px') cmdPx(input, options);
    }

    if (detected !== 'text') {
      spinner.succeed(chalk.green(`自动识别为 ${detected}`));
    }
  });
program.addCommand(runCmd);

// ========== 快捷单独命令（保留但简化）==========

// Base64 快捷
program
  .command('b64')
  .description('Base64 编码/解码')
  .argument('<text>', '要处理的文本')
  .option('-d, --decode', '解码')
  .option('-c, --copy', '复制结果到剪贴板')
  .action(async (text, options) => {
    options.decode ? cmdBase64Decode(text, options) : cmdBase64(text, options);
  });

// URL 快捷
program
  .command('url')
  .description('URL 编码/解码')
  .argument('<text>', '要处理的文本')
  .option('-d, --decode', '解码')
  .option('-c, --copy', '复制结果到剪贴板')
  .action(async (text, options) => {
    options.decode ? cmdUrlDecode(text, options) : cmdUrl(text, options);
  });

// 时间戳
program
  .command('ts')
  .description('时间戳转换')
  .argument('[value]', '时间戳或日期')
  .option('-n, --now', '获取当前时间戳')
  .option('-c, --copy', '复制结果到剪贴板')
  .action(async (value, options) => {
    cmdTimestamp(value || (options.now ? 'now' : 'now'), options);
  });

// 进制
program
  .command('hex')
  .description('进制转换')
  .argument('<value>', '数字:源进制 (如 ff:16)')
  .option('-c, --copy', '复制结果到剪贴板')
  .action(async (value, options) => {
    cmdHex(value, options);
  });

// px
program
  .command('px')
  .description('px/rem 转换')
  .argument('<value>', '像素值')
  .option('-c, --copy', '复制结果到剪贴板')
  .action(async (value, options) => {
    cmdPx(value, options);
  });

// ========== 主入口 ==========

program
  .name('copilotbox')
  .description(chalk.cyan('前端百宝箱') + ' - Web开发者必备的CLI工具集')
  .version('1.0.0');

// 交互式主菜单
program
  .command('menu')
  .description('打开交互式菜单')
  .action(async () => {
    console.log(chalk.cyan('\n=== 前端百宝箱 - 交互式菜单 ===\n'));
    console.log('  1) to 格式转换     - Base64/URL/JSON等编码互转');
    console.log('  2) run 智能识别    - 自动识别输入类型并转换');
    console.log('  3) 命名转换        - camelCase/kebab-case等命名风格');
    console.log('  4) JSON 处理       - 格式化/压缩/JSON与JS互转');
    console.log('  5) 退出\n');

    const { category } = await inquirer.prompt([
      {
        type: 'input',
        name: 'category',
        message: '请输入选项编号 (1-5):',
        validate: (input) => {
          const num = parseInt(input);
          return (num >= 1 && num <= 5) || '请输入 1-5 之间的数字';
        }
      }
    ]);

    const map = { '1': 'to', '2': 'run', '3': 'case', '4': 'json', '5': 'exit' };
    const selected = map[category];

    if (selected === 'exit') {
      console.log(chalk.yellow('\n再见! 👋\n'));
      return;
    }

    // 打印详细提示
    const hint = {
      to: '格式转换统一入口\n  copilotbox to b64 你好      → Base64编码\n  copilotbox to url 你好     → URL编码\n  copilotbox to hex 255      → 进制转换',
      run: '智能识别转换，自动判断类型\n  copilotbox run 5L2g5aW9     → 识别为Base64并解码\n  copilotbox run hello%20world → 识别为URL并解码',
      case: '命名风格转换\n  copilotbox case helloWorld -t kebab   → hello-world\n  copilotbox case hello-world -t camel   → helloWorld',
      json: 'JSON处理工具\n  copilotbox json "{}"              → 格式化JSON\n  copilotbox json -c                  → JSON压缩'
    };
    console.log(chalk.blue(`\n💡 ${hint[selected]}\n`));
  });

// 注册子命令
caseCmd.register(program);
jsonCmd.register(program);
encodeCmd.register(program);
colorCmd.register(program);
convertCmd.register(program);

// 全局选项
program
  .option('-c, --copy', '自动复制结果到剪贴板');

// 解析参数
program.parse();
