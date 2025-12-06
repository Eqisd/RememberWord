<template>
	<view class="content">
		<!-- 单词卡片 -->
		<view class="word-card">
			<!-- 单词编号 -->
			<view class="card-header">
				<text class="num-text">第 {{num}} 个</text>
			</view>
			
			<!-- 单词内容 -->
			<view class="card-content">
				<view class="word-section">
					<text class="word-text">{{word}}</text>
				</view>
				
				<view class="translation-section">
					<text class="translation-text">{{translation}}</text>
				</view>
				
				<view class="memory-section">					
					<text class="memory-text">{{memory || '暂无记忆方法'}}</text>
				</view>
			</view>
		</view>
		
		<!-- 定位控件 -->
		<view class="position-control">
			<view class="position-input-wrapper">
				<text class="position-label">跳转到:</text>
				<input 
					class="position-input" 
					v-model="positionNum" 
					type="number" 
					placeholder="输入序号"
					placeholder-class="position-placeholder"
				/>
				<button class="position-button" @click="goToPosition">
					<text class="position-button-text">定位</text>
				</button>
			</view>
		</view>
		
		<!-- 控制按钮组 -->
		<view class="control-buttons">
			<!-- 第一行：上一个 + 发音 -->
			<view class="buttons-row">
				<button v-if="!isKeyboardShow" class="nav-button prev-button" @click="prev">
					
					<text class="button-text">上一个</text>
				</button>
				
				<button v-if="!isKeyboardShow" class="nav-button pronunciation-button" @click="pronunciation">
					
					<text class="button-text">发音</text>
				</button>
			</view>
			
			<!-- 第二行：下一个 -->
			<view class="buttons-row">
				<button v-if="!isKeyboardShow" class="nav-button next-button" @click="next">
					<text class="button-text">下一个</text>
				</button>
			</view>
		</view>
	</view>
</template>

<script setup>
	import { ref, onMounted, onBeforeUnmount, onShow } from 'vue'
	import db from '../../utils/db'
import { onHide } from '@dcloudio/uni-app'
	
	// 响应式数据
	const num = ref(1)
	const word = ref('')
	const translation = ref('')
	const memory = ref('')
	const current_num = ref(0)
	const positionNum = ref('')
	const isKeyboardShow = ref(false)
	
	// 保存当前进度
	const save = async () => {
		try {
			let sql = `update canshu set value=${num.value} where name='current_num'`
			await db.executeSql(sql)
			console.log('---------------保存成功')
		} catch (error) {
			console.error('保存失败:', error)
		}
	}
	
	// 初始化数据
	const init = async () => {
		try {
			let sql = `select * from canshu where name='current_num'`
			let result = await db.selectSql(sql)
			current_num.value = result[0].value
			num.value = current_num.value
			
			// 加载单词数据
			await loadWordData(num.value)
		} catch (error) {
			console.error('初始化失败:', error)
		}
	}
	
	// 加载单词数据
	const loadWordData = async (id) => {
		try {
			let sql = 'select * from word where id=' + id
			let tss = await db.selectSql(sql)
			if (tss && tss.length > 0) {
				word.value = tss[0].word
				translation.value = tss[0].translation
				memory.value = tss[0].memory
			}
		} catch (error) {
			console.error('加载单词失败:', error)
		}
	}
	
	// 上一个单词
	const prev = async () => {
		let newNum = num.value - 1
		if (newNum < 1) {
			newNum = 1
			uni.showToast({
				title: '已经是第一个单词了',
				icon: 'none'
			})
		} else {
			num.value = newNum
			await loadWordData(newNum)
			await pronunciation()
		}
	}
	
	// 发音功能
	const pronunciation = async () => {
		if (!word.value) return
		
		try {
			let wordText = word.value
			// 可选：根据需求调整 type 参数，例如 0为英音，1为美音
			const audioUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(wordText)}&type=2`
			
			// 创建并播放音频
			const innerAudioContext = uni.createInnerAudioContext()
			innerAudioContext.src = audioUrl
			innerAudioContext.play()
			
			// 监听播放结束，销毁上下文以释放资源
			innerAudioContext.onEnded(() => {
				innerAudioContext.destroy()
			})
			
			// 错误处理
			innerAudioContext.onError((err) => {
				console.error('音频播放失败:', err)
				uni.showToast({
					title: '发音失败',
					icon: 'none'
				})
				innerAudioContext.destroy()
			})
		} catch (error) {
			console.error('发音功能失败:', error)
			uni.showToast({
				title: '发音失败',
				icon: 'none'
			})
		}
	}
	
	// 下一个单词
	const next = async () => {
		let newNum = parseInt(num.value) + 1
		num.value = newNum
		await loadWordData(newNum)
		await pronunciation()
	}
	
	// 跳转到指定位置
	const goToPosition = async () => {
		if (!positionNum.value) {
			uni.showToast({
				title: '请输入序号',
				icon: 'none'
			})
			return
		}
		
		let newNum = parseInt(positionNum.value)
		if (isNaN(newNum) || newNum < 1) {
			uni.showToast({
				title: '请输入有效序号',
				icon: 'none'
			})
			return
		}
		
		// 尝试加载指定序号的单词
		try {
			await loadWordData(newNum)
			num.value = newNum
			await pronunciation()
			positionNum.value = '' // 清空输入框
			uni.showToast({
				title: '跳转成功',
				icon: 'success'
			})
		} catch (error) {
			uni.showToast({
				title: '序号不存在',
				icon: 'none'
			})
		}
	}
	
	// 生命周期钩子
	onMounted(() => {
		init()
		
		// 添加键盘高度变化监听
		uni.onKeyboardHeightChange((res) => {
			isKeyboardShow.value = res.height > 0
		})
	})
	
	onBeforeUnmount(() => {
		save()
		
		// 移除键盘高度变化监听
		uni.offKeyboardHeightChange()
	})
	
	onHide(()=>{
		save()
	})
	
	
</script>

<style scoped>
	/* 全局容器 */
	.content {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-start;
		min-height: 100vh;
		padding: 40rpx 20rpx 160rpx;
		box-sizing: border-box;
		background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%);
	}
	
	/* 单词卡片 */
	.word-card {
		background: rgba(255, 255, 255, 0.95);
		border-radius: 20rpx;
		width: 100%;
		max-width: 700rpx;
		box-shadow: var(--shadow-lg);
		overflow: hidden;
		animation: fadeInUp 0.6s ease;
		backdrop-filter: blur(10rpx);
	}
	
	.content.dark-mode .word-card {
		background: rgba(26, 32, 44, 0.95);
	}
	
	/* 卡片头部 */
	.card-header {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		padding: 20rpx;
		text-align: center;
	}
	
	.num-text {
		color: white;
		font-size: 32rpx;
		font-weight: 600;
	}
	
	/* 单词内容 */
	.card-content {
		padding: 40rpx;
	}
	
	/* 单词部分 */
	.word-section {
		height: 100rpx;
		text-align: center;
		margin-bottom: 30rpx;
		padding: 20rpx 0;
		display: flex;
		justify-content: center;
		align-items: center;
	}
	
	.word-text {
		font-size: 80rpx;
		font-weight: 800;
		color: var(--text-primary);
		letter-spacing: 8rpx;
		animation: fadeInScale 0.5s ease;
	}
	
	/* 翻译部分 */
	.translation-section {
		text-align: center;
		margin-bottom: 30rpx;
		padding: 20rpx 0;
		border-top: 2rpx solid #eee;
		border-bottom: 2rpx solid #eee;
		height: 200rpx;
		display: flex;
		justify-content: center;
		align-items: center;
	}
	
	.translation-text {
		font-size: 48rpx;
		color: var(--text-secondary);
		font-weight: 500;
		line-height: 1.5;
		animation: fadeInScale 0.5s ease 0.2s both;
	}
	
	/* 记忆方法部分 */
	.memory-section {
		padding: 20rpx;
		background: var(--bg-secondary);
		border-radius: 12rpx;
		border-left: 6rpx solid var(--primary-color);
		
		height: 300rpx;
		display: flex;
		justify-content: center;
		align-items: center;
	}
	
	.memory-label {
		font-size: 32rpx;
		color: #667eea;
		font-weight: 600;
		margin-bottom: 10rpx;
		display: block;
	}
	
	.memory-text {
		font-size: 34rpx;
		color: var(--text-primary);
		line-height: 1.6;
		font-weight: 400;
	}
	
	/* 定位控件 */
	.position-control {
		width: 100%;
		max-width: 700rpx;
		margin: 30rpx 0;
		padding: 0 20rpx;
		box-sizing: border-box;
	}
	
	.position-input-wrapper {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 20rpx;
		background: rgba(255, 255, 255, 0.95);
		padding: 25rpx 30rpx;
		border-radius: 20rpx;
		box-shadow: var(--shadow-md);
		animation: fadeInUp 0.6s ease 0.3s both;
	}
	
	.content.dark-mode .position-input-wrapper {
		background: rgba(30, 41, 59, 0.95);
	}
	
	.position-label {
		font-size: 32rpx;
		color: var(--primary-color);
		font-weight: 600;
	}
	
	.position-input {
		flex: 1;
		height: 80rpx;
		border: 3rpx solid;
		border-image: linear-gradient(135deg, var(--primary-color), var(--primary-light)) 1;
		border-radius: 15rpx;
		padding: 0 20rpx;
		font-size: 34rpx;
		font-weight: 600;
		color: var(--text-primary);
		background: var(--bg-primary);
		box-shadow: inset 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
	}
	
	.position-input:focus {
		outline: none;
		box-shadow: 0 0 0 4rpx rgba(102, 126, 234, 0.3);
	}
	
	.position-placeholder {
		color: var(--text-light);
		font-weight: 400;
	}
	
	.position-button {
		height: 80rpx;
		padding: 0 40rpx;
		background: linear-gradient(135deg, var(--warning-color), #ff9a44);
		border: none;
		border-radius: 15rpx;
		color: white;
		font-size: 34rpx;
		font-weight: 600;
		transition: all 0.3s ease;
		box-shadow: var(--shadow-md);
	}
	
	.position-button:hover {
		transform: translateY(-3rpx);
		box-shadow: 0 8rpx 25rpx rgba(255, 179, 71, 0.6);
	}
	
	.position-button:active {
		transform: translateY(0);
	}
	
	.position-button-text {
		font-weight: 600;
	}
	
	/* 控制按钮组 */
	.control-buttons {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		padding: 20rpx;
		background: rgba(255, 255, 255, 0.95);
		box-shadow: var(--shadow-lg);
		z-index: 100;
	}
	
	.content.dark-mode .control-buttons {
		background: rgba(30, 41, 59, 0.95);
	}
	
	/* 按钮行 */
	.buttons-row {
		display: flex;
		justify-content: space-around;
		margin-bottom: 15rpx;
	}
	
	/* 最后一行按钮没有底部边距 */
	.buttons-row:last-child {
		margin-bottom: 0;
	}
	
	/* 导航按钮 */
	.nav-button {
		flex: 1;
		margin: 0 10rpx;
		height: 100rpx;
		width: 100%;
		border-radius: 50rpx;
		border: none;
		font-size: 32rpx;
		font-weight: 600;
		color: white;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 0;
		transition: all 0.3s ease;
		box-shadow: 0 5rpx 15rpx rgba(0, 0, 0, 0.2);
	}
	
	/* 按钮图标 */
	.button-icon {
		font-size: 36rpx;
		margin-bottom: 5rpx;
	}
	
	/* 按钮文字 */
	.button-text {
		font-size: 28rpx;
		font-weight: 500;
	}
	
	/* 上一个按钮 */
	.prev-button {
		background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%);
	}
	
	.prev-button:hover {
		transform: translateY(-3rpx);
		box-shadow: 0 8rpx 20rpx rgba(102, 126, 234, 0.4);
	}
	
	/* 发音按钮 */
	.pronunciation-button {
		background: linear-gradient(135deg, var(--success-color) 0%, #38a169 100%);
	}
	
	.pronunciation-button:hover {
		transform: translateY(-3rpx);
		box-shadow: 0 8rpx 20rpx rgba(72, 187, 120, 0.4);
	}
	
	/* 下一个按钮 */
	.next-button {
		background: linear-gradient(135deg, var(--danger-color) 0%, #e53e3e 100%);
	}
	
	.next-button:hover {
		transform: translateY(-3rpx);
		box-shadow: 0 8rpx 20rpx rgba(245, 101, 101, 0.4);
	}
	
	/* 按钮点击效果 */
	.nav-button:active {
		transform: translateY(0);
	}
	
	/* 动画效果 */
	@keyframes fadeInUp {
		from {
			opacity: 0;
			transform: translateY(50rpx);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
	
	@keyframes fadeInScale {
		from {
			opacity: 0;
			transform: scale(0.9);
		}
		to {
			opacity: 1;
			transform: scale(1);
		}
	}
</style>
