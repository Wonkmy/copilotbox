/**
 * 编解码命令
 */

import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import clipboard from 'clipboardy';
import { createSpinner, copyToClipboard } from '../utils.js';

export function register(program) {
  // 主命令：encode
  const encodeCommand = new Command('encode')
    .description('🔐 编解码工具')
    .argument('<text>', '要处理的文本')
    .option('-e, --encode', '编码（默认）')
    .option('-d, --decode', '解码')
    .option('-b, --base64', 'Base64 编解码')
    .option('-u, --url', 'URL 编解码')
    .option('-n, --unicode', 'Unicode 编解码')
    .option('-c, --copy', '复制结果到剪贴板')
    .action(async (text, options) => {
      const spinner = createSpinner('处理中...').start();

      try {
        let result;
        
        if (options.base64) {
          if (options.decode) {
            // Base64 解码
            const buffer = Buffer.from(text, 'base64');
            result = buffer.toString('utf-8');
          } else {
            // Base64 编码
            result = Buffer.from(text, 'utf-8').toString('base64');
          }
        } else if (options.url) {
          if (options.decode) {
            result = decodeURIComponent(text);
          } else {
            result = encodeURIComponent(text);
          }
        } else if (options.unicode) {
          if (options.decode) {
            // Unicode 解码 \u4e2d\u6587 -> 中文
            result = text.replace(/\\u([0-9a-fA-F]{4})/g, (_, code) => 
              String.fromCharCode(parseInt(code, 16))
            );
          } else {
            // Unicode 编码 中文 -> \u4e2d\u6587
            result = text.split('').map(char => 
              '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0')
            ).join('');
          }
        } else {
          spinner.fail(chalk.red('请指定编码类型: --base64, --url, 或 --unicode'));
          return;
        }

        spinner.succeed(chalk.green('处理完成!'));
        console.log(chalk.cyan('\n原始:'), text);
        console.log(chalk.cyan('结果:'), result);

        if (options.copy || program.opts().copy) {
          await copyToClipboard(result);
        }
      } catch (error) {
        spinner.fail(chalk.red('处理失败!'));
        console.error(chalk.red(error.message));
      }
    });

  // 快捷命令
  encodeCommand
    .command('base64')
    .description('Base64 编解码')
    .argument('<text>', '要处理的文本')
    .option('-d, --decode', '解码')
    .option('-c, --copy', '复制结果到剪贴板')
    .action(async (text, options) => {
      const spinner = createSpinner('处理中...').start();
      try {
        let result;
        if (options.decode) {
          result = Buffer.from(text, 'base64').toString('utf-8');
        } else {
          result = Buffer.from(text, 'utf-8').toString('base64');
        }
        spinner.succeed(chalk.green('完成!'));
        console.log(chalk.cyan(result));
        if (options.copy) await copyToClipboard(result);
      } catch (error) {
        spinner.fail(chalk.red(error.message));
      }
    });

  encodeCommand
    .command('url')
    .description('URL 编解码')
    .argument('<text>', '要处理的文本')
    .option('-d, --decode', '解码')
    .option('-c, --copy', '复制结果到剪贴板')
    .action(async (text, options) => {
      const spinner = createSpinner('处理中...').start();
      try {
        let result = options.decode ? decodeURIComponent(text) : encodeURIComponent(text);
        spinner.succeed(chalk.green('完成!'));
        console.log(chalk.cyan(result));
        if (options.copy) await copyToClipboard(result);
      } catch (error) {
        spinner.fail(chalk.red(error.message));
      }
    });

  encodeCommand
    .command('unicode')
    .description('Unicode 编解码')
    .argument('<text>', '要处理的文本')
    .option('-d, --decode', '解码')
    .option('-c, --copy', '复制结果到剪贴板')
    .action(async (text, options) => {
      const spinner = createSpinner('处理中...').start();
      try {
        let result;
        if (options.decode) {
          result = text.replace(/\\u([0-9a-fA-F]{4})/g, (_, code) => 
            String.fromCharCode(parseInt(code, 16))
          );
        } else {
          result = text.split('').map(char => 
            '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0')
          ).join('');
        }
        spinner.succeed(chalk.green('完成!'));
        console.log(chalk.cyan(result));
        if (options.copy) await copyToClipboard(result);
      } catch (error) {
        spinner.fail(chalk.red(error.message));
      }
    });

  // 交互式编解码
  encodeCommand
    .command('interactive')
    .description('交互式编解码')
    .action(async () => {
      const { text } = await inquirer.prompt([
        {
          type: 'input',
          name: 'text',
          message: '请输入要处理的文本:'
        }
      ]);

      const { encodeType } = await inquirer.prompt([
        {
          type: 'list',
          name: 'encodeType',
          message: '选择类型:',
          choices: ['Base64', 'URL', 'Unicode']
        }
      ]);

      const { action } = await inquirer.prompt([
        {
          type: 'list',
          name: 'action',
          message: '选择操作:',
          choices: ['编码', '解码']
        }
      ]);

      let result;
      try {
        if (encodeType === 'Base64') {
          result = action === '编码' 
            ? Buffer.from(text, 'utf-8').toString('base64')
            : Buffer.from(text, 'base64').toString('utf-8');
        } else if (encodeType === 'URL') {
          result = action === '编码' ? encodeURIComponent(text) : decodeURIComponent(text);
        } else {
          result = action === '编码'
            ? text.split('').map(char => '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0')).join('')
            : text.replace(/\\u([0-9a-fA-F]{4})/g, (_, code) => String.fromCharCode(parseInt(code, 16)));
        }

        console.log(chalk.green('\n✅ 结果:'));
        console.log(chalk.cyan(result));

        const { shouldCopy } = await inquirer.prompt([
          { type: 'confirm', name: 'shouldCopy', message: '是否复制?', default: true }
        ]);
        
        if (shouldCopy) await copyToClipboard(result);
      } catch (error) {
        console.log(chalk.red('❌ 处理失败: ' + error.message));
      }
    });

  program.addCommand(encodeCommand);
  encodeCommand.alias('e');
  return encodeCommand;
}
