<script>
	import db from './utils/db.js'
	
export default {
	onLaunch: async function() {
		// 初始化数据库
		try {
			await db.createDatabase();
			console.log('数据库初始化成功');
			
			// 初始化配置表
			await this.ts('current_num','1');
			await this.ts('ciku_num','1');
			await this.ts('review_num','1');
			await this.ts('dark','0'); // 默认关闭夜间模式
			await this.ts('review_switch','1'); // 复习显示隐藏按钮
			console.log('配置表初始化成功');
		} catch (error) {
			console.error('初始化失败:', error);
		}
	},
	methods: {
		async ts(s,t) {
			try {
				let sql=`select * from canshu where name='${s}';`
				let reslut = await db.selectSql(sql);
				if(reslut.length == 0){
					sql = `insert into canshu (name,value) values ('${s}','${t}')`;
					await db.executeSql(sql);
					return 0;
				}
			} catch (error) {
				console.error('配置操作失败:', error);
			}
		}
	}
}
</script>
<style>
	/* 导入自定义图标 */
	@import '@/static/customicons.css';
	
	uni-checkbox .uni-checkbox-input {
				border-radius: 3upx !important;
				color: #ffffff !important;
			}
			
			uni-checkbox .uni-checkbox-input.uni-checkbox-input-checked {
				color: #fff;
				border-color: rgb(0, 122, 255);
				background: rgb(0, 122, 255);
			}
			uni-checkbox .uni-checkbox-input.uni-checkbox-input-checked:after {
				font-size: 18px;
			}

	
	/* 全局变量定义 */
	:root {
		/* 主色调 */
		--primary-color: #667eea;
		--primary-dark: #5a67d8;
		--primary-light: #7f9cf5;
		
		/* 辅助色 */
		--success-color: #48bb78;
		--warning-color: #ed8936;
		--danger-color: #f56565;
		--info-color: #4299e1;
		
		/* 中性色 */
		--text-primary: #1a202c;
		--text-secondary: #4a5568;
		--text-tertiary: #718096;
		--text-light: #a0aec0;
		
		/* 背景色 */
		--bg-primary: #ffffff;
		--bg-secondary: #f7fafc;
		--bg-tertiary: #edf2f7;
		--bg-accent: #e2e8f0;
		
		/* 边框色 */
		--border-light: #e2e8f0;
		--border-medium: #cbd5e0;
		--border-dark: #a0aec0;
		
		/* 阴影 */
		--shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.1);
		--shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
		--shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);
		--shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.15);
		
		/* 圆角 */
		--radius-sm: 8rpx;
		--radius-md: 16rpx;
		--radius-lg: 24rpx;
		--radius-xl: 32rpx;
		--radius-full: 9999rpx;
		
		/* 过渡 */
		--transition-fast: 0.2s ease;
		--transition-normal: 0.3s ease;
		--transition-slow: 0.5s ease;
		
		/* 间距 */
		--spacing-xs: 8rpx;
		--spacing-sm: 16rpx;
		--spacing-md: 24rpx;
		--spacing-lg: 32rpx;
		--spacing-xl: 40rpx;
	}
	
	/* 夜间模式变量 */
	.content.dark-mode {
		/* 主色调 */
		--primary-color: #818cf8;
		--primary-dark: #6366f1;
		--primary-light: #a5b4fc;
		
		/* 辅助色 */
		--success-color: #4ade80;
		--warning-color: #fbbf24;
		--danger-color: #f87171;
		--info-color: #60a5fa;
		
		/* 中性色 */
		--text-primary: #fafafa;
		--text-secondary: #e5e7eb;
		--text-tertiary: #9ca3af;
		--text-light: #6b7280;
		
		/* 背景色 */
		--bg-primary: #0f172a;
		--bg-secondary: #1e293b;
		--bg-tertiary: #334155;
		--bg-accent: #475569;
		
		/* 边框色 */
		--border-light: #475569;
		--border-medium: #334155;
		--border-dark: #1e293b;
		
		/* 阴影 - 夜间模式阴影更柔和 */
		--shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.3);
		--shadow-md: 0 4px 6px rgba(0, 0, 0, 0.3);
		--shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.4);
		--shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.5);
	}
	
	/* 全局样式重置 */
	* {
		margin: 0;
		padding: 0;
		box-sizing: border-box;
	}
	
	/* 页面基础样式 */
	page {
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
		font-size: 32rpx;
		color: var(--text-primary);
		background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%);
		min-height: 100vh;
		-webkit-font-smoothing: antialiased;
		-moz-osx-font-smoothing: grayscale;
	}
	
	/* 通用容器样式 */
	.container {
		width: 100%;
		max-width: 750rpx;
		margin: 0 auto;
		padding: var(--spacing-lg);
	}
	
	/* 卡片基础样式 */
	.card {
		background: var(--bg-primary);
		border-radius: var(--radius-lg);
		padding: var(--spacing-lg);
		box-shadow: var(--shadow-lg);
		transition: all var(--transition-normal);
	}
	
	.card:hover {
		transform: translateY(-4rpx);
		box-shadow: var(--shadow-xl);
	}
	
	/* 按钮基础样式 */
	button {
		border: none;
		border-radius: var(--radius-md);
		font-size: 36rpx;
		font-weight: 500;
		transition: all var(--transition-normal);
		cursor: pointer;
	}
	
	/* 输入框基础样式 */
	input, textarea {
		border: 2rpx solid var(--border-medium);
		border-radius: var(--radius-md);
		padding: var(--spacing-md);
		font-size: 32rpx;
		transition: all var(--transition-normal);
		background: var(--bg-primary);
		color: var(--text-primary);
	}
	
	input:focus, textarea:focus {
		outline: none;
		border-color: var(--primary-color);
		box-shadow: 0 0 0 4rpx rgba(102, 126, 234, 0.2);
	}
	
	/* 文本基础样式 */
	.text-h1 {
		font-size: 64rpx;
		font-weight: 700;
		margin-bottom: var(--spacing-md);
	}
	
	.text-h2 {
		font-size: 56rpx;
		font-weight: 700;
		margin-bottom: var(--spacing-md);
	}
	
	.text-h3 {
		font-size: 48rpx;
		font-weight: 600;
		margin-bottom: var(--spacing-sm);
	}
	
	.text-h4 {
		font-size: 40rpx;
		font-weight: 600;
		margin-bottom: var(--spacing-sm);
	}
	
	.text-body {
		font-size: 32rpx;
		line-height: 1.6;
		margin-bottom: var(--spacing-sm);
	}
	
	.text-sm {
		font-size: 28rpx;
		color: var(--text-tertiary);
		line-height: 1.5;
	}
	
	/* 动画效果 */
	@keyframes fadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	
	@keyframes fadeInUp {
		from {
			opacity: 0;
			transform: translateY(30rpx);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	
	@keyframes fadeInDown {
		from {
			opacity: 0;
			transform: translateY(-30rpx);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	
	@keyframes slideInLeft {
		from {
			opacity: 0;
			transform: translateX(-50rpx);
		}
		to {
			opacity: 1;
			transform: translateX(0);
		}
	}
	
	@keyframes slideInRight {
		from {
			opacity: 0;
			transform: translateX(50rpx);
		}
		to {
			opacity: 1;
			transform: translateX(0);
		}
	}
	
	@keyframes pulse {
		0%, 100% {
			opacity: 1;
		}
		50% {
			opacity: 0.5;
		}
	}
</style>
