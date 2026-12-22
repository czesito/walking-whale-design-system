import "./home.mjs";
if(!process.argv.includes("--site")){
 await import("./room.mjs");
 if(!process.argv.includes("--room"))await import("./review.mjs");
}
