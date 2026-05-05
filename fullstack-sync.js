// 文件名：fullstack-sync.js
// 作用：统一提取 frontend 和 server 目录下的核心业务代码到同一个 Markdown 文档中

const fs = require('fs');
const path = require('path');

/**
 * --- 配置区 ---
 * 我们将扫描 frontend/src (Vue项目核心) 和 server (Node后端核心)
 */
const CONFIG = {
    targetDirs: ['frontend/src', 'server'], // 需要扫描的文件夹路径
    outputFile: 'fullstack_code_bundle.md', // 最终生成的汇总文件名
    extensions: ['.vue', '.js', '.ts'],     // 只提取这些后缀的文件
    ignoreList: ['node_modules', 'dist', '.git', 'assets', 'uploads'] // 排除无关干扰
};

// 初始化汇总文件，写入大标题
fs.writeFileSync(CONFIG.outputFile, `# 校园预约管理系统 - 全栈代码汇总\n\n> 生成日期：${new Date().toLocaleString()}\n\n`);

/**
 * 核心递归函数：搜索并提取代码
 * @param {string} currentPath 当前遍历的绝对路径
 */
function extractAllCode(currentPath) {
    // 检查路径是否存在，防止配置错误
    if (!fs.existsSync(currentPath)) return;

    const items = fs.readdirSync(currentPath);

    items.forEach(item => {
        const fullPath = path.join(currentPath, item);
        const stats = fs.statSync(fullPath);

        // 1. 如果是文件夹
        if (stats.isDirectory()) {
            // 只要文件夹名字不在忽略名单里，就递归进入
            if (!CONFIG.ignoreList.includes(item)) {
                extractAllCode(fullPath);
            }
        } 
        // 2. 如果是文件
        else {
            const ext = path.extname(fullPath);
            // 只处理我们感兴趣的后缀
            if (CONFIG.extensions.includes(ext)) {
                console.log(`正在读取文件: ${item}`);
                
                const content = fs.readFileSync(fullPath, 'utf-8');
                // 计算相对路径，让文档看起来更清晰（例如：server/app.js）
                const relativePath = path.relative(__dirname, fullPath);

                // 拼接 Markdown 格式内容
                const markdownBlock = `\n## 📂 文件位置: ${relativePath}\n` +
                                     `\`\`\`${ext.slice(1)}\n` +
                                     `${content}\n` +
                                     `\`\`\`\n\n` +
                                     `--- \n`;

                fs.appendFileSync(CONFIG.outputFile, markdownBlock);
            }
        }
    });
}

// 开始执行任务
console.log('🚀 全栈导师启动：正在扫描前后端代码...');
CONFIG.targetDirs.forEach(dir => {
    const absoluteTarget = path.join(__dirname, dir);
    extractAllCode(absoluteTarget);
});
console.log(`\n✨ 任务完成！所有核心代码已存入: ${CONFIG.outputFile}`);