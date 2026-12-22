import {anatomy,swimmers} from "./pool.mjs";
import {object} from "./objects.mjs";
import {portrait,monogram} from "./marine.mjs";
import {book,meeting} from "./notebook.mjs";
const prints={
 "services/01-class-in-layers":anatomy(),
 "services/02-admission":object(0),
 "services/03-workings":object(1),
 "services/04-recording":object(2),
 "process/01-meet":book(0),
 "process/02-understand":book(1),
 "process/03-shape":book(2),
 "process/04-two-accounts":meeting(),
 "examples/01-swimming":swimmers(),
 "examples/02-parts":object(3),
 "examples/03-screening":object(4)
};
["humpback","manta","nautilus"].forEach((k,i)=>{
 prints["portraits/"+k]=portrait(i);
 prints["initials/"+k]=monogram(i);
});
process.stdout.write(JSON.stringify(prints));
