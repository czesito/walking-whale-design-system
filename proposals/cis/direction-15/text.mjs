import {page} from "./view.mjs";
import {read,logic} from "./model.mjs";
process.stdout.write(page+"\n"+logic+"\n"+read("interact.js"));
