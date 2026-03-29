/**
 * My NPM Package
 * 一个用于开发 npm 软件包的 JavaScript 库
 */

/**
 * 示例函数：问候
 * @param {string} name - 名称
 * @returns {string} 问候语
 */
export function greet(name) {
  return `Hello, ${name}!`;
}

/**
 * 示例函数：加法
 * @param {number} a - 第一个数
 * @param {number} b - 第二个数
 * @returns {number} 两数之和
 */
export function add(a, b) {
  return a + b;
}

// 导出默认对象
export default {
  greet,
  add
};
