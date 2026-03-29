/**
 * 颜色转换命令
 */

import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import clipboard from 'clipboardy';
import { createSpinner, copyToClipboard } from '../utils.js';

// 颜色转换函数
const colorUtils = {
  // HEX to RGB
  hexToRgb(hex) {
    hex = hex.replace('#', '');
    if (hex.length === 3) {
      hex = hex[0]+hex[0] + hex[1]+hex[1] + hex[2]+hex[2];
    }
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return { r, g, b };
  },

  // RGB to HEX
  rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(x => {
      const hex = Math.max(0, Math.min(255, Math.round(x))).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    }).join('');
  },

  // RGB to HSL
  rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
      }
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
  },

  // HSL to RGB
  hslToRgb(h, s, l) {
    h /= 360; s /= 100; l /= 100;
    let r, g, b;

    if (s === 0) {
      r = g = b = l;
    } else {
      const hue2rgb = (p, q, t) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1/6) return p + (q - p) * 6 * t;
        if (t < 1/2) return q;
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
        return p;
      };
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1/3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1/3);
    }
    return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
  },

  // HEX to HSL
  hexToHsl(hex) {
    const { r, g, b } = this.hexToRgb(hex);
    return this.rgbToHsl(r, g, b);
  },

  // HSL to HEX
  hslToHex(h, s, l) {
    const { r, g, b } = this.hslToRgb(h, s, l);
    return this.rgbToHex(r, g, b);
  },

  // RGBA 透明度调整
  adjustAlpha(hex, alpha) {
    const { r, g, b } = this.hexToRgb(hex);
    return { r, g, b, a: Math.max(0, Math.min(1, alpha)) };
  }
};

// 输出颜色色块
function printColorBlock(hex, label = '') {
  // 使用 chalk 的 hex 支持来打印颜色
  const colorName = label || '色块';
  console.log(chalk.bgHex(hex)(` ${colorName} `) + ' ' + hex);
}

export function register(program) {
  // 主命令：color
  const colorCommand = new Command('color')
    .description('🎨 颜色转换工具')
    .argument('[color]', '颜色值 (HEX/RGB/HSL)')
    .option('-t, --type <type>', '输入类型 (hex/rgb/hsl)', 'auto')
    .option('-c, --copy', '复制结果到剪贴板')
    .action(async (color, options) => {
      if (!color) {
        console.log(chalk.yellow('请输入颜色值，例如: #ff0000 或 rgb(255,0,0) 或 hsl(0,100%,50%)'));
        return;
      }

      const spinner = createSpinner('转换中...').start();

      try {
        let result = {};

        // 解析输入颜色
        if (color.startsWith('#')) {
          // HEX
          result.hex = color;
          const rgb = colorUtils.hexToRgb(color);
          result.rgb = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
          result.rgba = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 1)`;
          const hsl = colorUtils.rgbToHsl(rgb.r, rgb.g, rgb.b);
          result.hsl = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
        } else if (color.startsWith('rgb')) {
          // RGB/RGBA
          const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
          if (!match) throw new Error('无效的 RGB 格式');
          const r = parseInt(match[1]), g = parseInt(match[2]), b = parseInt(match[3]);
          result.hex = colorUtils.rgbToHex(r, g, b);
          result.rgb = `rgb(${r}, ${g}, ${b})`;
          result.rgba = match[4] ? `rgba(${r}, ${g}, ${b}, ${match[4]})` : `rgba(${r}, ${g}, ${b}, 1)`;
          const hsl = colorUtils.rgbToHsl(r, g, b);
          result.hsl = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
        } else if (color.startsWith('hsl')) {
          // HSL
          const match = color.match(/hsl\((\d+),\s*(\d+)%?,\s*(\d+)%?\)/);
          if (!match) throw new Error('无效的 HSL 格式');
          const h = parseInt(match[1]), s = parseInt(match[2]), l = parseInt(match[3]);
          const rgb = colorUtils.hslToRgb(h, s, l);
          result.hex = colorUtils.rgbToHex(rgb.r, rgb.g, rgb.b);
          result.rgb = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
          result.rgba = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 1)`;
          result.hsl = `hsl(${h}, ${s}%, ${l}%)`;
        } else {
          // 尝试作为 HEX 处理
          const hex = color.startsWith('#') ? color : '#' + color;
          const rgb = colorUtils.hexToRgb(hex);
          result.hex = hex;
          result.rgb = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
          result.rgba = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 1)`;
          const hsl = colorUtils.rgbToHsl(rgb.r, rgb.g, rgb.b);
          result.hsl = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
        }

        spinner.succeed(chalk.green('转换完成!'));
        
        // 打印颜色预览
        console.log(chalk.cyan('\n颜色预览:'));
        printColorBlock(result.hex, '  ');
        
        console.log(chalk.cyan('\n转换结果:'));
        console.log(chalk.white('  HEX:  '), result.hex);
        console.log(chalk.white('  RGB:  '), result.rgb);
        console.log(chalk.white('  RGBA: '), result.rgba);
        console.log(chalk.white('  HSL:  '), result.hsl);

        if (options.copy || program.opts().copy) {
          await copyToClipboard(result.hex);
        }
      } catch (error) {
        spinner.fail(chalk.red('转换失败!'));
        console.error(chalk.red(error.message));
      }
    });

  // 子命令：color:alpha 调整透明度
  colorCommand
    .command('alpha')
    .description('调整颜色透明度')
    .argument('<color>', '颜色值 (HEX)')
    .argument('<alpha>', '透明度 (0-1)', (val) => parseFloat(val))
    .option('-c, --copy', '复制结果到剪贴板')
    .action(async (color, alpha, options) => {
      const spinner = createSpinner('调整中...').start();

      try {
        let hex = color.startsWith('#') ? color : '#' + color;
        const rgb = colorUtils.hexToRgb(hex);
        const result = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;

        spinner.succeed(chalk.green('完成!'));
        
        console.log(chalk.cyan('\n结果:'));
        printColorBlock(hex);
        console.log(chalk.white('  RGBA: '), result);

        if (options.copy) {
          await copyToClipboard(result);
        }
      } catch (error) {
        spinner.fail(chalk.red(error.message));
      }
    });

  // 子命令：color:mix 混合颜色
  colorCommand
    .command('mix')
    .description('混合两个颜色')
    .argument('<color1>', '颜色1 (HEX)')
    .argument('<color2>', '颜色2 (HEX)')
    .option('-w, --weight <weight>', '混合权重 (0-1)', '0.5', parseFloat)
    .option('-c, --copy', '复制结果到剪贴板')
    .action(async (color1, color2, options) => {
      const spinner = createSpinner('混合中...').start();

      try {
        const rgb1 = colorUtils.hexToRgb(color1);
        const rgb2 = colorUtils.hexToRgb(color2);
        const w = options.weight;
        
        const r = Math.round(rgb1.r * (1-w) + rgb2.r * w);
        const g = Math.round(rgb1.g * (1-w) + rgb2.g * w);
        const b = Math.round(rgb1.b * (1-w) + rgb2.b * w);
        
        const hex = colorUtils.rgbToHex(r, g, b);
        const rgba = `rgba(${r}, ${g}, ${b}, 1)`;

        spinner.succeed(chalk.green('完成!'));
        
        console.log(chalk.cyan('\n混合结果:'));
        printColorBlock(color1, '色1');
        printColorBlock(color2, '色2');
        console.log(chalk.cyan('↓'));
        printColorBlock(hex, '混合');
        console.log(chalk.white('\nHEX: '), hex);
        console.log(chalk.white('RGB: '), `rgb(${r}, ${g}, ${b})`);

        if (options.copy) {
          await copyToClipboard(hex);
        }
      } catch (error) {
        spinner.fail(chalk.red(error.message));
      }
    });

  // 交互式
  colorCommand
    .command('interactive')
    .description('交互式颜色转换')
    .action(async () => {
      const { color } = await inquirer.prompt([
        { type: 'input', name: 'color', message: '请输入颜色值 (HEX/RGB/HSL):' }
      ]);

      // 复用主命令逻辑
      const spinner = createSpinner('转换中...').start();
      
      try {
        let result = {};
        
        if (color.startsWith('#')) {
          const rgb = colorUtils.hexToRgb(color);
          result.hex = color;
          result.rgb = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
          const hsl = colorUtils.rgbToHsl(rgb.r, rgb.g, rgb.b);
          result.hsl = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
        } else if (color.startsWith('rgb')) {
          const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
          const r = parseInt(match[1]), g = parseInt(match[2]), b = parseInt(match[3]);
          result.hex = colorUtils.rgbToHex(r, g, b);
          result.rgb = `rgb(${r}, ${g}, ${b})`;
          const hsl = colorUtils.rgbToHsl(r, g, b);
          result.hsl = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
        } else if (color.startsWith('hsl')) {
          const match = color.match(/hsl\((\d+),\s*(\d+)%?,\s*(\d+)%?\)/);
          const h = parseInt(match[1]), s = parseInt(match[2]), l = parseInt(match[3]);
          const rgb = colorUtils.hslToRgb(h, s, l);
          result.hex = colorUtils.rgbToHex(rgb.r, rgb.g, rgb.b);
          result.rgb = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
          result.hsl = `hsl(${h}, ${s}%, ${l}%)`;
        }

        spinner.succeed(chalk.green('转换完成!'));
        
        console.log(chalk.cyan('\n颜色预览:'));
        printColorBlock(result.hex);
        console.log(chalk.white('\nHEX: '), result.hex);
        console.log(chalk.white('RGB: '), result.rgb);
        console.log(chalk.white('HSL: '), result.hsl);
      } catch (error) {
        spinner.fail(chalk.red(error.message));
      }
    });

  program.addCommand(colorCommand);
  colorCommand.alias('col');
  return colorCommand;
}
