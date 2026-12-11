/* =========================================================
   data.js — 作品集的文字内容（可整段替换成你自己的）
   ========================================================= */
window.SITE = {
  name: '赖楚君',
  en: 'LAI CHUJUN',
  role: '像素插画 / 界面设计',
  year: '2026',
  email: 'owwo1240@gmail.com',
  city: '香港',

  /* 墙面相片：四张实拍，点开放大回看 */
  photos: [
    {
      id: 'city', src: 'assets/photo-city.jpg',
      title: '山城江景', en: 'RIVERSIDE TOWN',
      desc: '古建屋檐挂着红灯笼，江面和对岸的高楼笼在一层薄雾里，是黄昏时分的山城。',
      tags: ['风景', '江景', '黄昏']
    },
    {
      id: 'koi', src: 'assets/photo-koi.jpg',
      title: '锦鲤池', en: 'KOI POND',
      desc: '黑池子里挤着橙、红、白、黄各色锦鲤，挤成一团热闹的色块。',
      tags: ['鱼', '水', '色彩']
    },
    {
      id: 'flower', src: 'assets/photo-flower.jpg',
      title: '吊兰花开', en: 'SPIDER PLANT',
      desc: '吊兰抽出细茎，白色花瓣上挂着露珠，细长叶片镶着浅金条纹。',
      tags: ['植物', '花', '露珠']
    },
    {
      id: 'tunnel', src: 'assets/photo-tunnel.jpg',
      title: '拱顶走廊', en: 'ARCH CORRIDOR',
      desc: '一排拱形灯廊向深处收拢，尽头是纯粹的暗，线条把视线一直引过去。',
      tags: ['建筑', '光影', '纵深']
    }
  ],

  /* 绘画册：绘画作品 */
  seriesLead: '我从小就喜欢画画，动漫和风景画都想尝试，也喜欢摸索各种不同的绘画工具来创作。',
  series: [
    {
      id: 'pool',
      title: '夜泳系列',
      en: 'NIGHT SWIM',
      year: '2026',
      role: '4 张 · 进行中',
      size: '系列',
      tools: 'Aseprite',
      desc: '从一张泳池开始，慢慢长成六个夜晚：泳池、露台、更衣室、贩卖机、天台、散场后的躺椅。想画的是「灯还亮着，但人已经走了」的那几分钟。',
      tags: ['系列', '夜', '水']
    },
    {
      id: 'cream',
      title: '糖分系列',
      en: 'SUGAR SERIES',
      year: '2025',
      role: '6 张 · 已完成',
      size: '系列',
      tools: 'Aseprite',
      desc: '甜品、汽水、冰淇淋球和一块永远吃不完的蛋糕。这一组在练颜色：粉和奶油色之间要留多少黄，才不至于糊成一片。',
      tags: ['系列', '食物', '粉']
    },
    {
      id: 'tree',
      title: '海边系列',
      en: 'SEASIDE SERIES',
      year: '2025',
      role: '5 张 · 已完成',
      size: '系列',
      tools: 'Aseprite',
      desc: '树、秋千、彩虹、装汽水的木箱。海边的东西都有一个共同点：它们看起来很旧，但是很亮。',
      tags: ['系列', '海', '绿']
    },
    {
      id: 'blue',
      title: '房间系列',
      en: 'ROOM SERIES',
      year: '2024',
      role: '3 张 · 已完成',
      size: '系列',
      tools: 'Aseprite',
      desc: '三个房间：蓝窗、粉床、白泳池。都是同一个人的房间，只是搬了三次家。',
      tags: ['系列', '室内', '蓝']
    }
  ],

  /* 文件夹：设计作品（分组 + 关键词 + 作品图 + 设计说明） */
  projects: {
    lead: '本科与研究生期间，我参与创作并负责过的设计项目，涵盖字体、品牌文创、交互体验、装置与动态影像。',
    groups: [
      {
        id: 'jieqi',
        name: '节气字体设计',
        keywords: ['字体设计', '节气', '字形'],
        year: '本科时期',
        role: '独立创作',
        tools: 'Illustrator',
        desc: '选取二十四节气中的若干节气，根据对应节气的气候特征进行字体再设计，把物候意象与季节色彩融进字形笔画里。',
        items: [
          { title: '节气字体 · 01', src: 'assets/pj-jieqi-1.jpg' },
          { title: '节气字体 · 02', src: 'assets/pj-jieqi-2.jpg' },
          { title: '节气字体 · 03', src: 'assets/pj-jieqi-3.jpg' },
          { title: '节气字体 · 04', src: 'assets/pj-jieqi-4.jpg' },
          { title: '节气字体 · 05', src: 'assets/pj-jieqi-5.jpg' }
        ]
      },
      {
        id: 'airport',
        name: '机场文创设计',
        keywords: ['品牌文创', '孟菲斯', '城市印象'],
        year: '本科时期',
        role: '独立创作',
        tools: '品牌视觉 · 文创产品设计',
        desc: '选取广州白云机场作为尝试对象，将充满活力的孟菲斯设计风格融入机场环境，并延伸到相关文创产品，展示广州鲜活的城市样貌。',
        items: [
          { title: '机场文创 · 01', src: 'assets/pj-airport-1.jpg' },
          { title: '机场文创 · 02', src: 'assets/pj-airport-2.jpg' },
          { title: '机场文创 · 03', src: 'assets/pj-airport-3.jpg' },
          { title: '机场文创 · 04', src: 'assets/pj-airport-4.jpg' },
          { title: '机场文创 · 05', src: 'assets/pj-airport-5.jpg' }
        ]
      },
      {
        id: 'h5',
        name: '粤探粤趣 H5',
        keywords: ['交互设计', '粤语文化', '故事页'],
        year: '2024',
        role: '独立创作',
        tools: 'H5 交互 · 视觉设计',
        award: '2024 第 12 届未来设计师 · 全国高校数字艺术设计大赛 · 交互设计类 · 重庆赛区三等奖',
        desc: '以粤语俗语为主题，把粤语惯用语的含义与对应的生活场景相结合，以互动故事的形式呈现语义与使用情境；用更直观、有趣的方式对粤语俗语文化进行再设计，在传承中弘扬粤语文化。',
        items: [
          { title: 'H5 界面 · 01', src: 'assets/pj-h5-1.jpg' },
          { title: 'H5 界面 · 02', src: 'assets/pj-h5-2.jpg' }
        ]
      },
      {
        id: 'tiger',
        name: '舍身“饲”虎',
        keywords: ['VR', '数字绘画', '文化表达'],
        year: '2023',
        role: '独立创作',
        tools: 'VR · 三维数字绘画',
        award: '2023 第 11 届未来设计师 · 全国高校数字艺术设计大赛 · 数字绘画类 · 重庆赛区三等奖',
        desc: '萨埵太子舍身供养饥饿的老虎，展现了自我牺牲的行为与坚定决心。如今宠物已成为大多数人重要的朋友，甚至是家庭成员，这也折射出新时代里“舍身饲虎”的精神。项目将二者结合，借助 VR 设备在三维虚拟空间中绘制一幅数字绘画，呈现这种牺牲精神的新形态。',
        items: [
          { title: 'VR 数字绘画 · 01', src: 'assets/pj-tiger-1.jpg' },
          { title: 'VR 数字绘画 · 02', src: 'assets/pj-tiger-2.jpg' },
          { title: 'VR 数字绘画 · 03', src: 'assets/pj-tiger-3.jpg' }
        ]
      },
      {
        id: 'prism',
        name: '棱镜结构',
        keywords: ['光影装置', '蒙德里安', '综合材料'],
        year: '本科时期',
        role: '独立创作',
        tools: '装置 · 光影 · 软质网布',
        desc: '阴影由太阳位置的变化产生。项目将这一自然现象与荷兰艺术家皮特·科内利斯·蒙德里安最著名的作品《红、蓝、黄构成》相结合，打造一件三维光影装置；创作时利用剩余材料，结合软质网状布料，以川美的波浪路为灵感进行设计。',
        items: [
          { title: '光影装置 · 01', src: 'assets/pj-prism-1.jpg' },
          { title: '光影装置 · 02', src: 'assets/pj-prism-2.jpg' },
          { title: '光影装置 · 03', src: 'assets/pj-prism-3.jpg' },
          { title: '光影装置 · 04', src: 'assets/pj-prism-4.jpg' },
          { title: '光影装置 · 05', src: 'assets/pj-prism-5.jpg' },
          { title: '光影装置 · 06', src: 'assets/pj-prism-6.jpg' },
          { title: '光影装置 · 07', src: 'assets/pj-prism-7.jpg' }
        ]
      },
      {
        id: 'lian',
        name: '涟 · Mapping 投影',
        keywords: ['动态影像', '汉字笔画', '水墨涟漪'],
        year: '本科时期',
        role: '双人合作',
        tools: 'Mapping 投影 · 动态视觉',
        desc: '双人合作作品。以中国汉字笔画为创作灵感来源，选取水墨涟漪与汉字笔画元素进行抽象重构，表现墨痕的舒展、渲染的轻盈，以及笔画的形式美与构成美；意在展现汉字之美，抒发对中华传统文化精粹的弘扬，呼吁对汉字乃至中华文化的传承、保护与创新发展。',
        items: [
          { title: '涟漪投影 · 01', src: 'assets/pj-lian-1.jpg' }
        ]
      },
      {
        id: 'layout',
        name: '个人排版尝试',
        keywords: ['版式设计', '埃及文化', '排版'],
        year: '本科时期',
        role: '独立创作',
        tools: '平面排版 · 版式设计',
        desc: '以埃及文化为基础的文化内容排版尝试，围绕题材组织文字与图像的层级关系。',
        items: [
          { title: '排版尝试 · 01', src: 'assets/pj-layout-1.jpg' },
          { title: '排版尝试 · 02', src: 'assets/pj-layout-2.jpg' },
          { title: '排版尝试 · 03', src: 'assets/pj-layout-3.jpg' }
        ]
      }
    ]
  },

  /* 学生卡：作者介绍 */
  card: {
    name: '赖楚君',
    en: 'LAI Chujun',
    gender: '女',
    city: '香港',
    education: '四川美术学院 · 数字媒体艺术（数字产品设计工作室）',
    eduYear: '2020–2024 · 本科',
    status: '岭南大学 艺术与科技商业理学硕士',
    photo: 'assets/photo-card.jpg',
    awards: [
      { year: '2023.06', title: '「链接」全国高校港澳台美术与设计作品展', meta: '入选参展 · 广州美术学院' },
      { year: '2023.06', title: '「链接」全国高校港澳台美术与设计作品展', meta: '参展作品二等奖' },
      { year: '2023', title: '第 11 届未来设计师 · 全国高校数字艺术设计大赛', meta: '数字绘画类 · 重庆赛区三等奖' },
      { year: '2024', title: '第 12 届未来设计师 · 全国高校数字艺术设计大赛', meta: '交互设计类 · 重庆赛区三等奖' },
      { year: '2026', title: '「中国礼物」创意设计职业竞赛（文化创意类）', meta: '香港预选赛三等奖' }
    ],
    campus: [
      { group: '四川美术学院', items: [
        '2021.05 外出实践教学展作品入选参展',
        '2021.12 《设计构成 · 多维视觉》课程展参展',
        '2022 港澳台及华侨三等奖学金推荐',
        '2023 港澳台及华侨三等奖学金推荐'
      ]},
      { group: '岭南大学', items: [
        '2026 TPO Sports Games Day 2026 Volunteer'
      ]}
    ],
    skills: ['Adobe 设计工具', 'Figma', 'AIGC 探索', '数字绘画', '交互设计', '文化创意'],
    languages: [
      { name: '粤语', level: 5 },
      { name: '普通话', level: 5 },
      { name: '英语', level: 3 }
    ],
    selfIntro: '我对旧事物充满热情，喜欢回头研究过去的物件、纹样与故事，也希望把传统文化里的温度一点点接过来，做进今天的设计里。想象力丰富，习惯从细节和旧物里找新的组合方式，在数字绘画与交互设计之间反复尝试。平时爱玩游戏，也喜欢接触各种新鲜事物。'
  },

  links: [
    ['邮箱', 'owwo1240@gmail.com'],
    ['B站', '芝士炸炸炸']
  ],

  about: '白天做界面，晚上画像素。这个房间是我从 2023 年开始画的，桌子上的每一样东西都对应一件我真正在做的事：电脑里存着我的简介与设计作品，信箱是留给你的；墙上的相片是我生活里拍下的瞬间。'
};
