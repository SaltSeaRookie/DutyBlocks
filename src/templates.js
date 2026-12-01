// 範本：科長角度（遊憩科業務總覽）與承辦人角度（我的工作清單）
// 文字格式：每行一塊積木，用兩個空白表示一層縮排。
//   名稱 | 承辦人代號(逗號分隔，第一位為主辦) | 內容說明 | 旗標
//   旗標：key=重點、eval=評估中、icon=emoji
window.DB_TEMPLATES = (function () {
  const PEOPLE = [
    { name: '科長', title: '科長', status: '正式' },
    { name: '承辦人A', title: '技士', status: '正式' },
    { name: '承辦人B', title: '技士', status: '正式' },
    { name: '承辦人C', title: '技佐', status: '正式' },
    { name: '承辦人D', title: '技佐', status: '正式' },
    { name: '承辦人E', title: '技士', status: '正式' },
    { name: '承辦人F', title: '助理', status: '約僱' },
  ];
  const SOURCES = ['施政預算', '補助款', '其他基金'];

  const CHIEF = `
🎪 遊憩活動規劃及執行
  年度活動計畫 | A | 活動行事曆、經費概算
  委外活動案 | A | 招標、評選、履約督導、核銷
  自辦活動 | B,C | 場地交通申請、宣傳報名、保險、現場執行
📚 出版品及宣傳資料製作
  年度出版計畫 | C
  摺頁、地圖、導覽手冊製作案 | C | 設計採購、校稿、印製驗收
  電子出版品上架 | D | GPN 申請、政府出版品資訊網
  出版品寄送與庫存 | D
🪧 遊憩解說設施規劃設計
  解說牌誌盤點與維護 | E | 定期巡檢、損壞修繕
  解說設施新設計畫 | E | 委託設計、審查、發包、驗收
  多語與無障礙改善 | E
📊 遊客滿意度調查
  年度遊客滿意度調查委託案 | D | 問卷審查、現場調查督導、報告審查
  改善事項追蹤 | D | 分送各科、列管回報
🎓 解說人員培訓管理
  解說志工招募與培訓 | B | 招募、課程、結訓考核
  志工排班與服勤管理 | B | 排班、服勤時數、保險
  考核獎勵與在職訓練 | B
🗂️ 綜合業務
  科內經費控管 | A
  小額採購及公文遞送 | F
  科內大事紀彙整 | F
📝 其他填報
  每季業務報表填報 | C | 期限前完成 | key
  上級交辦之定期填報 | D
💡 未來可能新增業務 | | 評估中的業務先列在這裡，不指派承辦人、不計入統計 | eval
`;

  const STAFF = `
🎪 遊憩活動規劃及執行
  年度活動計畫
    活動行事曆簽核
    經費概算提報
  委外活動案 | | | key
    需求規劃與預算簽核
    招標公告與評選會議
    契約簽訂
    期中履約督導
    期末驗收
    核銷付款
🗂️ 綜合業務
  科內經費控管
    每月執行率彙整
    預算保留或流用簽辦
🤝 協辦事項
  每季業務報表（主辦：承辦人C） | | 提供活動辦理資料
⚡ 臨時交辦 | | 長官交辦事項放這裡，隨時新增，完成後收合
`;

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
        flags: (parts[3] || '').split(',').map((s) => s.trim()),
        children: [],
      };
      while (stack[stack.length - 1].depth >= depth) stack.pop();
      stack[stack.length - 1].children.push(item);
      stack.push({ depth, children: item.children });
    });
    return out;
  }

  return { PEOPLE, SOURCES, chief: parse(CHIEF), staff: parse(STAFF) };
})();
