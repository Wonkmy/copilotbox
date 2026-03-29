/**
 * 命名转换命令
 */

import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import clipboard from 'clipboardy';
import { createSpinner, copyToClipboard } from '../utils.js';

// 命名转换函数
const caseFunctions = {
  camel: (str) => str.replace(/[-_\s]+(.)?/g, (_, c) => c ? c.toUpperCase() : ''),
  kebab: (str) => str.replace(/([a-z])([A-Z])/g, '$1-$2').replace(/[\s_]+/g, '-').toLowerCase(),
  snake: (str) => str.replace(/([a-z])([A-Z])/g, '$1_$2').replace(/[\s-]+/g, '_').toLowerCase(),
  pascal: (str) => str.replace(/[-_\s]+(.)?/g, (_, c) => c ? c.toUpperCase : '').replace(/^./, s => s.toUpperCase()),
  constant: (str) => str.replace(/([a-z])([A-Z])/g, '$1_$2').replace(/[\s-]+/g, '_').toUpperCase(),
  lower: (str) => str.toLowerCase(),
  upper: (str) => str.toUpperCase(),
  title: (str) => str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase())
};

// CSS 类名转换
function toCssClasses(str) {
  return str.split(/[\s,]+/).map(s => s.trim()).filter(s => s).map(s => {
    // 转换为 kebab-case 并添加点号
    const kebab = s.replace(/([a-z])([A-Z])/g, '$1-$2').replace(/[\s_]+/g, '-').toLowerCase();
    return '.' + kebab;
  }).join('\n');
}

function fromCssClasses(str) {
  // 从 .class-name 转换为其他格式
  return str.replace(/^\./, '').replace(/-/g, ' ');
}

export function register(program) {
  // 主命令：case
  const caseCommand = new Command('case')
    .description('🏷️ 命名转换工具')
    .argument('<text>', '要转换的文本')
    .option('-t, --type <type>', '转换类型 (camel/kebab/snake/pascal/constant/lower/upper/title)', 'camel')
    .option('-r, --reverse', '反向转换')
    .option('-c, --copy', '复制结果到剪贴板')
    .action(async (text, options) => {
      const { type } = options;
      const spinner = createSpinner('转换中...').start();

      try {
        let result;
        
        if (options.reverse) {
          // 反向：从目标格式转回普通文本
          result = fromCssClasses(text);
        } else if (type === 'css') {
          result = toCssClasses(text);
        } else {
          const fn = caseFunctions[type];
          if (!fn) {
            spinner.fail(chalk.red('不支持的转换类型!'));
            console.log(chalk.yellow('支持的类型: camel, kebab, snake, pascal, constant, lower, upper, title'));
            return;
          }
          result = fn(text);
        }

        spinner.succeed(chalk.green('转换完成!'));
        console.log(chalk.cyan('\n原始文本:'), text);
        console.log(chalk.cyan('转换结果:'), result);

        if (options.copy || program.opts().copy) {
          await copyToClipboard(result, '结果已复制到剪贴板!');
        }
      } catch (error) {
        spinner.fail(chalk.red('转换失败!'));
        console.error(chalk.red(error.message));
      }
    });

  // 子命令：case:batch 批量转换
  caseCommand
    .command('batch')
    .description('批量转换多行文本')
    .argument('<text>', '要转换的文本（多行）')
    .option('-t, --type <type>', '转换类型', 'kebab')
    .option('-c, --copy', '复制结果到剪贴板')
    .action(async (text, options) => {
      const spinner = createSpinner('批量转换中...').start();
      
      try {
        const lines = text.split('\n').filter(line => line.trim());
        const fn = caseFunctions[options.type] || caseFunctions.kebab;
        
        const results = lines.map(line => fn(line.trim())).join('\n');
        
        spinner.succeed(chalk.green('批量转换完成!'));
        console.log(chalk.cyan('\n转换结果:'));
        console.log(results);

        if (options.copy) {
          await copyToClipboard(results);
        }
      } catch (error) {
        spinner.fail(chalk.red('转换失败!'));
        console.error(chalk.red(error.message));
      }
    });

  // 子命令：case:interactive 交互式
  caseCommand
    .command('interactive')
    .description('交互式命名转换')
    .action(async () => {
      const { text } = await inquirer.prompt([
        {
          type: 'input',
          name: 'text',
          message: '请输入要转换的文本:',
          validate: (input) => input.trim().length > 0 || '请输入有效文本'
        }
      ]);

      const { targetType } = await inquirer.prompt([
        {
          type: 'list',
          name: 'targetType',
          message: '选择目标格式:',
          choices: [
            { name: 'camelCase', value: 'camel' },
            { name: 'kebab-case', value: 'kebab' },
            { name: 'snake_case', value: 'snake' },
            { name: 'PascalCase', value: 'pascal' },
            { name: 'CONSTANT_CASE', value: 'constant' },
            { name: 'lowercase', value: 'lower' },
            { name: 'UPPERCASE', value: 'upper' },
            { name: 'Title Case', value: 'title' },
            { name: '.css-class', value: 'css' }
          ]
        }
      ]);

      const fn = targetType === 'css' ? toCssClasses : caseFunctions[targetType];
      const result = fn(text);

      console.log(chalk.green('\n✅ 转换结果:'));
      console.log(chalk.cyan(result));
      
      const { shouldCopy } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'shouldCopy',
          message: '是否复制到剪贴板?',
          default: true
        }
      ]);

      if (shouldCopy) {
        await copyToClipboard(result);
      }
    });

  program.addCommand(caseCommand);
  
  // 添加别名
  caseCommand.alias('c');
  
  return caseCommand;
}
