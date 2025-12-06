<template>
	<view class="content">
		<!-- 单词卡片 -->
		<view class="word-card" :style="{'height': isKeyboardShow ? '200rpx' : '400rpx'}">

			<view class="num">{{num}}</view>
			<view class="word">{{word}}</view>
			<view class="translation">{{translation}}</view>
		</view>
		
		<!-- 记忆方法输入卡片 -->
		<view class="memory-card">
			<view class="card-title">记忆方法</view>
			<view class="memory-input">
				<textarea 
					v-model="memory" 
					placeholder="请输入记忆方法..." 
					maxlength="200"
					class="memory-textarea"
				/>
			</view>
		</view>
		
		<!-- 按钮组 -->
		<view class="button-group" v-if="!isKeyboardShow">
			<view class="button-group-g">
				<button class="sound-button" @click="pronunciation">发音</button>
				<button class="save-button" @click="saveAll">保存</button>
			</view>
			<view class="button-group-g">
				<button class="prev-button" @click="prev">上一个</button>
				<button class="next-button" @click="next">下一个</button>
			</view>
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
				word: '',
				translation: '',
				memory: '',
				ciku_num: 0,
				keyboardHeight: 0, // 键盘高度，0表示键盘隐藏
				isKeyboardShow: false // 键盘是否显示
			}
		},
		onLoad() {
			// 监听键盘高度变化
			uni.onKeyboardHeightChange((res) => {
				this.keyboardHeight = res.height;
				this.isKeyboardShow = res.height > 0;
			});
		},
		onUnload() {
			// 移除键盘监听
			uni.offKeyboardHeightChange();
		},
		onShow() {
			this.init()
		},
		onBackPress() {
			this.save()
		},
		onHide() {
			this.save()
		},
		methods: {
			async save(){
				let sql=`update canshu set value=${this.num} where name='ciku_num'`
				await db.executeSql(sql)
			},
			
			async saveAll(){
				let sql=`update word set memory="${this.memory}" where id=${this.num}`
				await db.executeSql(sql)
				// 显示保存成功提示
				uni.showToast({
					title: '保存成功',
					icon: 'success'
				})
			},
			
			async init() {
				try {
					let sql=`select * from canshu where name='ciku_num'`
					let result=await db.selectSql(sql)
					
					if(result && result.length > 0) {
						this.ciku_num=result[0].value
						this.num=this.ciku_num
					} else {
						this.ciku_num=1
						this.num=1
					}
					
					let a=this.num
					sql='select * from word where id='+a
					let tss=await db.selectSql(sql)
					
					if(tss && tss.length > 0) {
						this.word=tss[0].word
						this.translation=tss[0].translation
						this.memory=tss[0].memory || ''
					}
				} catch (error) {
					console.error('初始化单词页面失败:', error)
					uni.showToast({title: '初始化失败', icon: 'none'})
				}
			},
			
			async add(){
				// let sql='insertinto * from wordTB where id='+a
				// let tss=await db.selectSql(sql)
			},
			
			async prev() {
				try {
					let a=this.num-1
					if(a<1){
						a=1
						uni.showToast({title: '已经是第一个单词了', icon: 'none'})
						return
					}
					this.num=a
					let sql='select * from word where id='+a
					let tss=await db.selectSql(sql)
					if(tss && tss.length > 0) {
						this.word=tss[0].word
						this.translation=tss[0].translation
						this.memory=tss[0].memory || ''
					}
					await this.pronunciation()
				} catch (error) {
					console.error('加载上一个单词失败:', error)
					uni.showToast({title: '加载失败', icon: 'none'})
				}
			},
			
			async pronunciation() {
				if (!this.word) return;
				
				// 可选：根据需求调整 type 参数，例如 0为英音，1为美音
				const audioUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(this.word)}&type=2`;
				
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
					let num=parseInt(this.num)
					num=num+1				
					this.num=num
					
					let sql='select * from word where id='+num.toString()
					let tss=await db.selectSql(sql)
					if(tss && tss.length > 0) {
						this.word=tss[0].word
						this.translation=tss[0].translation
						this.memory=tss[0].memory || ''
					}
					
					await this.pronunciation()
				} catch (error) {
					console.error('加载下一个单词失败:', error)
					uni.showToast({title: '加载失败', icon: 'none'})
				}
			}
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

	/* 单词卡片 */
	.word-card {
		background-color: var(--bg-primary);
		height: 400rpx;
		padding: 20rpx;
		margin-bottom: 20rpx;
		border-radius: 10rpx;
		box-shadow: var(--shadow-lg);
		text-align: center;
	}

	/* 单词编号 */
	.num {
		font-size: 28rpx;
		color: var(--text-tertiary);
		margin-bottom: 10rpx;
	}

	/* 单词 */
	.word {
		font-size: 60rpx;
		font-weight: bold;
		color: var(--text-primary);
		margin-bottom: 20rpx;
	}

	/* 翻译 */
	.translation {
		font-size: 36rpx;
		color: var(--text-secondary);
		line-height: 1.4;
	}

	/* 记忆方法输入卡片 */
	.memory-card {
		background-color: var(--bg-primary);
		padding: 20rpx;
		margin-bottom: 100rpx;
		border-radius: 10rpx;
		box-shadow: var(--shadow-lg);
	}

	/* 卡片标题 */
	.card-title {
		font-size: 32rpx;
		font-weight: bold;
		color: var(--text-primary);
		margin-bottom: 20rpx;
		padding-bottom: 10rpx;
		border-bottom: 1rpx solid var(--border-light);
		text-align: center;
	}

	/* 记忆方法输入框 */
	.memory-textarea {
		height: 350rpx;
		width: 100%;
		border: 2rpx solid var(--border-medium);
		border-radius: 10rpx;
		padding: 20rpx;
		font-size: 32rpx;
		color: var(--text-primary);
		min-height: 200rpx;
		box-sizing: border-box;
		background-color: var(--bg-primary);
	}
	
	button {
		display: flex;
		justify-content: center;
		align-items: center;
	}

	/* 按钮容器 */
	.button-group {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		padding: 20rpx;
		background-color: var(--bg-primary);
		gap: 20rpx;
		box-sizing: border-box;
		box-shadow: var(--shadow-lg);
	}
	
	.button-group .button-group-g{
		display: flex;
		flex-direction: row;
		
		padding: 10rpx 10rpx;
	}

	/* 按钮通用样式 */
	.button-group button {
		flex: 1;
		height: 100rpx;
		border: none;
		border-radius: 10rpx;
		font-size: 28rpx;
		color: #fff;
		margin: 10rpx;
	}

	/* 按钮颜色样式 */
		.prev-button {
			background-color: #007aff;
		}

		.sound-button {
			background-color: #5856d6;
		}

		.save-button {
			background-color: #34c759;
		}

		.next-button {
			background-color: #ff9500;
		}
</style>
