import {poses,details} from "./drawings.mjs";

// The counts below refer to the separate shapes along the spine and ribcage,
// excluding the teeth cut into the continuous scroll of the tail.
export const stances={
 k0b:["踏地","Footfall","沿用原來的平顎、小步和圓尾。前腳收在胸口下面，鯨嘴到尾尖之間留了一大片白。"],
 b13:["微俯","Half stride","頭比 K0B 低 4.5 度，前腳往前伸約半步，尾圈稍微放寬。原稿的安定感還在，視線開始往前走。"],
 b02:["俯行","Looking down","下顎朝前腳靠近，前腳跨出去，後腳往後收。捲尾和 K0B 相同。"],
 b04:["跨步","Long stride","保留 K0B 的平顎，把腳和尾巴都往前伸。這是上輪自配 M0111 的姿勢，搭配 D09 就是完整的 M0111。"],
 b14:["舒尾","Open curl","頭和腳都跟 B13 相同，只把尾圈換成 M0111 的長尾。腳底到尾尖之間多了一段空白。"],
 b15:["俯展","Long curl","把 B02 的俯行和 M0111 的長尾合在一起。跟 B02 疊看時，只有尾圈移動。"]
};
export const counts={
 d13:[13,8,"原刻","Original","保留 K0B 的脊椎和肋骨。肋骨從頭往尾逐根縮短，放大時最接近主標誌的細節。"],
 d10:[10,6,"疏刻","Recut","重新排過主標誌的骨形。每一節都有自己的凹口，背上多出一點留白，肋骨仍有粗細變化。"],
 d09:[9,6,"疏骨","Open joints","沿用 M0111 的九節背脊與六根肋骨。椎節較方，肋骨末端收尖。"],
 d08:[8,5,"八節","Eight joints","只借 B07 的八節和五根肋骨，改用主標誌裡有凹口的骨形。頭、腳和尾巴都沿用所選的姿勢。"]
};
export const aliases={"k0b-d13":"K0B 原稿","b02-d13":"B02 原稿","b04-d09":"M0111 原稿","b04-d13":"B04 原稿"};
export const catalog={poses,details,stances,counts,aliases};
export const suggested=[
 ["k0b-d13","b13-d10","原稿與微俯"],
 ["k0b-d13","k0b-d08","同一姿勢，十三節與八節"],
 ["b13-d10","b13-d08","微俯，十節與八節"],
 ["b02-d13","b02-d08","俯行，十三節與八節"],
 ["b02-d13","b15-d13","只換 B02 的尾圈"],
 ["b04-d09","b15-d09","只換 M0111 的頭骨"]
];
