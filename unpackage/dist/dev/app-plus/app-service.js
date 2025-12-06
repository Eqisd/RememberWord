if (typeof Promise !== "undefined" && !Promise.prototype.finally) {
  Promise.prototype.finally = function(callback) {
    const promise = this.constructor;
    return this.then(
      (value) => promise.resolve(callback()).then(() => value),
      (reason) => promise.resolve(callback()).then(() => {
        throw reason;
      })
    );
  };
}
;
if (typeof uni !== "undefined" && uni && uni.requireGlobal) {
  const global = uni.requireGlobal();
  ArrayBuffer = global.ArrayBuffer;
  Int8Array = global.Int8Array;
  Uint8Array = global.Uint8Array;
  Uint8ClampedArray = global.Uint8ClampedArray;
  Int16Array = global.Int16Array;
  Uint16Array = global.Uint16Array;
  Int32Array = global.Int32Array;
  Uint32Array = global.Uint32Array;
  Float32Array = global.Float32Array;
  Float64Array = global.Float64Array;
  BigInt64Array = global.BigInt64Array;
  BigUint64Array = global.BigUint64Array;
}
;
if (uni.restoreGlobal) {
  uni.restoreGlobal(Vue, weex, plus, setTimeout, clearTimeout, setInterval, clearInterval);
}
(function(vue) {
  "use strict";
  const ON_HIDE = "onHide";
  function formatAppLog(type, filename, ...args) {
    if (uni.__log__) {
      uni.__log__(type, filename, ...args);
    } else {
      console[type].apply(console, [...args, filename]);
    }
  }
  const createLifeCycleHook = (lifecycle, flag = 0) => (hook, target = vue.getCurrentInstance()) => {
    !vue.isInSSRComponentSetup && vue.injectHook(lifecycle, hook, target);
  };
  const onHide = /* @__PURE__ */ createLifeCycleHook(
    ON_HIDE,
    1 | 2
    /* HookFlags.PAGE */
  );
  const dbName = "word";
  const dbPath = "/storage/emulated/0/Download/word.db";
  const db = {
    createDatabase() {
      let isOpen = plus.sqlite.isOpenDatabase({
        name: dbName,
        path: dbPath
      });
      if (isOpen) {
        formatAppLog("log", "at utils/db.js:14", "数据库已打开");
        return Promise.resolve();
      } else {
        formatAppLog("log", "at utils/db.js:17", "数据库不存在，创建中...");
      }
      return new Promise((resolve, reject) => {
        plus.sqlite.openDatabase({
          name: dbName,
          path: dbPath,
          success: resolve,
          error: reject
        });
      });
    },
    selectSql(sql) {
      formatAppLog("log", "at utils/db.js:32", "查询", sql);
      return new Promise((resolve, reject) => {
        plus.sqlite.selectSql({
          name: dbName,
          sql,
          success: resolve,
          fail: (err) => reject(err)
        });
      });
    },
    executeSql(sql) {
      formatAppLog("log", "at utils/db.js:45", "执行", sql);
      return new Promise((resolve, reject) => {
        plus.sqlite.executeSql({
          name: dbName,
          sql,
          success: resolve,
          fail: (err) => reject(err)
        });
      });
    }
  };
  const _export_sfc = (sfc, props) => {
    const target = sfc.__vccOpts || sfc;
    for (const [key, val] of props) {
      target[key] = val;
    }
    return target;
  };
  const _sfc_main$3 = {
    __name: "study",
    setup(__props, { expose: __expose }) {
      __expose();
      const num = vue.ref(1);
      const word = vue.ref("");
      const translation = vue.ref("");
      const memory = vue.ref("");
      const current_num = vue.ref(0);
      const positionNum = vue.ref("");
      const isKeyboardShow = vue.ref(false);
      const save = async () => {
        try {
          let sql = `update canshu set value=${num.value} where name='current_num'`;
          await db.executeSql(sql);
          formatAppLog("log", "at pages/study/study.vue:87", "---------------保存成功");
        } catch (error) {
          formatAppLog("error", "at pages/study/study.vue:89", "保存失败:", error);
        }
      };
      const init = async () => {
        try {
          let sql = `select * from canshu where name='current_num'`;
          let result = await db.selectSql(sql);
          current_num.value = result[0].value;
          num.value = current_num.value;
          await loadWordData(num.value);
        } catch (error) {
          formatAppLog("error", "at pages/study/study.vue:104", "初始化失败:", error);
        }
      };
      const loadWordData = async (id) => {
        try {
          let sql = "select * from word where id=" + id;
          let tss = await db.selectSql(sql);
          if (tss && tss.length > 0) {
            word.value = tss[0].word;
            translation.value = tss[0].translation;
            memory.value = tss[0].memory;
          }
        } catch (error) {
          formatAppLog("error", "at pages/study/study.vue:119", "加载单词失败:", error);
        }
      };
      const prev = async () => {
        let newNum = num.value - 1;
        if (newNum < 1) {
          newNum = 1;
          uni.showToast({
            title: "已经是第一个单词了",
            icon: "none"
          });
        } else {
          num.value = newNum;
          await loadWordData(newNum);
          await pronunciation();
        }
      };
      const pronunciation = async () => {
        if (!word.value)
          return;
        try {
          let wordText = word.value;
          const audioUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(wordText)}&type=2`;
          const innerAudioContext = uni.createInnerAudioContext();
          innerAudioContext.src = audioUrl;
          innerAudioContext.play();
          innerAudioContext.onEnded(() => {
            innerAudioContext.destroy();
          });
          innerAudioContext.onError((err) => {
            formatAppLog("error", "at pages/study/study.vue:160", "音频播放失败:", err);
            uni.showToast({
              title: "发音失败",
              icon: "none"
            });
            innerAudioContext.destroy();
          });
        } catch (error) {
          formatAppLog("error", "at pages/study/study.vue:168", "发音功能失败:", error);
          uni.showToast({
            title: "发音失败",
            icon: "none"
          });
        }
      };
      const next = async () => {
        let newNum = parseInt(num.value) + 1;
        num.value = newNum;
        await loadWordData(newNum);
        await pronunciation();
      };
      const goToPosition = async () => {
        if (!positionNum.value) {
          uni.showToast({
            title: "请输入序号",
            icon: "none"
          });
          return;
        }
        let newNum = parseInt(positionNum.value);
        if (isNaN(newNum) || newNum < 1) {
          uni.showToast({
            title: "请输入有效序号",
            icon: "none"
          });
          return;
        }
        try {
          await loadWordData(newNum);
          num.value = newNum;
          await pronunciation();
          positionNum.value = "";
          uni.showToast({
            title: "跳转成功",
            icon: "success"
          });
        } catch (error) {
          uni.showToast({
            title: "序号不存在",
            icon: "none"
          });
        }
      };
      vue.onMounted(() => {
        init();
        uni.onKeyboardHeightChange((res) => {
          isKeyboardShow.value = res.height > 0;
        });
      });
      vue.onBeforeUnmount(() => {
        save();
        uni.offKeyboardHeightChange();
      });
      onHide(() => {
        save();
      });
      const __returned__ = { num, word, translation, memory, current_num, positionNum, isKeyboardShow, save, init, loadWordData, prev, pronunciation, next, goToPosition, ref: vue.ref, onMounted: vue.onMounted, onBeforeUnmount: vue.onBeforeUnmount, onShow: vue.onShow, get db() {
        return db;
      }, get onHide() {
        return onHide;
      } };
      Object.defineProperty(__returned__, "__isScriptSetup", { enumerable: false, value: true });
      return __returned__;
    }
  };
  function _sfc_render$2(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "content" }, [
      vue.createElementVNode("view", { class: "word-card" }, [
        vue.createElementVNode("view", { class: "card-header" }, [
          vue.createElementVNode(
            "text",
            { class: "num-text" },
            "第 " + vue.toDisplayString($setup.num) + " 个",
            1
            /* TEXT */
          )
        ]),
        vue.createElementVNode("view", { class: "card-content" }, [
          vue.createElementVNode("view", { class: "word-section" }, [
            vue.createElementVNode(
              "text",
              { class: "word-text" },
              vue.toDisplayString($setup.word),
              1
              /* TEXT */
            )
          ]),
          vue.createElementVNode("view", { class: "translation-section" }, [
            vue.createElementVNode(
              "text",
              { class: "translation-text" },
              vue.toDisplayString($setup.translation),
              1
              /* TEXT */
            )
          ]),
          vue.createElementVNode("view", { class: "memory-section" }, [
            vue.createElementVNode(
              "text",
              { class: "memory-text" },
              vue.toDisplayString($setup.memory || "暂无记忆方法"),
              1
              /* TEXT */
            )
          ])
        ])
      ]),
      vue.createElementVNode("view", { class: "position-control" }, [
        vue.createElementVNode("view", { class: "position-input-wrapper" }, [
          vue.createElementVNode("text", { class: "position-label" }, "跳转到:"),
          vue.withDirectives(vue.createElementVNode(
            "input",
            {
              class: "position-input",
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => $setup.positionNum = $event),
              type: "number",
              placeholder: "输入序号",
              "placeholder-class": "position-placeholder"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $setup.positionNum]
          ]),
          vue.createElementVNode("button", {
            class: "position-button",
            onClick: $setup.goToPosition
          }, [
            vue.createElementVNode("text", { class: "position-button-text" }, "定位")
          ])
        ])
      ]),
      vue.createElementVNode("view", { class: "control-buttons" }, [
        vue.createElementVNode("view", { class: "buttons-row" }, [
          !$setup.isKeyboardShow ? (vue.openBlock(), vue.createElementBlock("button", {
            key: 0,
            class: "nav-button prev-button",
            onClick: $setup.prev
          }, [
            vue.createElementVNode("text", { class: "button-text" }, "上一个")
          ])) : vue.createCommentVNode("v-if", true),
          !$setup.isKeyboardShow ? (vue.openBlock(), vue.createElementBlock("button", {
            key: 1,
            class: "nav-button pronunciation-button",
            onClick: $setup.pronunciation
          }, [
            vue.createElementVNode("text", { class: "button-text" }, "发音")
          ])) : vue.createCommentVNode("v-if", true)
        ]),
        vue.createElementVNode("view", { class: "buttons-row" }, [
          !$setup.isKeyboardShow ? (vue.openBlock(), vue.createElementBlock("button", {
            key: 0,
            class: "nav-button next-button",
            onClick: $setup.next
          }, [
            vue.createElementVNode("text", { class: "button-text" }, "下一个")
          ])) : vue.createCommentVNode("v-if", true)
        ])
      ])
    ]);
  }
  const PagesStudyStudy = /* @__PURE__ */ _export_sfc(_sfc_main$3, [["render", _sfc_render$2], ["__scopeId", "data-v-3f273c1e"], ["__file", "F:/Code/uniapp/记单词/jidanci/pages/study/study.vue"]]);
  const darkModeMixin = {
    data() {
      return {
        isDarkMode: false
      };
    },
    methods: {
      // 设置导航栏和TabBar样式
      setBarStyles() {
        try {
          if (this.isDarkMode) {
            if (uni.setNavigationBarColor) {
              uni.setNavigationBarColor({
                frontColor: "#FFFFFF",
                backgroundColor: "#1a202c"
              });
            }
            if (uni.setTabBarStyle) {
              uni.setTabBarStyle({
                color: "#a0aec0",
                selectedColor: "#7f9cf5",
                backgroundColor: "#1a202c",
                borderStyle: "white"
              });
            }
          } else {
            if (uni.setNavigationBarColor) {
              uni.setNavigationBarColor({
                frontColor: "#000000",
                backgroundColor: "#ffffff"
              });
            }
            if (uni.setTabBarStyle) {
              uni.setTabBarStyle({
                color: "#718096",
                selectedColor: "#667eea",
                backgroundColor: "#ffffff",
                borderStyle: "black"
              });
            }
          }
        } catch (error) {
          formatAppLog("log", "at utils/darkModeMixin.js:48", "设置导航栏/TabBar样式失败:", error);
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
          const db2 = require("./db");
          let a = this.isDarkMode ? 1 : 0;
          const sql = `update canshu set value=${a} where name='dark';`;
          await db2.executeSql(sql);
        } catch (error) {
          formatAppLog("log", "at utils/darkModeMixin.js:67", "保存夜间模式设置失败:", error);
        }
      },
      // 初始化夜间模式
      async initDarkMode() {
        try {
          const db2 = require("./db");
          const sql = `select * from canshu where name='dark'`;
          const result = await db2.selectSql(sql);
          if (result && result.length > 0) {
            this.isDarkMode = result[0].value === "1";
            this.setBarStyles();
          }
        } catch (error) {
          formatAppLog("log", "at utils/darkModeMixin.js:84", "初始化夜间模式失败:", error);
          this.isDarkMode = false;
        }
      }
    },
    onLoad() {
      this.initDarkMode();
    }
  };
  const _sfc_main$2 = {
    mixins: [darkModeMixin],
    data() {
      return {
        num: 1,
        word: "word",
        translation: "单词",
        memory: "这是一个单词",
        review_num: 0,
        showDetails: true,
        hasShownDetails: true,
        startNum: "",
        endNum: "",
        gotoPositionNum: 1,
        isRandom: false,
        isPositionMode: false,
        randomList: [],
        currentRandomIndex: 0
      };
    },
    onShow() {
      this.init();
    },
    onHide() {
      this.save();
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
        let sql = `update canshu set value=${this.num} where name='review_num'`;
        await db.executeSql(sql);
        let a = 1;
        if (this.showDetails == false) {
          a = 0;
        }
        sql = `update canshu set value=${a} where name='review_switch'`;
        await db.executeSql(sql);
        formatAppLog("log", "at pages/review/review.vue:116", "保存复习进度成功");
      },
      async init() {
        try {
          formatAppLog("log", "at pages/review/review.vue:121", "复习页面初始化");
          let sql = `select * from canshu where name='review_num'`;
          let result = await db.selectSql(sql);
          if (result && result.length > 0) {
            this.review_num = result[0].value;
            this.num = this.review_num;
          } else {
            this.review_num = 1;
            this.num = 1;
          }
          await this.showWord(this.num);
          sql = `select * from canshu where name='review_switch'`;
          result = await db.selectSql(sql);
          formatAppLog("log", "at pages/review/review.vue:139", result);
          if (result[0].value == 1) {
            this.hasShownDetails = true;
            this.showDetails = true;
          } else {
            this.hasShownDetails = false;
            this.showDetails = false;
          }
          formatAppLog("log", "at pages/review/review.vue:148", "初始化复习页面成功");
        } catch (error) {
          formatAppLog("error", "at pages/review/review.vue:150", "初始化复习页面失败:", error);
          uni.showToast({
            title: "初始化失败",
            icon: "none"
          });
        }
      },
      async prev() {
        try {
          let nextNum;
          if (this.isRandom) {
            this.currentRandomIndex = (this.currentRandomIndex - 1 + this.randomList.length) % this.randomList.length;
            nextNum = this.randomList[this.currentRandomIndex];
          } else {
            nextNum = this.num - 1;
            let range_start = parseInt(this.startNum) || 1;
            if (nextNum < range_start) {
              nextNum = range_start;
              uni.showToast({
                title: "已经是第一个单词了",
                icon: "none"
              });
              return;
            }
          }
          this.num = nextNum;
          await this.showWord(nextNum);
        } catch (error) {
          formatAppLog("error", "at pages/review/review.vue:184", "加载上一个单词失败:", error);
          uni.showToast({
            title: "加载失败",
            icon: "none"
          });
        }
      },
      async pronunciation() {
        let word = this.word;
        const audioUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(word)}&type=2`;
        const innerAudioContext = uni.createInnerAudioContext();
        innerAudioContext.src = audioUrl;
        innerAudioContext.play();
        innerAudioContext.onEnded(() => {
          innerAudioContext.destroy();
        });
        innerAudioContext.onError((err) => {
          formatAppLog("error", "at pages/review/review.vue:209", "音频播放失败:", err);
          uni.showToast({
            title: "发音失败",
            icon: "none"
          });
          innerAudioContext.destroy();
        });
      },
      async next() {
        try {
          formatAppLog("log", "at pages/review/review.vue:221", this.showDetails);
          if (this.isPositionMode) {
            if (!this.hasShownDetails) {
              this.showDetails = true;
              this.hasShownDetails = true;
              return;
            } else {
              this.showDetails = false;
              this.hasShownDetails = false;
            }
          } else {
            if (this.showDetails) {
              formatAppLog("log", "at pages/review/review.vue:235", "jinqule");
              this.showDetails = true;
              this.hasShownDetails = true;
            } else {
              this.showDetails = false;
              this.hasShownDetails = false;
            }
          }
          let nextNum = 1;
          let ts = parseInt(this.endNum) - parseInt(this.startNum) - this.currentRandomIndex;
          if (this.isRandom && ts > 0) {
            this.currentRandomIndex = (this.currentRandomIndex + 1) % this.randomList.length;
            nextNum = this.randomList[this.currentRandomIndex];
          } else {
            this.isRandom = false;
            nextNum = parseInt(this.num) + 1;
          }
          this.num = nextNum;
          await this.showWord(nextNum);
        } catch (error) {
          formatAppLog("error", "at pages/review/review.vue:261", "加载下一个单词失败:", error);
          uni.showToast({
            title: "加载失败",
            icon: "none"
          });
        }
      },
      async chushihua() {
        try {
          let range_start = parseInt(this.startNum);
          let range_end = parseInt(this.endNum);
          if (isNaN(range_start) || isNaN(range_end) || range_start > range_end || range_start < 1) {
            uni.showToast({
              title: "请输入有效范围",
              icon: "none"
            });
            return;
          }
          if (this.isRandom) {
            this.generateRandomList(range_start, range_end);
            this.currentRandomIndex = 0;
            await this.showWord(this.randomList[0]);
          } else {
            await this.showWord(range_start);
          }
        } catch (error) {
          formatAppLog("error", "at pages/review/review.vue:294", "初始化失败:", error);
          uni.showToast({
            title: "初始化失败",
            icon: "none"
          });
        }
      },
      // 生成随机数列表
      generateRandomList(start, end) {
        let list = [];
        for (let i = start; i <= end; i++) {
          list.push(i);
        }
        for (let i = list.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [list[i], list[j]] = [list[j], list[i]];
        }
        this.randomList = list;
      },
      // 显示指定ID的单词
      async showWord(id) {
        try {
          let sql = "select * from word where id=" + id;
          let tss = await db.selectSql(sql);
          if (tss && tss.length > 0) {
            this.num = id;
            this.word = tss[0].word;
            this.translation = tss[0].translation;
            this.memory = tss[0].memory;
            this.pronunciation();
          }
        } catch (error) {
          formatAppLog("error", "at pages/review/review.vue:337", "显示单词失败:", error);
          uni.showToast({
            title: "获取单词失败",
            icon: "none"
          });
        }
      },
      // 切换详情的显示/隐藏
      async toggleDetails() {
        this.showDetails = !this.showDetails;
        this.hasShownDetails = !this.hasShownDetails;
        let a = 1;
        if (this.showDetails == false) {
          a = 0;
        }
        let sql = `update canshu set value=${a} where name='review_switch'`;
        await db.executeSql(sql);
      },
      // 定位到指定位置
      async gotoPosition() {
        try {
          let position = parseInt(this.gotoPositionNum);
          if (isNaN(position) || position < 1) {
            uni.showToast({
              title: "请输入有效序号",
              icon: "none"
            });
            return;
          }
          await this.showWord(position);
          uni.showToast({
            title: "跳转成功",
            icon: "success"
          });
        } catch (error) {
          formatAppLog("error", "at pages/review/review.vue:374", "定位失败:", error);
          uni.showToast({
            title: "定位失败",
            icon: "none"
          });
        }
      }
    },
    onLoad() {
      this.setBarStyles();
    },
    onNavigationBarButtonTap() {
      this.toggleMode();
    }
  };
  function _sfc_render$1(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "content" }, [
      vue.createElementVNode("view", { class: "range-card" }, [
        vue.createElementVNode("view", { class: "range-inputs" }, [
          vue.createElementVNode("view", { class: "input-row" }, [
            vue.createElementVNode("view", { class: "input-item" }, [
              vue.withDirectives(vue.createElementVNode(
                "input",
                {
                  type: "number",
                  "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => $data.startNum = $event),
                  min: 1,
                  placeholder: "开始"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [vue.vModelText, $data.startNum]
              ]),
              vue.withDirectives(vue.createElementVNode(
                "input",
                {
                  type: "number",
                  "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => $data.endNum = $event),
                  min: 1,
                  placeholder: "结束"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [vue.vModelText, $data.endNum]
              ]),
              vue.withDirectives(vue.createElementVNode(
                "input",
                {
                  type: "number",
                  "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => $data.gotoPositionNum = $event),
                  min: 1,
                  placeholder: "定位"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [vue.vModelText, $data.gotoPositionNum]
              ]),
              vue.createElementVNode("button", {
                class: "jump_btn",
                onClick: _cache[3] || (_cache[3] = (...args) => $options.gotoPosition && $options.gotoPosition(...args))
              }, "跳转"),
              vue.createElementVNode("switch", {
                checked: $data.isRandom,
                onChange: _cache[4] || (_cache[4] = (...args) => $options.onSwitchChange && $options.onSwitchChange(...args))
              }, null, 40, ["checked"])
            ])
          ])
        ])
      ]),
      vue.createElementVNode("view", { class: "word-card" }, [
        vue.createElementVNode(
          "view",
          { class: "num" },
          "#" + vue.toDisplayString($data.num),
          1
          /* TEXT */
        ),
        vue.createElementVNode("view", { class: "card-content" }, [
          vue.createElementVNode("view", { class: "word-v" }, [
            vue.createElementVNode(
              "text",
              { class: "word-text" },
              vue.toDisplayString($data.word),
              1
              /* TEXT */
            )
          ]),
          $data.showDetails ? (vue.openBlock(), vue.createElementBlock("view", {
            key: 0,
            class: "translation-v"
          }, [
            vue.createElementVNode(
              "text",
              { class: "translation-text" },
              vue.toDisplayString($data.translation),
              1
              /* TEXT */
            )
          ])) : vue.createCommentVNode("v-if", true)
        ])
      ]),
      vue.createElementVNode("view", { class: "memory-card" }, [
        vue.createElementVNode("view", { class: "card-content" }, [
          $data.showDetails ? (vue.openBlock(), vue.createElementBlock(
            "text",
            {
              key: 0,
              class: "memory-text"
            },
            vue.toDisplayString($data.memory || "暂无记忆方法"),
            1
            /* TEXT */
          )) : (vue.openBlock(), vue.createElementBlock("text", {
            key: 1,
            class: "memory-placeholder"
          }, '点击"显示详情"查看详情'))
        ])
      ]),
      vue.createElementVNode("view", { class: "button-group" }, [
        vue.createElementVNode("view", { class: "buttons-row" }, [
          vue.createElementVNode("button", {
            class: "nav-button",
            onClick: _cache[5] || (_cache[5] = (...args) => $options.prev && $options.prev(...args))
          }, "上一个"),
          vue.createElementVNode("button", {
            class: "sound-button",
            onClick: _cache[6] || (_cache[6] = (...args) => $options.pronunciation && $options.pronunciation(...args))
          }, "发音"),
          vue.createElementVNode(
            "button",
            {
              class: "nav-button",
              onClick: _cache[7] || (_cache[7] = (...args) => $options.toggleDetails && $options.toggleDetails(...args))
            },
            vue.toDisplayString($data.showDetails ? "显示模式" : "隐藏模式"),
            1
            /* TEXT */
          )
        ]),
        vue.createElementVNode("view", { class: "buttons-row" }, [
          vue.createElementVNode("button", {
            class: "init-button",
            onClick: _cache[8] || (_cache[8] = (...args) => $options.chushihua && $options.chushihua(...args))
          }, "随机排序"),
          vue.createElementVNode(
            "button",
            {
              class: vue.normalizeClass(["position-mode-btn", { "active": $data.isPositionMode }]),
              onClick: _cache[9] || (_cache[9] = (...args) => $options.togglePositionMode && $options.togglePositionMode(...args))
            },
            vue.toDisplayString($data.isPositionMode ? "隐藏模式：开" : "隐藏模式：关"),
            3
            /* TEXT, CLASS */
          )
        ]),
        vue.createElementVNode("button", {
          class: "next-button",
          onClick: _cache[10] || (_cache[10] = (...args) => $options.next && $options.next(...args))
        }, "下一个")
      ])
    ]);
  }
  const PagesReviewReview = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["render", _sfc_render$1], ["__file", "F:/Code/uniapp/记单词/jidanci/pages/review/review.vue"]]);
  const _sfc_main$1 = {
    mixins: [darkModeMixin],
    data() {
      return {
        num: 1,
        word: "",
        translation: "",
        memory: "",
        ciku_num: 0,
        keyboardHeight: 0,
        // 键盘高度，0表示键盘隐藏
        isKeyboardShow: false
        // 键盘是否显示
      };
    },
    onLoad() {
      uni.onKeyboardHeightChange((res) => {
        this.keyboardHeight = res.height;
        this.isKeyboardShow = res.height > 0;
      });
    },
    onUnload() {
      uni.offKeyboardHeightChange();
    },
    onShow() {
      this.init();
    },
    onBackPress() {
      this.save();
    },
    onHide() {
      this.save();
    },
    methods: {
      async save() {
        let sql = `update canshu set value=${this.num} where name='ciku_num'`;
        await db.executeSql(sql);
      },
      async saveAll() {
        let sql = `update word set memory="${this.memory}" where id=${this.num}`;
        await db.executeSql(sql);
        uni.showToast({
          title: "保存成功",
          icon: "success"
        });
      },
      async init() {
        try {
          let sql = `select * from canshu where name='ciku_num'`;
          let result = await db.selectSql(sql);
          if (result && result.length > 0) {
            this.ciku_num = result[0].value;
            this.num = this.ciku_num;
          } else {
            this.ciku_num = 1;
            this.num = 1;
          }
          let a = this.num;
          sql = "select * from word where id=" + a;
          let tss = await db.selectSql(sql);
          if (tss && tss.length > 0) {
            this.word = tss[0].word;
            this.translation = tss[0].translation;
            this.memory = tss[0].memory || "";
          }
        } catch (error) {
          formatAppLog("error", "at pages/word/word.vue:114", "初始化单词页面失败:", error);
          uni.showToast({ title: "初始化失败", icon: "none" });
        }
      },
      async add() {
      },
      async prev() {
        try {
          let a = this.num - 1;
          if (a < 1) {
            a = 1;
            uni.showToast({ title: "已经是第一个单词了", icon: "none" });
            return;
          }
          this.num = a;
          let sql = "select * from word where id=" + a;
          let tss = await db.selectSql(sql);
          if (tss && tss.length > 0) {
            this.word = tss[0].word;
            this.translation = tss[0].translation;
            this.memory = tss[0].memory || "";
          }
          await this.pronunciation();
        } catch (error) {
          formatAppLog("error", "at pages/word/word.vue:142", "加载上一个单词失败:", error);
          uni.showToast({ title: "加载失败", icon: "none" });
        }
      },
      async pronunciation() {
        if (!this.word)
          return;
        const audioUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(this.word)}&type=2`;
        const innerAudioContext = uni.createInnerAudioContext();
        innerAudioContext.src = audioUrl;
        innerAudioContext.play();
        innerAudioContext.onEnded(() => {
          innerAudioContext.destroy();
        });
        innerAudioContext.onError((err) => {
          formatAppLog("error", "at pages/word/word.vue:165", "音频播放失败:", err);
          uni.showToast({
            title: "发音失败",
            icon: "none"
          });
          innerAudioContext.destroy();
        });
      },
      async next() {
        try {
          let num = parseInt(this.num);
          num = num + 1;
          this.num = num;
          let sql = "select * from word where id=" + num.toString();
          let tss = await db.selectSql(sql);
          if (tss && tss.length > 0) {
            this.word = tss[0].word;
            this.translation = tss[0].translation;
            this.memory = tss[0].memory || "";
          }
          await this.pronunciation();
        } catch (error) {
          formatAppLog("error", "at pages/word/word.vue:190", "加载下一个单词失败:", error);
          uni.showToast({ title: "加载失败", icon: "none" });
        }
      }
    }
  };
  function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "content" }, [
      vue.createElementVNode(
        "view",
        {
          class: "word-card",
          style: vue.normalizeStyle({ "height": $data.isKeyboardShow ? "200rpx" : "400rpx" })
        },
        [
          vue.createElementVNode(
            "view",
            { class: "num" },
            vue.toDisplayString($data.num),
            1
            /* TEXT */
          ),
          vue.createElementVNode(
            "view",
            { class: "word" },
            vue.toDisplayString($data.word),
            1
            /* TEXT */
          ),
          vue.createElementVNode(
            "view",
            { class: "translation" },
            vue.toDisplayString($data.translation),
            1
            /* TEXT */
          )
        ],
        4
        /* STYLE */
      ),
      vue.createElementVNode("view", { class: "memory-card" }, [
        vue.createElementVNode("view", { class: "card-title" }, "记忆方法"),
        vue.createElementVNode("view", { class: "memory-input" }, [
          vue.withDirectives(vue.createElementVNode(
            "textarea",
            {
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => $data.memory = $event),
              placeholder: "请输入记忆方法...",
              maxlength: "200",
              class: "memory-textarea"
            },
            null,
            512
            /* NEED_PATCH */
          ), [
            [vue.vModelText, $data.memory]
          ])
        ])
      ]),
      !$data.isKeyboardShow ? (vue.openBlock(), vue.createElementBlock("view", {
        key: 0,
        class: "button-group"
      }, [
        vue.createElementVNode("view", { class: "button-group-g" }, [
          vue.createElementVNode("button", {
            class: "sound-button",
            onClick: _cache[1] || (_cache[1] = (...args) => $options.pronunciation && $options.pronunciation(...args))
          }, "发音"),
          vue.createElementVNode("button", {
            class: "save-button",
            onClick: _cache[2] || (_cache[2] = (...args) => $options.saveAll && $options.saveAll(...args))
          }, "保存")
        ]),
        vue.createElementVNode("view", { class: "button-group-g" }, [
          vue.createElementVNode("button", {
            class: "prev-button",
            onClick: _cache[3] || (_cache[3] = (...args) => $options.prev && $options.prev(...args))
          }, "上一个"),
          vue.createElementVNode("button", {
            class: "next-button",
            onClick: _cache[4] || (_cache[4] = (...args) => $options.next && $options.next(...args))
          }, "下一个")
        ])
      ])) : vue.createCommentVNode("v-if", true)
    ]);
  }
  const PagesWordWord = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["render", _sfc_render], ["__file", "F:/Code/uniapp/记单词/jidanci/pages/word/word.vue"]]);
  __definePage("pages/study/study", PagesStudyStudy);
  __definePage("pages/review/review", PagesReviewReview);
  __definePage("pages/word/word", PagesWordWord);
  const _sfc_main = {
    onLaunch: async function() {
      try {
        await db.createDatabase();
        formatAppLog("log", "at App.vue:9", "数据库初始化成功");
        await this.ts("current_num", "1");
        await this.ts("ciku_num", "1");
        await this.ts("review_num", "1");
        await this.ts("dark", "0");
        await this.ts("review_switch", "1");
        formatAppLog("log", "at App.vue:17", "配置表初始化成功");
      } catch (error) {
        formatAppLog("error", "at App.vue:19", "初始化失败:", error);
      }
    },
    methods: {
      async ts(s, t) {
        try {
          let sql = `select * from canshu where name='${s}';`;
          let reslut = await db.selectSql(sql);
          if (reslut.length == 0) {
            sql = `insert into canshu (name,value) values ('${s}','${t}')`;
            await db.executeSql(sql);
            return 0;
          }
        } catch (error) {
          formatAppLog("error", "at App.vue:33", "配置操作失败:", error);
        }
      }
    }
  };
  const App = /* @__PURE__ */ _export_sfc(_sfc_main, [["__file", "F:/Code/uniapp/记单词/jidanci/App.vue"]]);
  function createApp() {
    const app = vue.createVueApp(App);
    return {
      app
    };
  }
  const { app: __app__, Vuex: __Vuex__, Pinia: __Pinia__ } = createApp();
  uni.Vuex = __Vuex__;
  uni.Pinia = __Pinia__;
  __app__.provide("__globalStyles", __uniConfig.styles);
  __app__._component.mpType = "app";
  __app__._component.render = () => {
  };
  __app__.mount("#app");
})(Vue);
