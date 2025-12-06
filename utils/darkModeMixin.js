export default {
  data() {
    return {
      isDarkMode: false
    }
  },
  methods: {
    // 设置导航栏和TabBar样式
    setBarStyles() {
      try {
        // 设置导航栏样式
        if (this.isDarkMode) {
          // 夜间模式导航栏
          if (uni.setNavigationBarColor) {
            uni.setNavigationBarColor({
              frontColor: '#FFFFFF',
              backgroundColor: '#1a202c'
            });
          }
          // 夜间模式TabBar
          if (uni.setTabBarStyle) {
            uni.setTabBarStyle({
              color: '#a0aec0',
              selectedColor: '#7f9cf5',
              backgroundColor: '#1a202c',
              borderStyle: 'white'
            });
          }
        } else {
          // 白天模式导航栏
          if (uni.setNavigationBarColor) {
            uni.setNavigationBarColor({
              frontColor: '#000000',
              backgroundColor: '#ffffff'
            });
          }
          // 白天模式TabBar
          if (uni.setTabBarStyle) {
            uni.setTabBarStyle({
              color: '#718096',
              selectedColor: '#667eea',
              backgroundColor: '#ffffff',
              borderStyle: 'black'
            });
          }
        }
      } catch (error) {
        console.log('设置导航栏/TabBar样式失败:', error);
      }
    },
    
    // 切换夜间/白天模式
    toggleMode() {
      this.isDarkMode = !this.isDarkMode;
      this.setBarStyles();
      this.saveDarkModeSetting();
    },
    
    // 保存夜间模式设置
    async saveDarkModeSetting() {
      try {
        const db = require('./db');
        let a = this.isDarkMode ? 1 : 0;
        const sql = `update canshu set value=${a} where name='dark';`;
        await db.executeSql(sql);
      } catch (error) {
        console.log('保存夜间模式设置失败:', error);
      }
    },
    
    // 初始化夜间模式
    async initDarkMode() {
      try {
        const db = require('./db');
        const sql = `select * from canshu where name='dark'`;
        const result = await db.selectSql(sql);
        // 确保result有数据
        if (result && result.length > 0) {
          // 修正逻辑：value为1时是夜间模式
          this.isDarkMode = result[0].value === '1';
          this.setBarStyles();
        }
      } catch (error) {
        console.log('初始化夜间模式失败:', error);
        // 设置默认值防止应用崩溃
        this.isDarkMode = false;
      }
    }
  },
  onLoad() {
    this.initDarkMode();
  }
}