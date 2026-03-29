/**
 * 数字转换命令
 */

import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import clipboard from 'clipboardy';
import { createSpinner, copyToClipboard } from '../utils.js';

export function register(program) {
  // 主命令：convert
  const convertCommand = new Command('convert')
    .description('🔢 数字转换工具')
    .argument('<value>', '要转换的值')
    .option('-t, --type <type>', '转换类型 (timestamp/hex/base/rem)')
    .option('-c, --copy', '复制结果到剪贴板')
    .action(async (value, options) => {
      const { type } = options;
      const spinner = createSpinner('转换中...').start();

      try {
        let results = {};

        if (type === 'timestamp' || !type) {
          // 时间戳转换
          let timestamp = parseInt(value);
          
          if (isNaN(timestamp)) {
            // 尝试解析日期
            const date = new Date(value);
            if (isNaN(date.getTime())) {
              throw new Error('无效的时间戳或日期格式');
            }
            timestamp = date.getTime();
          }

          // 判断是秒还是毫秒
          if (timestamp < 1e12) timestamp *= 1000;

          const date = new Date(timestamp);
          
          results.timestamp = {
            ms: timestamp,
            s: Math.floor(timestamp / 1000),
            date: date.toLocaleString('zh-CN'),
            iso: date.toISOString(),
            utc: date.toUTCString()
          };
        } 
        else if (type === 'hex') {
          // 进制转换
          const num = parseInt(value, 10);
          if (isNaN(num)) throw new Error('无效的数字');
          
          results.hex = {
            dec: num,
            hex: '0x' + num.toString(16).toUpperCase(),
            oct: '0o' + num.toString(8),
            bin: '0b' + num.toString(2)
          };
        }
        else if (type === 'base') {
          // 指定进制转换
          const [num, fromBase] = value.split(':');
          const base = parseInt(fromBase) || 10;
          const numInt = parseInt(num, base);
          
          if (isNaN(numInt)) throw new Error('无效的数字');
          
          results.base = {
            original: `${num} (${base}进制)`,
            dec: numInt,
            hex: '0x' + numInt.toString(16).toUpperCase(),
            oct: '0o' + numInt.toString(8),
            bin: '0b' + numInt.toString(2)
          };
        }
        else if (type === 'rem') {
          // px/rem/em 转换
          const px = parseFloat(value);
          const rootFontSize = 16; // 默认 16px
          
          if (isNaN(px)) throw new Error('无效的像素值');
          
          results.rem = {
            px: px + 'px',
            rem: (px / rootFontSize).toFixed(4) + 'rem',
            em: (px / rootFontSize).toFixed(4) + 'em'
          };
        }

        spinner.succeed(chalk.green('转换完成!'));
        
        // 输出结果
        if (results.timestamp) {
          console.log(chalk.cyan('\n时间戳转换结果:'));
          console.log(chalk.white('  毫秒:  '), results.timestamp.ms);
          console.log(chalk.white('  秒:    '), results.timestamp.s);
          console.log(chalk.white('  日期:  '), results.timestamp.date);
          console.log(chalk.white('  ISO:   '), results.timestamp.iso);
        } else if (results.hex) {
          console.log(chalk.cyan('\n进制转换结果:'));
          console.log(chalk.white('  十进制: '), results.hex.dec);
          console.log(chalk.white('  十六进制:'), results.hex.hex);
          console.log(chalk.white('  八进制: '), results.hex.oct);
          console.log(chalk.white('  二进制: '), results.hex.bin);
        } else if (results.base) {
          console.log(chalk.cyan('\n进制转换结果:'));
          console.log(chalk.white('  原始:   '), results.base.original);
          console.log(chalk.white('  十进制: '), results.base.dec);
          console.log(chalk.white('  十六进制:'), results.base.hex);
          console.log(chalk.white('  八进制: '), results.base.oct);
          console.log(chalk.white('  二进制: '), results.base.bin);
        } else if (results.rem) {
          console.log(chalk.cyan('\n像素转换结果:'));
          console.log(chalk.white('  px: '), results.rem.px);
          console.log(chalk.white('  rem:'), results.rem.rem);
          console.log(chalk.white('  em: '), results.rem.em);
        }

        if (options.copy || program.opts().copy) {
          let text = '';
          if (results.timestamp) text = results.timestamp.s.toString();
          else if (results.hex) text = results.hex.hex;
          else if (results.base) text = results.base.hex;
          else if (results.rem) text = results.rem.rem;
          await copyToClipboard(text);
        }
      } catch (error) {
        spinner.fail(chalk.red('转换失败!'));
        console.error(chalk.red(error.message));
      }
    });

  // 快捷命令：timestamp
  convertCommand
    .command('timestamp')
    .description('时间戳转换')
    .argument('[value]', '时间戳(毫秒/秒)或日期字符串')
    .option('-n, --now', '获取当前时间戳')
    .option('-c, --copy', '复制结果到剪贴板')
    .action(async (value, options) => {
      const spinner = createSpinner('获取中...').start();

      try {
        let timestamp, date;

        if (options.now || !value) {
          // 获取当前时间
          timestamp = Date.now();
          date = new Date(timestamp);
        } else {
          timestamp = parseInt(value);
          if (isNaN(timestamp)) {
            // 尝试解析日期
            date = new Date(value);
            if (isNaN(date.getTime())) throw new Error('无效格式');
            timestamp = date.getTime();
          } else {
            if (timestamp < 1e12) timestamp *= 1000;
            date = new Date(timestamp);
          }
        }

        spinner.succeed(chalk.green('完成!'));
        
        console.log(chalk.cyan('\n时间戳:'));
        console.log(chalk.white('  毫秒:  '), timestamp);
        console.log(chalk.white('  秒:    '), Math.floor(timestamp / 1000));
        console.log(chalk.cyan('\n日期:'));
        console.log(chalk.white('  本地:  '), date.toLocaleString('zh-CN'));
        console.log(chalk.white('  ISO:   '), date.toISOString());
        console.log(chalk.white('  UTC:   '), date.toUTCString());

        if (options.copy) {
          await copyToClipboard(Math.floor(timestamp / 1000).toString());
        }
      } catch (error) {
        spinner.fail(chalk.red(error.message));
      }
    });

  // 快捷命令：base 进制转换
  convertCommand
    .command('base')
    .description('进制转换')
    .argument('<value>', '数字:源进制 (例如: ff:16)')
    .option('-c, --copy', '复制结果到剪贴板')
    .action(async (value, options) => {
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

        if (options.copy) {
          await copyToClipboard('0x' + numInt.toString(16).toUpperCase());
        }
      } catch (error) {
        spinner.fail(chalk.red(error.message));
      }
    });

  // 快捷命令：px rem 转换
  convertCommand
    .command('px')
    .description('px/rem/em 转换')
    .argument('<value>', '像素值 (例如: 16)')
    .option('-r, --root <size>', '根字体大小', '16', parseFloat)
    .option('-c, --copy', '复制结果到剪贴板')
    .action(async (value, options) => {
      const spinner = createSpinner('转换中...').start();

      try {
        const px = parseFloat(value);
        if (isNaN(px)) throw new Error('无效的像素值');
        
        const rem = px / options.root;

        spinner.succeed(chalk.green('完成!'));
        
        console.log(chalk.cyan(`\n${px}px 转换 (根字体 ${options.root}px):`));
        console.log(chalk.white('  px:  '), px + 'px');
        console.log(chalk.white('  rem: '), rem.toFixed(4) + 'rem');
        console.log(chalk.white('  em:  '), rem.toFixed(4) + 'em');

        if (options.copy) {
          await copyToClipboard(rem.toFixed(4) + 'rem');
        }
      } catch (error) {
        spinner.fail(chalk.red(error.message));
      }
    });

  // 交互式
  convertCommand
    .command('interactive')
    .description('交互式数字转换')
    .action(async () => {
      const { type } = await inquirer.prompt([
        {
          type: 'list',
          name: 'type',
          message: '选择转换类型:',
          choices: [
            { name: '时间戳转换', value: 'timestamp' },
            { name: '进制转换', value: 'base' },
            { name: 'px ↔ rem 转换', value: 'px' }
          ]
        }
      ]);

      if (type === 'timestamp') {
        const { value } = await inquirer.prompt([
          { type: 'input', name: 'value', message: '输入时间戳(毫秒/秒)或日期:', default: '' }
        ]);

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

        console.log(chalk.cyan('\n结果:'));
        console.log(chalk.white('  毫秒: '), timestamp);
        console.log(chalk.white('  秒:   '), Math.floor(timestamp / 1000));
        console.log(chalk.white('  日期: '), date.toLocaleString('zh-CN'));
      } 
      else if (type === 'base') {
        const { value } = await inquirer.prompt([
          { type: 'input', name: 'value', message: '输入数字:源进制 (如 ff:16):' }
        ]);

        const [num, fromBase] = value.includes(':') ? value.split(':') : [value, '10'];
        const base = parseInt(fromBase) || 10;
        const numInt = parseInt(num, base);

        console.log(chalk.cyan('\n结果:'));
        console.log(chalk.white('  十进制: '), numInt);
        console.log(chalk.white('  十六进制:'), '0x' + numInt.toString(16).toUpperCase());
        console.log(chalk.white('  二进制: '), '0b' + numInt.toString(2));
      }
      else if (type === 'px') {
        const { value } = await inquirer.prompt([
          { type: 'input', name: 'value', message: '输入像素值:', default: '16' }
        ]);

        const px = parseFloat(value);
        const rem = px / 16;

        console.log(chalk.cyan('\n结果:'));
        console.log(chalk.white('  px:  '), px + 'px');
        console.log(chalk.white('  rem: '), rem.toFixed(4) + 'rem');
      }
    });

  program.addCommand(convertCommand);
  convertCommand.alias('conv');
  return convertCommand;
}
