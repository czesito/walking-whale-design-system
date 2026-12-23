import {renderHome,renderLab} from "./home.mjs";
import {model} from "./model.mjs";
import {render} from "./edition.mjs";
import "./handbook.mjs";
if(!process.argv.includes("--review")){
 renderHome();
 renderLab();
 render(model.picks);
}
if(!process.argv.includes("--edition"))await import("./review.mjs");
