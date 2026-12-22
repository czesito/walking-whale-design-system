import "./home.mjs";
if(!process.argv.includes("--site")){
 await import("./tape.mjs");
 await import("./review.mjs");
}
