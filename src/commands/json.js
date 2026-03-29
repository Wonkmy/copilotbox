/**
 * JSON 处理命令
 */

import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import clipboard from 'clipboardy';
import { createSpinner, copyToClipboard } from '../utils.js';

export function register(program) {
  // 主命令：json
  const jsonCommand = new Command('json')
    .description('📦 JSON 处理工具')
    .argument('[text]', 'JSON 文本或文件路径')
    .option('-f, --format', '格式化 JSON')
    .option('-m, --minify', '压缩 JSON')
    .option('-c, --copy', '复制结果到剪贴板')
    .action(async (text, options) => {
      if (!text) {
        // 交互式输入
        const { inputText } = await inquirer.prompt([
          {
            type: 'editor',
            name: 'inputText',
            message: '请输入 JSON 文本:',
            default: '{}'
          }
        ]);
        text = inputText;
      }

      const spinner = createSpinner('处理中...').start();

      try {
        // 尝试从文件读取
        if (!text.trim().startsWith('{') && !text.trim().startsWith('[')) {
          const fs = await import('fs');
          if (fs.existsSync(text)) {
            text = fs.readFileSync(text, 'utf-8');
          }
        }

        let result;
        let json = JSON.parse(text);

        if (options.format) {
          result = JSON.stringify(json, null, 2);
        } else if (options.minify) {
          result = JSON.stringify(json);
        } else {
          // 默认格式化
          result = JSON.stringify(json, null, 2);
        }

        spinner.succeed(chalk.green('处理完成!'));
        console.log(chalk.cyan('\n结果:'));
        console.log(result);

        if (options.copy || program.opts().copy) {
          await copyToClipboard(result);
        }
      } catch (error) {
        spinner.fail(chalk.red('JSON 解析失败!'));
        console.error(chalk.red(error.message));
      }
    });

  // 子命令：json:to-js 将 JSON 转为 JavaScript 对象
  jsonCommand
    .command('to-js')
    .description('将 JSON 转换为 JavaScript 对象声明')
    .argument('<text>', 'JSON 文本或文件路径')
    .option('-v, --var <name>', '变量名', 'data')
    .option('-c, --copy', '复制结果到剪贴板')
    .action(async (text, options) => {
      const spinner = createSpinner('转换中...').start();

      try {
        const fs = await import('fs');
        if (!text.trim().startsWith('{') && !text.trim().startsWith('[')) {
          if (fs.existsSync(text)) {
            text = fs.readFileSync(text, 'utf-8');
          }
        }

        const json = JSON.parse(text);
        const result = `const ${options.var} = ${JSON.stringify(json, null, 2)};`;

        spinner.succeed(chalk.green('转换完成!'));
        console.log(chalk.cyan('\n结果:'));
        console.log(result);

        if (options.copy) {
          await copyToClipboard(result);
        }
      } catch (error) {
        spinner.fail(chalk.red('转换失败!'));
        console.error(chalk.red(error.message));
      }
    });

  // 子命令：json:to-json 将 JS 对象转为 JSON
  jsonCommand
    .command('to-json')
    .description('将 JavaScript 对象声明转换为 JSON')
    .argument('<text>', 'JavaScript 对象文本')
    .option('-f, --format', '格式化输出')
    .option('-c, --copy', '复制结果到剪贴板')
    .action(async (text, options) => {
      const spinner = createSpinner('转换中...').start();

      try {
        // 将 JavaScript 对象转换为 JSON
        // 注意：这是一个简单的实现
        let jsCode = text;
        
        // 移除变量声明 (const/let/var xxx =)
        jsCode = jsCode.replace(/^(const|let|var)\s+\w+\s*=\s*/, '');
        // 移除末尾分号
        jsCode = jsCode.replace(/;$/, '');
        
        // 评估为 JavaScript 对象
        const obj = eval(`(${jsCode})`);
        const result = options.format 
          ? JSON.stringify(obj, null, 2)
          : JSON.stringify(obj);

        spinner.succeed(chalk.green('转换完成!'));
        console.log(chalk.cyan('\n结果:'));
        console.log(result);

        if (options.copy) {
          await copyToClipboard(result);
        }
      } catch (error) {
        spinner.fail(chalk.red('转换失败!'));
        console.error(chalk.red('请确保输入有效的 JavaScript 对象'));
        console.error(chalk.red(error.message));
      }
    });

  // 子命令：json:diff 比对两个 JSON
  jsonCommand
    .command('diff')
    .description('比对两个 JSON 的差异')
    .action(async () => {
      const { json1 } = await inquirer.prompt([
        {
          type: 'editor',
          name: 'json1',
          message: '请输入第一个 JSON:',
          default: '{}'
        }
      ]);

      const { json2 } = await inquirer.prompt([
        {
          type: 'editor',
          name: 'json2',
          message: '请输入第二个 JSON:',
          default: '{}'
        }
      ]);

      const spinner = createSpinner('比对中...').start();

      try {
        const obj1 = JSON.parse(json1);
        const obj2 = JSON.parse(json2);

        const diff = findDiff(obj1, obj2);
        
        spinner.succeed(chalk.green('比对完成!'));
        
        if (diff.length === 0) {
          console.log(chalk.green('✅ 两个 JSON 完全相同!'));
        } else {
          console.log(chalk.yellow('\n差异如下:'));
          diff.forEach(d => {
            console.log(chalk.red(`  - ${d.path}: ${d.value1}`));
            console.log(chalk.green(`  + ${d.path}: ${d.value2}`));
          });
        }
      } catch (error) {
        spinner.fail(chalk.red('比对失败!'));
        console.error(chalk.red(error.message));
      }
    });

  program.addCommand(jsonCommand);
  jsonCommand.alias('j');
  return jsonCommand;
}

// 简单的差异比对函数
function findDiff(obj1, obj2, path = '') {
  const diff = [];
  
  const keys1 = Object.keys(obj1 || {});
  const keys2 = Object.keys(obj2 || {});
  const allKeys = new Set([...keys1, ...keys2]);

  for (const key of allKeys) {
    const currentPath = path ? `${path}.${key}` : key;
    
    if (!(key in obj1)) {
      diff.push({ path: currentPath, value1: '(不存在)', value2: JSON.stringify(obj2[key]) });
    } else if (!(key in obj2)) {
      diff.push({ path: currentPath, value1: JSON.stringify(obj1[key]), value2: '(不存在)' });
    } else if (typeof obj1[key] === 'object' && typeof obj2[key] === 'object') {
      diff.push(...findDiff(obj1[key], obj2[key], currentPath));
    } else if (obj1[key] !== obj2[key]) {
      diff.push({ path: currentPath, value1: JSON.stringify(obj1[key]), value2: JSON.stringify(obj2[key]) });
    }
  }

  return diff;
}
