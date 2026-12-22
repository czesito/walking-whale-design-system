import {path as p,group as g,exactW,current} from "./drawing.mjs";

// SL1 starts with the same outlined letter as K4. A lower landing,
// a cut through the stroke, and an actual rib test different readings of /.
const shoulder=p("M2 17H15.5Q14.9 20.2 17 26L28.5 67.65L40.5 25H43L57.4 67.65L72.4 24Q74 20 72.8 17H82Q79 21 76.7 27L56.6 83H53L39.3 41L27.4 83H23.8L7 27Q5 21 2 17Z");
const tooth=(x,y,a,s)=>g(`translate(${x} ${y}) rotate(${a}) scale(${s}) translate(-497 -42)`,current(22));
const display={
 sl1:exactW(2,21,72,58)+p("M59.25 89L89.5 11H96L65.9 89Z"),
 sl2:shoulder+p("M65 83L89 17H98L74 83Z"),
 sl3:g("translate(1.5 -5)",shoulder+p("M57.8 99L81 35.3H91.4L68 99Z")),
 sl4:p("M2 18H19Q18 21 20 27.4L31 64.6L42.4 28H45.1L59.5 66L73.5 25.5Q75 21 73.4 18H83Q79.8 22 77 29.6L58.8 82H54.25L40.6 45L29 82H24.5L7 29Q5 22 2 18Z",
   "M71.5 68.5L92 9H98L77.7 68.5Z"),
 sl5:shoulder+p("M60 92L75.1 51L81 56L68.5 92Z","M77.7 44.7L90.8 9H98L83.5 49.5Z"),
 sl6:p("M2 17H18Q17 20 19 26L31 67L43 25H45.6L59.7 65L75.6 21L94.9 10L69 83H53L40.5 42L29 83H25L8 30Q5 20 2 17Z M60 80L64 80L86 20L81.5 22Z"),
 sl7:exactW(2,19,78,62)+p("M60 90C68.4 69 83.9 19.4 91 10H98Q91 21 85.9 38L76 70Q70 84 60 90Z"),
 sl8:g("translate(1.5 0)",p("M2 19H15Q14 22.4 15.5 27L26.2 66L37.6 28H40L53 66L67.3 24Q68.3 21.55 67.2 19H76Q72 24 70.5 30L52 81H49L36.2 43L25.7 81H22.2L6.6 30Q4.5 23 2 19Z")+
    g("translate(85 10) rotate(20) scale(.13 .308) translate(-483 -76)",current(2))),
 sl9:shoulder+p("M62 88L80 40L87.3 42L70 88Z")+tooth(86.65,34.6,-82,.151)+tooth(91.15,23.6,-70,.131)+p("M92.9 17Q94.45 12.5 98.35 11L96.2 18.6Z")
};
// Medium redraw. Strengthen the rising stem, but keep the separation.
const stem=p("M2 17H16Q15 20 17 26L29 64L40.5 25H44L57 64L70.5 24Q71.75 20 70.5 17H81Q77 22 75 28L56.7 83H52.5L39 43.5L27.3 83H23L7 28Q5 21 2 17Z");
const narrow=p("M2 20H16Q15 23.4 17 29L27 63L37.7 28H41L53 63L65 27Q66 23.6 65 20H76Q72.3 24.4 70.5 30.3L52.4 80H48.3L35.9 46L25.3 80H21L6.1 29Q4 23 2 20Z");
const proof={
 sl1:g("scale(.966 1)",narrow)+p("M59.3 90L88.5 10H96.2L66.5 90Z"),
 sl2:stem+p("M64 83L88 17H98L74 83Z"),
 sl3:g("translate(1 -5)",stem)+p("M58 94L82 30H93L69 94Z"),
 sl4:g("translate(0 2)",stem)+p("M70.7 69L91 9H98L78.4 69Z"),
 sl5:stem+p("M59.5 92L75 51.5L82 57L68.5 92Z","M78 44.4L90.7 9H98L84 49.5Z"),
 sl6:p("M2 17H18Q17 20 19 26L31 65L43 25H46L59 62L74 21L96 10L69.7 84H52L40.2 44L28.8 84H24L7.5 29Q5 20 2 17Z M59.5 79.5H65L86.7 20L80.3 23Z"),
 sl7:narrow+p("M59 91C67.4 70 83 19.4 90 10H98Q91 22 86 39L76 70Q69 86 59 91Z"),
 sl8:narrow+p("M85 11Q97 8 94 25Q90 41 85 49L83 48L84 53C79 67 70 79 56.65 88Q71 63 80 37Q86 20 85 11Z"),
 sl9:stem+p("M61 88L78 42L87.3 45L70 88Z","M80.3 37L83.7 28.2L92.1 30.6L91 34L92 36L89 40.2Z","M85.8 24Q90.8 13.5 98 10L94.1 26.5Z")
};
// Small masters are drawn on the 16-unit grid, including the slash.
const small="M.4 3H2.5L4.3 9.86L5.93 4.23H6.84L8.69 10L10.78 3H12.47L8.95 13H7.93L5.9 7.4L4.14 13H3.28Z";
const short="M.4 3H2.65L4.27 9.83L5.9 4.45H6.61L8.4 9.87L10.39 3H11.99L8.8 13H7.72L5.82 7.8L4.23 13H3.17Z";
const micro={
 sl1:p(short,"M9.52 14.5L14.01 1.5H15.56L11.1 14.5Z"),
 sl2:p(small,"M10.29 13L13.9 3H15.67L12.04 13Z"),
 sl3:g("translate(.2 -1)",p(small,"M9.26 16L13.05 5.85H14.94L11.15 16Z")),
 sl4:g("translate(0 .52)",p(small))+p("M11.06 11L14.14 1.52H15.71L12.67 11Z"),
 sl5:p(small,"M9.55 14.73L11.79 8.3L13.13 9.13L11.18 14.73Z","M12.36 7L14.3 1.27H15.68L13.67 7.82Z"),
 sl6:p("M.4 2.7H2.8L4.81 9.58L6.3 4H7.3L9.4 9.22L11.9 3.2L15.7 1.42L11.48 13.6H8.02L6.22 7.24L4.36 13.6H3.3Z M9.17 12.42H10.36L13.32 3.8L12.14 4.3Z"),
 sl7:p(short,"M9.55 14.6L13.83 1.75H15.65L12.55 11.5Q11.75 13.45 9.55 14.6Z"),
 sl8:p(short,"M13.6 1.68Q16.84 1.25 14.9 6.31Q13.14 11.8 9 14.6Q13.1 6.6 13.6 1.68Z"),
 sl9:p(small,"M9.68 14.25L12.34 6.76L13.94 7.38L11.38 14.25Z","M12.93 5.36Q13.49 2.25 15.7 1.45L14.59 5.98Z")
};
export const slash=Object.fromEntries(Object.keys(display).map(id=>[id,n=>n===64?display[id]:n===32?proof[id]:g("scale(6.25)",micro[id])]));
