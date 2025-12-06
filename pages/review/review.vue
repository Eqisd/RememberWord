<template>
	<view class="content">
		<!-- 复习设置 -->
		<view class="range-card">
			<view class="range-inputs">
				<view class="input-row">
					<view class="input-item">
						<input type="number" v-model="startNum" :min="1" placeholder="开始" />
						<input type="number" v-model="endNum" :min="1" placeholder="结束" />
						<input type="number" v-model="gotoPositionNum" :min="1" placeholder="定位" />
						<button class="jump_btn" @click="gotoPosition">跳转</button>
						<switch :checked="isRandom" @change="onSwitchChange"></switch>

					</view>

				</view>
			</view>
		</view>

		<!-- 单词卡片 -->
		<view class="word-card">
			<view class="num">#{{num}}</view>
			<view class="card-content">
				<view class="word-v">
					<text class="word-text">{{word}}</text>
				</view>
				<view class="translation-v" v-if="showDetails">
					<text class="translation-text">{{translation}}</text>
				</view>


			</view>

		</view>

		<!-- 记忆方法卡片 -->
		<view class="memory-card">
			<view class="card-content">
				<text v-if="showDetails" class="memory-text">{{memory || '暂无记忆方法'}}</text>
				<text v-else class="memory-placeholder">点击"显示详情"查看详情</text>
			</view>
		</view>

		<!-- 按钮组 -->
		<view class="button-group">
			<view class="buttons-row">
				<button class="nav-button" @click="prev">上一个</button>
				<button class="sound-button" @click="pronunciation">发音</button>
				<button class="nav-button" @click="toggleDetails">{{showDetails ? '显示模式' : '隐藏模式'}}</button>

			</view>
			<view class="buttons-row">
				<button class="init-button" @click="chushihua">随机排序</button>
				<button class="position-mode-btn" :class="{ 'active': isPositionMode }" @click="togglePositionMode">
					{{ isPositionMode ? '隐藏模式：开' : '隐藏模式：关' }}
				</button>
			</view>
			<button class="next-button" @click="next">下一个</button>
		</view>
	</view>
</template>

<script>
	import db from '../../utils/db'
	import darkModeMixin from '../../utils/darkModeMixin'
	export default {
		mixins: [darkModeMixin],
		data() {
			return {
				num: 1,
				word: 'word',
				translation: '单词',
				memory: '这是一个单词',
				review_num: 0,
				showDetails: true,
				hasShownDetails: true,
				startNum: '',
				endNum: '',
				gotoPositionNum: 1,
				isRandom: false,
				isPositionMode: false,
				randomList: [],
				currentRandomIndex: 0,
				

			}
		},
		onShow() {
			this.init()
		},
		onHide() {
			this.save()
		},

		methods: {

			onSwitchChange(e) {
				this.isRandom = e.detail.value;
			},

			togglePositionMode() {
				this.isPositionMode = !this.isPositionMode;
				this.hasShownDetails = !this.hasShownDetails;			
			},

			async save() {
				let sql = `update canshu set value=${this.num} where name='review_num'`
				await db.executeSql(sql)
				
				let a=1
				if(this.showDetails==false){
					a=0
				}				
				sql = `update canshu set value=${a} where name='review_switch'`
				await db.executeSql(sql)
				console.log('保存复习进度成功')
			},

			async init() {
				try {
					console.log('复习页面初始化')

					// 加载复习进度
					let sql = `select * from canshu where name='review_num'`
					let result = await db.selectSql(sql)

					if (result && result.length > 0) {
						this.review_num = result[0].value
						this.num = this.review_num
					} else {
						this.review_num = 1
						this.num = 1
					}

					// 加载当前单词
					await this.showWord(this.num)
					sql = `select * from canshu where name='review_switch'`
					result = await db.selectSql(sql)
					console.log(result)
					if (result[0].value == 1) {
						this.hasShownDetails = true
						this.showDetails = true
					} else {
						this.hasShownDetails = false
						this.showDetails = false
					}

					console.log('初始化复习页面成功')
				} catch (error) {
					console.error('初始化复习页面失败:', error)
					uni.showToast({
						title: '初始化失败',
						icon: 'none'
					})
				}
			},
			async prev() {
				try {
					let nextNum;

					if (this.isRandom) {

						// 随机模式
						this.currentRandomIndex = (this.currentRandomIndex - 1 + this.randomList.length) % this
							.randomList.length;
						nextNum = this.randomList[this.currentRandomIndex];
					} else {
						// 顺序模式
						nextNum = this.num - 1;
						let range_start = parseInt(this.startNum) || 1;
						if (nextNum < range_start) {
							nextNum = range_start;
							uni.showToast({
								title: '已经是第一个单词了',
								icon: 'none'
							})
							return;
						}
					}

					this.num = nextNum;
					await this.showWord(nextNum);
				} catch (error) {
					console.error('加载上一个单词失败:', error)
					uni.showToast({
						title: '加载失败',
						icon: 'none'
					})
				}
			},

			async pronunciation() {
				let word = this.word;
				// 可选：根据需求调整 type 参数，例如 0为英音，1为美音
				const audioUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(word)}&type=2`;

				// 创建并播放音频
				const innerAudioContext = uni.createInnerAudioContext();
				innerAudioContext.src = audioUrl;
				innerAudioContext.play();

				// 监听播放结束，销毁上下文以释放资源
				innerAudioContext.onEnded(() => {
					innerAudioContext.destroy();
				});

				// 错误处理是个好习惯
				innerAudioContext.onError((err) => {
					console.error('音频播放失败:', err);
					uni.showToast({
						title: '发音失败',
						icon: 'none'
					});
					innerAudioContext.destroy();
				});
			},

			async next() {
				try {
					// 如果是显示模式
					console.log(this.showDetails)
					if (this.isPositionMode) {
						if (!this.hasShownDetails) {
							// 第一次点击：显示详情
							this.showDetails = true;
							this.hasShownDetails = true;
							return;
						} else {
							// 第二次点击：加载下一个单词并隐藏详情
							this.showDetails = false;
							this.hasShownDetails = false;
						}
					} else {
						if (this.showDetails) {
							console.log('jinqule')
							this.showDetails = true;
							this.hasShownDetails = true;
						} else {
							this.showDetails = false;
							this.hasShownDetails = false;
						}
					}

					let nextNum = 1;
					let ts = (parseInt(this.endNum) - parseInt(this.startNum) - this.currentRandomIndex)
					
					if (this.isRandom && ts > 0) {

						// 随机模式
						this.currentRandomIndex = (this.currentRandomIndex + 1) % this.randomList.length;
						nextNum = this.randomList[this.currentRandomIndex];
					} else {
						// 顺序模式
						this.isRandom = false
						nextNum = parseInt(this.num) + 1;
					}

					this.num = nextNum;
					await this.showWord(nextNum);
				} catch (error) {
					console.error('加载下一个单词失败:', error)
					uni.showToast({
						title: '加载失败',
						icon: 'none'
					})
				}
			},
			async chushihua() {
				try {
					// 获取输入框的值
					let range_start = parseInt(this.startNum);
					let range_end = parseInt(this.endNum);

					// 验证输入是否有效
					if (isNaN(range_start) || isNaN(range_end) || range_start > range_end || range_start < 1) {
						uni.showToast({
							title: '请输入有效范围',
							icon: 'none'
						});
						return;
					}

					if (this.isRandom) {
						// 生成随机数列表
						this.generateRandomList(range_start, range_end);
						this.currentRandomIndex = 0;
						// 显示列表中的第一个单词
						await this.showWord(this.randomList[0]);
					} else {
						// 顺序模式下直接显示起始单词
						await this.showWord(range_start);
					}
				} catch (error) {
					console.error('初始化失败:', error)
					uni.showToast({
						title: '初始化失败',
						icon: 'none'
					})
				}
			},



			// 生成随机数列表
			generateRandomList(start, end) {
				// 创建有序数组
				let list = [];
				for (let i = start; i <= end; i++) {
					list.push(i);
				}

				// 洗牌算法随机化
				for (let i = list.length - 1; i > 0; i--) {
					const j = Math.floor(Math.random() * (i + 1));
					[list[i], list[j]] = [list[j], list[i]];
				}

				this.randomList = list;
			},

			// 显示指定ID的单词
			async showWord(id) {
				try {
					let sql = 'select * from word where id=' + id;
					let tss = await db.selectSql(sql);
					if (tss && tss.length > 0) {
						this.num = id;
						this.word = tss[0].word;
						this.translation = tss[0].translation;
						this.memory = tss[0].memory;
						// // 默认隐藏详情
						// this.showDetails = false;
						// this.hasShownDetails = false;
						this.pronunciation();
					}
				} catch (error) {
					console.error('显示单词失败:', error);
					uni.showToast({
						title: '获取单词失败',
						icon: 'none'
					});
				}
			},

			// 切换详情的显示/隐藏
			async toggleDetails() {
				this.showDetails = !this.showDetails;
				this.hasShownDetails = !this.hasShownDetails;
				let a=1
				if(this.showDetails==false){
					a=0
				}				
				let sql = `update canshu set value=${a} where name='review_switch'`
				await db.executeSql(sql)
			},

			// 定位到指定位置
			async gotoPosition() {
				try {
					let position = parseInt(this.gotoPositionNum);
					if (isNaN(position) || position < 1) {
						uni.showToast({
							title: '请输入有效序号',
							icon: 'none'
						})
						return;
					}
					await this.showWord(position);
					uni.showToast({
						title: '跳转成功',
						icon: 'success'
					})
				} catch (error) {
					console.error('定位失败:', error)
					uni.showToast({
						title: '定位失败',
						icon: 'none'
					})
				}
			}
		},
		onLoad() {
			// 页面加载时设置初始样式
			this.setBarStyles();
		},
		onNavigationBarButtonTap() {
			// 导航栏右侧按钮点击事件
			this.toggleMode();
		}
	}
</script>

<style>
	/* 主容器 */
	.content {
		min-height: 100vh;
		padding: 20rpx;
		box-sizing: border-box;
		background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-dark) 100%);
	}

	/* 复习设置卡片 */
	.range-card {
		background-color: var(--bg-primary);
		padding: 0rpx;
		margin-bottom: 20rpx;
		border-radius: 10rpx;
		box-shadow: var(--shadow-lg);
	}



	/* 输入行 */
	.input-row {
		display: flex;
		align-items: center;
		gap: 5rpx;
		flex-wrap: nowrap;
	}

	/* 输入项 */
	.input-item {
		flex: 1;
		display: flex;
		align-items: center;
	}

	/* 输入框 */
	input {
		width: 120rpx;
		height: 80rpx;
		border: 2rpx solid var(--border-medium);
		border-radius: 10rpx;
		margin: 10rpx;
		/* padding: 0 20rpx; */
		box-sizing: border-box;
		font-size: 28rpx;
		background-color: var(--bg-primary);
		color: var(--text-primary);
	}

	/* 定位输入区域 */
	.position-input {
		display: flex;
		align-items: center;
		gap: 10rpx;
		flex: 1.5;
	}

	/* 定位输入框 */
	.position-input input {
		flex: 1;
		width: auto;
	}

	/* 定位按钮 */
	.position-input button {
		height: 80rpx;
		flex: none;
		min-width: 100rpx;
		/* padding: 0 20rpx; */
	}

	/* 定位模式按钮 */
	.position-mode-btn {
		flex: none;
		min-width: 160rpx;
		font-size: 24rpx;
		background-color: #6c757d;
		border-radius: 10rpx;
		transition: all 0.3s;
	}

	.position-mode-btn.active {
		background-color: #28a745;
		color: white;
	}

	/* 卡片通用样式 */
	.word-card {
		height: 300rpx;
		background-color: var(--bg-primary);
		padding: 20rpx;
		margin-bottom: 20rpx;
		border-radius: 10rpx;
		box-shadow: var(--shadow-lg);
	}

	.memory-card {
		height: 350rpx;
		background-color: var(--bg-primary);
		padding: 20rpx;
		margin-bottom: 20rpx;
		border-radius: 10rpx;
		box-shadow: var(--shadow-lg);
	}

	/* 单词编号 */
	.num {
		font-size: 28rpx;
		color: var(--text-tertiary);
	}

	/* 卡片内容 */
	.card-content {
		text-align: center;
		padding: 0;
	}

	/* 单词文本 */
	.word-text {
		font-size: 80rpx;
		font-weight: bold;
		color: var(--text-primary);
	}

	.translation-v {
		margin-top: 30rpx;
	}

	/* 翻译文本 */
	.translation-text {
		font-size: 36rpx;
		color: var(--text-secondary);
		line-height: 1.5;
	}

	/* 记忆方法文本 */
	.memory-text {
		font-size: 32rpx;
		color: var(--text-primary);
		line-height: 2.0;
		text-align: left;
		white-space: pre-wrap;
	}

	/* 记忆方法占位符 */
	.memory-placeholder {
		font-size: 28rpx;
		color: var(--text-light);
		line-height: 2.0;
		text-align: center;
		font-style: italic;
	}

	/* 按钮组 */
	.button-group {
		margin-top: 20rpx;
	}

	/* 按钮行 */
	.buttons-row {
		display: flex;
		flex-wrap: wrap;
		gap: 20rpx;
		margin-bottom: 20rpx;
	}

	/* 按钮通用样式 */
	button {
		flex: 1;
		height: 100rpx;
		border: none;
		border-radius: 10rpx;
		font-size: 28rpx;
		text-align: center;
		color: #fff;
		background-color: #007aff;
		display: flex;
		justify-content: center;
		align-items: center;
	}

	/* 按钮颜色样式 */
	.position-button {
		background-color: #ff9500;
	}

	.nav-button {
		background-color: #007aff;
	}

	.sound-button {
		background-color: #34c759;
	}

	.memory-button {
		background-color: #5856d6;
	}

	.init-button {
		background-color: #34c759;
	}

	.next-button {
		background-color: #34c759;
		font-size: 50rpx;
		width: 100%;
		/* line-height: -10rpx; */
		height: 150rpx;
	}

	.jump_btn {
		height: 80rpx;
		margin: 20rpx;
	}
</style>