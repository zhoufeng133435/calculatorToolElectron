#!/usr/bin/env node

const { execSync } = require('child_process');

// 生成时间戳 YYYYMMDDHHMM
const now = new Date();
const year = now.getFullYear();
const month = String(now.getMonth() + 1).padStart(2, '0');
const day = String(now.getDate()).padStart(2, '0');
const hour = String(now.getHours()).padStart(2, '0');
const minute = String(now.getMinutes()).padStart(2, '0');
const buildTime = `${year}${month}${day}${hour}${minute}`;

// 设置环境变量
process.env.BUILD_TIME = buildTime;

// 配置国内镜像加速
process.env.ELECTRON_MIRROR = 'https://npmmirror.com/mirrors/electron/';
process.env.ELECTRON_BUILDER_BINARIES_MIRROR = 'https://npmmirror.com/mirrors/electron-builder-binaries/';
process.env.ELECTRON_CUSTOM_DIR = '{{ version }}';
process.env.npm_config_electron_mirror = 'https://npmmirror.com/mirrors/electron/';
process.env.npm_config_electron_builder_binaries_mirror = 'https://npmmirror.com/mirrors/electron-builder-binaries/';

// 获取命令行参数（平台）
const platform = process.argv[2] || '';

// 优化打包：使用 maximum 压缩减小体积
const buildCmd = platform
	? `electron-builder --${platform}`
	: `electron-builder`;

try {
	// 先构建前端
	console.log('📦 Building frontend with Vite...\n');
	execSync('vite build --logLevel info', {
		stdio: 'inherit',
		env: { ...process.env }
	});

	// 再打包 Electron
	console.log('\n📦 Building Electron app...\n');
	execSync(buildCmd, {
		stdio: 'inherit',
		env: { ...process.env, BUILD_TIME: buildTime }
	});

	console.log('\n✅ Build completed successfully!\n');
} catch (error) {
	console.error('\n❌ Build failed:', error.message);
	process.exit(1);
}
