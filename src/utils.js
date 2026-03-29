/**
 * 共享工具函数
 */

import chalk from 'chalk';
import ora from 'ora';
import clipboard from 'clipboardy';

export async function copyToClipboard(text, msg = '结果已复制到剪贴板!') {
  try {
    clipboard.writeSync(text);
    console.log(chalk.green(`✅ ${msg}`));
  } catch (e) {
    console.log(chalk.yellow('⚠️ 剪贴板复制失败'));
  }
}

export function createSpinner(text) {
  return ora(chalk.blue(text));
}
