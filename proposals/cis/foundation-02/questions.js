// Reviewing an alternative never changes the master. No preview is a vote.
const items = [
  {
    id: "direction", name: "標誌與標題", title: "和新標題放在一起，您偏好哪種搭配？",
    lead: "A 是定稿。B 只把字標換成 Marcellus。兩張的鯨骨、字高、總寬和下方標題都相同。",
    options: [
      ["keep", "A　保留定稿字標", "Marcellus 用在標題，保留兩個交叉的 W。"],
      ["trial", "B　想再修這款字標", "喜歡 Marcellus 放進標誌的效果，先看精修稿。"],
      ["setting", "保留 A，調整標題排法", "標題繼續用 Marcellus，再試大小或間距。"],
      ["other", "有別的想法", "可寫在備註裡。"],
      ["unknown", "還沒決定", ""]
    ]
  },
  {
    id: "focus", name: "再校一處", title: "下一張最想看哪處差別？",
    lead: "只選一處，其他條件保持相同。",
    after: ["direction"],
    skip: has => has("direction", "keep"),
    omit: (id, has) => (has("direction", "trial") && ["distance","size"].includes(id)) ||
      (has("direction", "setting") && ["cross","spacing"].includes(id)),
    options: [
      ["cross", "兩個 W 的交叉", "想看 B 的字標改用交叉的 W。"],
      ["spacing", "字標的疏密", "沿用 B 的 W，著重調整字距和兩個字之間的空白。"],
      ["distance", "標誌和標題的距離", "保留 A，在標誌安全距離之外多留一段空白。"],
      ["size", "標題和標誌的大小比例", "保留 A，只比較兩種標題字級。"],
      ["other", "另有想看的地方", "可寫在備註裡。"],
      ["unknown", "還沒決定", ""]
    ]
  }
];
