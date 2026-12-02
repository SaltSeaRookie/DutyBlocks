// 範本庫：工作範本（企劃科、遊憩科、工務科、管理科）與生活範本
// 範本裡的人名、金額、期限都是示範用，套用後可直接修改。
//
// 樹狀文字格式：每行一個節點，兩個空白為一層縮排
//   名稱 | 承辦人代號(逗號分隔，第一位為主辦) | 內容說明 | 旗標(逗號分隔)
// 名稱前可放一個 emoji 當圖示。旗標：
//   key 重點、eval 評估中、todo/doing/done 進度
//   $金額 經費、B金額 核定預算、S金額 已支用
//   d+天數 / d-天數 期限（相對於套用當天，負數＝已逾期）
//   src:來源名稱 經費來源
window.DB_TEMPLATES = (function () {
  const SOURCES = ['施政預算', '補助款', '其他基金'];

  const LIST = [
    // ================= 工作範本 =================
    {
      id: 'plan', group: 'work', icon: '📋', name: '企劃科',
      desc: '施政計畫與預算、管制考核、研究發展、資訊、法制與計畫通盤檢討',
      people: [
        { code: 'K', name: '林育德', title: '科長' },
        { code: 'A', name: '張雅婷', title: '技正' },
        { code: 'B', name: '王建宏', title: '技士' },
        { code: 'C', name: '李佩珊', title: '技士' },
        { code: 'D', name: '吳承翰', title: '約僱人員', status: '約僱' },
      ],
      sources: SOURCES,
      tree: `
📋 施政計畫與預算
  年度施政計畫編撰 | A | 彙整各科計畫、陳報主管機關 | doing,d+25
  中程施政計畫修訂 | A | 四年期計畫滾動檢討 | d+60
  年度概算編列 | B | 各科需求彙整、核實刪減 | key
    各科需求調查 | B | 發文調查、彙整需求表 | done
    概算審查會議 | B | 召開審查會、紀錄陳核 | d+5
    概算書陳報 | B | 報部審議 | d+12
  預算執行控管 | B | 每月執行率追蹤、落後提醒 | doing
📈 管制考核
  重要計畫列管 | C | 每季填報管考系統 | key,doing,d+6
  立法院及議會質詢答復 | C | 收文 3 日內分辦、彙整答復 | doing
  內部控制自行評估 | C | 年度自評、缺失改善追蹤 | d+40
  為民服務考核 | D | 電話禮貌測試、服務滿意度 | d+75
🔬 研究發展
  遊客承載量調查研究 | A | 委託學術單位，作為總量管制依據 | B1500000,src:施政預算
    委託研究招標 | A | 公開評選 | done
    期中報告審查 | A | 邀集專家學者審查、撥付第一期款 | $600000,d-4
    期末報告與結案 | A | 撥付尾款 | $850000,d+120
  研究成果發表會 | D | 年底辦理、成果彙編 | $120000,d+70
💻 資訊業務
  官網及 App 維運 | B | 委外維運、內容更新 | $480000,doing,src:施政預算
  資通安全稽核 | B | 配合資安法辦理稽核與演練 | key,d-2
  個人電腦汰換 | D | 汰換 20 台、財產登記 | $560000,B500000,d+30,src:施政預算
  網路與機房維護 | D | 不斷電系統、備份 | $180000,doing
⚖️ 法制與陳情
  管理規則修訂 | C | 研擬草案、預告、發布 | d+90
  人民陳情案件 | C | 7 日內回復、逾期追蹤 | doing
  訴願及國家賠償 | C | 答辯書撰寫 | todo
🗺️ 計畫通盤檢討
  國家公園計畫通盤檢討 | K,A | 土地使用分區、保護利用管制原則 | key,B2600000,src:補助款
    基礎資料調查 | A | 委外辦理 | $1200000,done
    公開展覽及說明會 | A | 地方說明會 3 場 | $180000,d+45
    審議會議資料準備 | A | 簡報、對照表 | d+150
`,
    },
    {
      id: 'rec', group: 'work', icon: '🎪', name: '遊憩科',
      desc: '遊憩活動、出版宣傳、解說設施、滿意度調查、解說志工培訓',
      people: [
        { code: 'K', name: '黃志偉', title: '科長' },
        { code: 'A', name: '陳怡君', title: '技正' },
        { code: 'B', name: '劉家豪', title: '技士' },
        { code: 'C', name: '蔡宜蓁', title: '技佐' },
        { code: 'D', name: '楊凱文', title: '技佐' },
        { code: 'F', name: '周宏毅', title: '技士' },
        { code: 'E', name: '許淑芬', title: '約僱人員', status: '約僱' },
      ],
      volunteers: 45,
      sources: SOURCES,
      tree: `
🎪 遊憩活動規劃及執行
  年度活動計畫 | A | 活動行事曆、經費概算 | done
  委外活動案：春季花季活動 | A | 招標、評選、履約督導、核銷 | key,B1200000,src:施政預算
    需求規劃與預算簽核 | A | | done
    招標與評選會議 | A | | done
    履約督導 | A | 活動期間每日巡查 | $1050000,doing,d+20
    驗收與核銷 | A | | d+40
  自辦活動：夏日夜間觀察 | B,C | 場地、交通、保險、報名 | $85000,d+10
  節慶活動配合 | B | 配合地方節慶設攤宣傳 | $30000,d+55
📚 出版品及宣傳資料製作
  年度出版計畫 | C | | done
  摺頁、地圖改版印製 | C | 中英日三語，印製 3 萬份 | $360000,doing,d+15
  電子出版品上架 | D | GPN 申請、政府出版品資訊網 | d+30
  社群媒體經營 | D | 每週 3 則貼文、月報 | doing
🪧 遊憩解說設施規劃設計
  解說牌誌盤點與維護 | F | 每季巡檢、損壞修繕 | $220000,doing
  步道解說牌新設計畫 | F | 委託設計、審查、發包、驗收 | B800000,src:補助款
    委託設計 | F | | $150000,done
    設置工程 | F | | $720000,d+60
  多語與無障礙改善 | F | 點字、QR code 語音導覽 | d+100
📊 遊客滿意度調查
  年度遊客滿意度調查 | D | 問卷審查、現場調查督導、報告審查 | $380000,doing,d+35
  改善事項追蹤 | D | 分送各科、列管回報 | d+50
🎓 解說人員培訓管理
  解說志工招募與培訓 | B | 招募 30 名、基礎訓練 40 小時 | $150000,d+25
  志工排班與服勤管理 | B | 排班、服勤時數、保險 | $60000,doing
  志工考核與表揚 | B | | $40000,d+80
🗂️ 綜合業務
  科內經費控管 | A | 每月執行率彙整 | doing
  小額採購及公文遞送 | E | | doing
  科務會議紀錄 | E | 每月第一週 | d+3
📝 其他填報
  每季業務報表填報 | C | 期限前完成 | key,d+5
  上級交辦之定期填報 | D | | d-1
💡 未來可能新增業務 | | 評估中的業務，不計入統計 | eval
  夜間星空導覽 | | 需評估人力與安全 | $200000
`,
    },
    {
      id: 'eng', group: 'work', icon: '🏗️', name: '工務科',
      desc: '新建整建工程、設施維護、工程品質與安全、建築審查、水土保持',
      people: [
        { code: 'K', name: '鄭明哲', title: '科長' },
        { code: 'A', name: '謝宗翰', title: '技正' },
        { code: 'B', name: '周俊傑', title: '技士' },
        { code: 'C', name: '洪婉如', title: '技士' },
        { code: 'D', name: '曾士賢', title: '工程員' },
        { code: 'E', name: '廖雅雯', title: '約僱人員', status: '約僱' },
      ],
      sources: SOURCES,
      tree: `
🏗️ 新建及整建工程
  遊客中心整建工程 | A | 耐震補強、展示空間更新 | key,B18000000,src:施政預算
    委託設計監造 | A | | $1350000,done
    工程施工 | A,D | 預定進度 45%，實際 42% | $15800000,doing,d+150
    竣工驗收 | A | | d+170
  步道改善工程 | B | 全長 2.4 公里，木棧道更新 | B3000000,src:補助款
    規劃設計 | B | | $260000,done
    施工 | B,D | 追加護欄 | $2950000,doing,d+40
  停車場鋪面改善 | C | 透水鋪面 1,800 平方公尺 | $1200000,d+90
🛠️ 設施維護管理
  步道及設施維護開口契約 | D | 全年度叫修 | $2400000,doing
  公廁清潔維護 | E | 12 座，每日 2 次 | $1800000,doing
  颱風災後搶修 | B | 邊坡坍方、護欄損壞 | key,$650000,doing,d-3
  機電設備保養 | C | 發電機、消防、抽水設備 | $420000,d+20
🚧 工程品質與安全
  工程施工查核 | A | 配合工程會查核小組 | key,d+5
  品管自主檢查 | C | 每月抽查 | doing
  職業安全衛生巡查 | D | 每週巡查、缺失改善 | doing
📐 審查業務
  建築許可審查 | C | 收件 15 日內審結 | doing
  開發案及環評審查 | C | 補正資料已逾期 | d-2
🌳 水土保持與植栽
  邊坡穩定監測 | B | 雨季前後各一次 | $300000,d+12
  植栽養護 | E | 修剪、補植 | $350000,doing
`,
    },
    {
      id: 'mgmt', group: 'work', icon: '🛡️', name: '管理科',
      desc: '入園許可、巡查與違規查處、安全與災害防救、總務與財產、文書檔案',
      people: [
        { code: 'K', name: '羅文彬', title: '科長' },
        { code: 'A', name: '簡志豪', title: '技士' },
        { code: 'B', name: '徐佳蓉', title: '技士' },
        { code: 'C', name: '何俊宏', title: '技佐' },
        { code: 'D', name: '賴美玲', title: '約僱人員', status: '約僱' },
        { code: 'E', name: '江宗霖', title: '巡查員', status: '臨時' },
      ],
      sources: SOURCES,
      tree: `
🎫 入園與使用許可
  生態保護區入園申請 | A | 線上審核、名額控管 | doing
  攝影及活動使用許可 | A | 申請審查、收費 | doing
  商業行為許可與管理 | B | 攤商、導覽業者登記 | d+30
🚨 巡查與違規查處
  園區例行巡查 | E,A | 每日兩班巡查、紀錄上傳 | doing
  違規案件查處 | A | 開罰、陳述意見、移送 | key,doing
  違建及占用處理 | B | 現勘、限期改善 | d-5
  非法狩獵與採集防制 | E | 聯合警察隊稽查 | $80000,d+4
🧯 安全與災害防救
  災害應變演練 | C | 年度兵棋推演及實兵演練 | $120000,d+18
  颱風豪雨防救 | C | 封園決策、通報 | doing
  山難搜救協調 | C | 與消防、警察聯繫窗口 | todo
  救護器材購置 | C | AED、擔架 | $280000,B250000,d+25
🏢 總務與財產
  辦公廳舍維護 | D | | $500000,doing
  公務車輛管理 | D | 6 輛車保養、油料 | $360000,doing
  財產盤點 | D | 年度盤點、報廢 | key,d+8
  年度採購案彙整 | B | 採購計畫、上網公告 | doing
📁 文書與檔案
  公文收發與時效管制 | D | 逾期公文每週提醒 | doing
  檔案清查與銷毀 | D | | d+60
`,
    },

    // ================= 生活範本 =================
    {
      id: 'family', group: 'life', icon: '🏠', name: '家庭年度計畫',
      desc: '家務分工、固定開支、孩子教育、家庭活動、全家健康',
      people: [
        { code: 'A', name: '爸爸', title: '' },
        { code: 'B', name: '媽媽', title: '' },
        { code: 'C', name: '小明', title: '國中' },
        { code: 'D', name: '小華', title: '國小' },
      ],
      sources: ['家用帳戶', '爸爸薪資', '媽媽薪資'],
      tree: `
🧹 家務分工
  每週大掃除 | A,C | 週六上午，客廳、浴室 | doing
  洗衣與晾衣 | B,D | 每 2 天一次 | doing
  倒垃圾與資源回收 | C | 週一、三、五 | doing
  採買日用品 | B | 每週日 | $42000,doing
💰 固定開支（全年）
  房貸 | A | 每月 2.5 萬 | $300000,src:爸爸薪資
  水電瓦斯網路 | B | | $48000,src:家用帳戶
  保險費 | A | 全家壽險、醫療險 | $96000,d+20
  汽車稅金與保養 | A | 牌照稅、燃料費、定保 | $32000,d+40
📚 孩子教育
  小明補習費 | B | 英文、數學 | $72000,src:媽媽薪資
  小華才藝課 | B | 鋼琴、游泳 | $54000,src:媽媽薪資
  會考準備 | C | 模擬考、讀書計畫 | key,doing,d+150
  註冊與學雜費 | B | | $12000,d+60
🏖️ 家庭活動
  暑假家庭旅遊 | A,B | 花蓮三天兩夜 | B40000,src:家用帳戶
    訂住宿 | B | | $16000,done
    租車與油資 | A | | $6000,d+30
    餐飲與門票 | B | | $14000
  爺爺奶奶生日聚餐 | A | 先訂餐廳 | $8000,d+6
❤️ 全家健康
  全家健康檢查 | B | 預約醫院 | $15000,d+45
  牙齒定期檢查 | B | 每半年一次 | d-2
  每週運動 | A,C | 週日騎腳踏車 | doing
`,
    },
    {
      id: 'travel', group: 'life', icon: '✈️', name: '東京自由行 5 天 4 夜',
      desc: '行前準備、每日行程、當地花費預算、行李清單',
      people: [
        { code: 'A', name: '我', title: '' },
        { code: 'B', name: '旅伴', title: '' },
      ],
      sources: ['旅遊基金', '信用卡'],
      tree: `
🧳 行前準備
  護照效期確認 | A | 效期需 6 個月以上 | done
  訂機票 | A | 桃園－成田來回 2 人 | $28000,done,src:信用卡
  訂住宿 | B | 新宿 4 晚 | $32000,done,src:信用卡
  網卡與旅平險 | A | eSIM、旅平險、不便險 | $3200,d+5
  換日幣 | B | 先換 8 萬日圓，比較匯率 | d-1
  Visit Japan Web 登錄 | A | 入境與海關資料 | key,d+20
🗾 每日行程
  Day 1 抵達與新宿 | A,B | 成田特快、都廳展望台 | d+25
  Day 2 淺草與晴空塔 | A,B | 雷門、隅田川散步 | d+26
  Day 3 鎌倉一日遊 | A,B | 江之電一日券、鎌倉大佛 | d+27
  Day 4 澀谷與原宿 | A,B | 明治神宮、購物 | d+28
  Day 5 返程 | A,B | 早上退房、成田機場 | d+29
💴 當地花費 | | 抓 5 萬元，超過就要省一點 | B50000,src:旅遊基金
  交通（Suica、特快） | A | | $12000
  餐飲 | B | 一天約 4,000 元 | $20000
  門票與體驗 | A | 晴空塔、和服體驗 | $6000
  購物與伴手禮 | B | | $15000
🎒 行李清單
  證件與錢包 | A | 護照、信用卡、日幣 | todo
  衣物 | B | 5 天份、薄外套、好走的鞋 | todo
  電子用品 | A | 充電器、行動電源 | todo
  藥品 | B | 常備藥、暈車藥 | todo
`,
    },
    {
      id: 'move', group: 'life', icon: '📦', name: '搬家與裝修',
      desc: '新居準備、裝修工程與預算、搬家、地址變更',
      people: [
        { code: 'A', name: '我', title: '' },
        { code: 'B', name: '另一半', title: '' },
      ],
      sources: ['自備款', '裝修貸款'],
      tree: `
🏠 新居準備
  簽約與交屋 | A | | done
  屋況檢查 | A,B | 漏水、壁癌、電路 | done
  裝修貸款申請 | A | 準備財力證明 | doing,d+7
🔨 裝修工程 | | 預算 60 萬 | B600000,src:裝修貸款
  拆除與水電 | A | 全室換新電線 | $120000,done
  油漆 | B | 全室乳膠漆 | $65000,doing,d+10
  系統櫃 | B | 衣櫃、廚具、電視櫃 | $280000,d+25
  地板 | A | 超耐磨木地板 22 坪 | $110000,d+18
  燈具與窗簾 | B | | $45000,d+30
🚚 搬家
  搬家公司估價 | A | 比價 3 家 | done
  打包與斷捨離 | B | 二手拍賣、回收 | doing
  搬家當天 | A,B | 上午 8 點開始 | key,$12000,d+35,src:自備款
📮 地址變更
  網路移機 | B | 提前預約 | $1000,d+33
  水電瓦斯過戶 | A | | d+36
  戶籍遷入 | A | 戶政事務所 | d+40
  銀行與信用卡地址 | B | | d+45
`,
    },
    {
      id: 'goals', group: 'life', icon: '🎯', name: '我的年度目標',
      desc: '健康、學習、理財、生活與人際，把目標拆成可執行的小事',
      people: [{ code: 'A', name: '我', title: '' }],
      sources: ['薪資', '年終獎金'],
      tree: `
💪 健康
  每週運動 3 次 | A | 慢跑、重訓 | doing
  年度健康檢查 | A | 公司補助一半 | $6000,d-3
  體重減 5 公斤 | A | 目前已減 2 公斤 | doing
📖 學習
  多益 800 分 | A | 每天 30 分鐘 | key,doing
    報名考試 | A | 報名截止前完成 | $1800,d+6
    模擬測驗 | A | 每月一次 | doing
    正式應試 | A | | d+120
  線上課程：資料分析 | A | 每週 2 堂 | $3600,doing
  每月讀一本書 | A | | doing
💵 理財
  緊急預備金 6 個月 | A | 每月存 1 萬 | doing
  定期定額投資 | A | 每月 5,000 元 | $60000,doing,src:薪資
  記帳習慣 | A | 每天睡前 3 分鐘 | doing
🌱 生活與人際
  每月與家人聚餐 | A | | $12000,doing
  年度旅行一次 | A | | $40000,d+150,src:年終獎金
  學一項新興趣 | A | 烏克麗麗，先評估時間 | $5000,eval
`,
    },
  ];

  function parse(text) {
    const out = [];
    const stack = [{ depth: -1, children: out }];
    text.split('\n').forEach((line) => {
      if (!line.trim()) return;
      const depth = Math.floor((line.match(/^ */)[0].length) / 2);
      const parts = line.trim().split('|').map((s) => s.trim());
      let name = parts[0];
      let icon = '';
      const m = name.match(/^(\p{Extended_Pictographic}️?)\s+(.*)$/u);
      if (m) { icon = m[1]; name = m[2]; }
      const item = {
        name, icon,
        people: parts[1] ? parts[1].split(',').map((s) => s.trim()).filter(Boolean) : [],
        desc: parts[2] || '',
        key: false, status: '', cost: 0, budget: 0, spent: 0, due: null, source: '',
        children: [],
      };
      (parts[3] || '').split(',').map((s) => s.trim()).filter(Boolean).forEach((f) => {
        let r;
        if (f === 'key') item.key = true;
        else if (['eval', 'todo', 'doing', 'done'].includes(f)) item.status = f;
        else if ((r = f.match(/^\$(\d+)$/))) item.cost = +r[1];
        else if ((r = f.match(/^B(\d+)$/))) item.budget = +r[1];
        else if ((r = f.match(/^S(\d+)$/))) item.spent = +r[1];
        else if ((r = f.match(/^d([+-]\d+)$/))) item.due = +r[1];
        else if ((r = f.match(/^src:(.+)$/))) item.source = r[1];
      });
      while (stack[stack.length - 1].depth >= depth) stack.pop();
      stack[stack.length - 1].children.push(item);
      stack.push({ depth, children: item.children });
    });
    return out;
  }

  const list = LIST.map((t) => Object.assign({}, t, { items: parse(t.tree) }));
  // 引導建立時可點選的常用業務類別（取自工作範本）
  const presets = [];
  list.filter((t) => t.group === 'work').forEach((t) => t.items.forEach((c) => {
    if (c.status !== 'eval' && !presets.some((x) => x.name === c.name)) presets.push({ name: c.name, icon: c.icon });
  }));
  return { SOURCES, list, presets };
})();
