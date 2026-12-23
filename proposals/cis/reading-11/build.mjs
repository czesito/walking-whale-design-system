import {renderHome11} from "./home.mjs";
renderHome11();
if(!process.argv.includes("--site")){
 await import("./fieldbook.mjs");
 if(!process.argv.includes("--book"))await import("./review.mjs");
}
