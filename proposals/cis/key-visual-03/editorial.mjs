import {words} from "./model.mjs";
const {claim,descriptor,opening,duration,origin}=words;
const excerpt=(tag,s)=>`<div class="ww-stack ww-stack--xs"><span class="ww-plates__index">${tag}</span><p class="ww-prose" lang="en">${s}</p></div>`;
const proof={
 voice:`<details open><summary>為何從這個問題開始</summary>
 <div class="ww-stack ww-stack--sm">
  <p>一個人只花幾秒鐘做的判斷，可能練了十年。看見這段經驗，才知道什麼值得交給軟體，什麼應該讓人保有決定權。這是我從前幾次訪談聽見的走路鯨魚。</p>
  ${excerpt("P1　邀請對方示範",opening.know)}
  ${excerpt("P2　兩邊都沒料到的成果",opening.together)}
  <p>我建議初次見面用 P1。談到一個真實案例時，再用 P2 講清楚，哪件事讓雙方改了主意。</p>
 </div></details>
 <details><summary>為何用 Bespoke</summary><div class="ww-stack ww-stack--sm">
 ${excerpt("用在封面和公司介紹",descriptor)}
 <p>Custom 也可以指量身製作。Bespoke 更合這間小型事務所願意花時間理解一門專業的口氣。用一次就好，接下來讓人看見我們怎麼做。Customize 是動詞，適合用在產品裡，告訴使用者可以調整什麼。</p>
 <p>例如，一位餐廳領班知道哪兩桌不能一起放客，即使用餐時間並未重疊。先問他願不願意帶我們走一次現場，再一起決定系統該提醒誰。這是虛構例子。</p>
 </div></details>`,
 promise:`<div class="ww-stack ww-stack--sm">${excerpt("01　選擇夥伴",duration.intent)}${excerpt("02　上線之後",duration.stay)}${excerpt("03　逐案說定",duration.specific)}
 <p>我會選 01。這樣對方能知道我們看重長期合作。上線後要一起做什麼，留到雙方談清楚再承諾。</p></div>`,
 origin:`<div class="ww-stack ww-stack--sm">
 ${excerpt("01　取名那一刻",origin.name)}
 ${excerpt("02　後來的想像",origin.shore)}
 ${excerpt("03　給夥伴的邀請",origin.invitation)}
 <p>我建議一般介紹說到 02，長篇才接 03。自然史仍能啟發骨架和圖版。命名的由來只寫您記得的故事。</p>
 </div>`,
 pod:`<div class="ww-stack ww-stack--sm">${excerpt("對外稱呼","Our partners know things we could never learn from a brief.")}${excerpt("故事裡的寫法","A pod can begin with two people who keep showing up for each other.")}
 <p>我會把「鯨群」留給彼此熟悉的人。第一次見面說 partners，接著寫出我們願意一起承擔什麼。</p></div>`,
 principle:`<div class="ww-stack ww-stack--sm">${excerpt("對外的主張",claim)}${excerpt("工作時的提醒","Precision begins with listening.")}
 <p>我建議先讓對方示範一次，再把看見的判斷說回去，請他指出漏掉的例外。這樣「精準」可以落到第一次會議裡。</p></div>`,
 first:`<p>我會先試一條很短的路。有人帶著難題來，讀到一個和自己有關的選擇，判斷值不值得約我們談。遊玩、認識與找證據仍保留原來的順序。</p>`,
 evidence:`<div class="ww-stack ww-stack--sm"><p class="ww-plates__index">假想案例　·　非客戶紀錄</p>
 ${excerpt("An earlier decision","We thought the host needed a faster booking screen. She walked us through a Friday shift. What she needed was a warning before two large parties reached the kitchen at once.")}
 <p>我想找出這樣的轉折。它讓人知道夥伴帶進來的經驗，如何改變最後做出來的東西。</p></div>`,
 inquiry:`<div class="ww-stack ww-stack--sm">${excerpt("我會先試這個開頭","What do you find yourself checking by hand, even when the system says everything is fine?")}
 <p>一件事情就夠了。讓能回答的人先說得出口，再決定下一步需要多少資料。</p></div>`,
 returning:`<p>有人只來一次就能把資料轉給主管。也有人每天都要回來核對進度。後一種情境，會需要更直接的入口。</p>`,
 collab:`<div class="ww-stack ww-stack--sm">${excerpt("示例　·　虛構紀錄","The booking window stays open until 6 pm. Sam will try the change on Friday.")}<p>若這樣就夠了，一筆決定可以很短。需要看過程時，才往下找前後版本與依據。</p></div>`,
 outcome:`<p>一次就能帶走的結果，可能只需要預覽和下載。能持續編輯的工作，還要考慮版本、未完成、返回和交接。</p>`,
 reach:`<p>我會先確保公開內容容易讀。需要反覆操作的畫面，可以保留同一組字體、顏色、圖示和起線，另試比較緊的間距。</p>`,
 areas:`<div class="ww-stack ww-stack--sm"><p>舊稿依用途分成八組。每件都取自設計系統的英文範例，有些只截重點。要先看我的提案，可以直接跳到三組比較。</p><div class="ww-cluster"><button class="ww-btn ww-btn--secondary" data-visit="action" type="button">先看三組比較</button></div></div>`,
 reasons:`<p>也歡迎說說現在有什麼該留下來。例如，卡片的框可以拿掉，但熟悉的編號順序很重要。若想舉一個使用當下的例子，可以直接寫在備註。</p>`,
 next:`<div class="ww-stack ww-stack--sm"><p class="ww-plates__index">下一步建議　·　不會代填</p><div class="ww-stack ww-stack--sm" data-direction></div><p class="ww-plates__caption">整理完流程，才會依次畫元件、測操作與狀態、組成頁面。對話形象 C 留待客服的任務明確時再談。</p></div>`
};
export const detail=id=>proof[id]||"";
export const guidance={
 cover:"我會先留 F1。標誌給出名字，同一條起線上的短句告訴人我們做什麼，畫面還留得下手勢。",
 cut:"我偏好 L1。從眼前一筆開始，水面有時間靠近。L2 較早拉開空間，讀者會更快覺得自己在水裡。",
 paper:"我偏好 R1 留在互動作品裡。若接下來要讀長篇，讓內容回到熟悉的紙白，慢游可以縮到頁邊。",
 tested:"在圓點或引線上，可以直接往上、往下拉。從其他地方先橫拖也能推浪。手指直接往上滑就會下潛。",
 feel:"定位靠手，起伏交給水。停住指標後仍有一個緩慢的大動作。若想只測位置，按暫停即可。",
 arrival:"我會讓封面只留名字和業務。理念的第一句落在下一段。服務和案例也可以直接從下方跳過去。",
 action:"我會在邀請聯絡或確認送出時用 A1，文章裡的延伸閱讀用 A2。深藍先給一頁裡最重要的動作。",
 entry:"平常我選 B2。連續的服務目錄只要一條讀下去的起線。單張能被抽出來轉寄的資料才需要 B1 的邊界。",
 input:"我會先保留 C1。完整的輸入範圍容易找到。C2 值得拿到很短的初談頁上，再看大家能不能一眼認出來。"
};
