import {assemble,system} from "../system-08/common.mjs";
import {book,behavior} from "./book.mjs";
const body=`<a class="ww-skip-link" href="#main">Skip to main content</a>
<main id="main" tabindex="-1">${book}</main>
<script>${system}</script>
<script>
(()=>{
${behavior()}
document.fonts.ready.then(()=>{document.body.dataset.ready="true";journal.refresh();});
})();
</script>`;
assemble("One place left · Walking Whale",body,"ww-fieldwork ww-controls ww-book-page","ww-cis-fieldbook-11.html");
