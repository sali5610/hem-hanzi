// 新HSK教程1, vocabulary and proper-name index, PDF pages 136–142.
const assert=require('node:assert/strict');
const {run}=require('./game-harness.cjs').makeApp();
const lessons=[
'你好 大家 好 学生 们 老师 您 你们 谢谢 不客气 同学 再见 王老师',
'请问 你 叫 什么 名字 我 不 是 对不起 没关系 没事 认识 很 也 高兴',
'人 的 这 谁 女朋友 哪 国 她 喂 姐姐 工作 还 忙 吗 对 太 我们 想 中国 法国 中文 泰国',
'有 多少 个 哥哥 呢 没有 家 几 口 爸爸 妈妈 妹妹 和 儿子 孩子 女儿 岁 他 今年 多 大 一 二 三 四 五 六 七 八 九 十 百 千 两 零',
'今天 号 月 日 星期 星期日 星期天 休息 会 做饭 做 面条儿 饺子 一些 菜 下班 新 电脑 真 好看 喜欢 它',
'手机 电话 号 明天 去 哪儿 想 超市 买 东西 些 牛奶 吃 晚饭 那边 包子 非常 好吃 米饭 怎么 坐 出租车 西安饭店',
'现在 点 早上 上午 分 课 下午 见 吧 电影院 看 电影 事 上课 呢 半 下课 在 家 里 晚上 医院 上班 店 菜 分钟 后',
'房间 外 只 小 猫 没 看见 桌子 下 漂亮 在 学校 书店 前 能 到 午饭 饭 大 病人 多 医生 工作 胡医生',
'前边 边 家 那个 外边 椅子 上 本 书 那 第 学习 做 白天 读书 和 朋友 唱 歌 好听 电视 狗 玩',
'杯子 售货员 这边 钱 这些 块 那些 这儿 水果 少 斤 苹果 便宜 商店 衣服 件 元 怎么样 贵 穿 女 男 那儿',
'时候 饭店 知道 正在 找 开车 车 在 读 大学 大学生 学 医 弟弟 起床 睡觉 睡 那里 哪里 昨天 问 对 说 要 小朋友',
'天气 这里 天 下雨 了 雨 有点儿 觉得 冷 下 雪 来 公司 生病 看病 病 一点儿 药 回 再 喝 热 水',
'可以 再 问题 卖 打电话 一下 服务员 女士 请 坐 给 杯 要 早饭 这个 面包 鸡蛋 先生 一半 茶',
'上 火车 中午 开 有些 有的 了 写 都 听见 不要 说话 听 哪些 字 汉语 汉字 明年 中学 小学 中学生 小学生 上学 他们 她们 它们 晚',
'爱 哪个 去年 男朋友 几 年 好玩儿 西安 北京 飞机 要 小时 家人 时间 机场 接 住 早 那 大兴机场'
];
const cards=run('hskCards.filter(c=>!c.support&&!c.radical)');
const missing=lessons.flatMap((line,i)=>line.split(' ').filter(h=>!cards.some(c=>c.h===h&&(c.lesson===i+1||c.alsoPractisedIn?.includes(i+1)))).map(h=>[i+1,h]));
console.log(lessons.join(' ').split(' ').length,'word/lesson pairs',missing);
assert.equal(missing.length,0);
