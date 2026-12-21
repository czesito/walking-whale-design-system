// Editorial summaries of the public portfolio. The last paragraph on each
// page is a design question, separate from the scope of the work.
export const work = [
  {
    slug:"ee-source", name:"EE Source", field:"Electronics", art:"chip",
    object:"Silicon", caption:"An open circuit package", anchor:[605,368,330,151,38], alt:"A cutaway drawing of a chip with fine wires leading to its central die.",
    title:"From part number to inquiry",
    short:"A buyer finds a component. Can the supplier tell which one, how many are available and what the buyer needs?",
    intro:"An electronic parts catalog brings product discovery, stock and customer inquiries into one place.",
    human:"A small suffix in a part number can matter as much as the rest of the code. In a catalog full of similar components, a buyer and a supplier need to know that they are looking at the same thing.",
    system:"Our work for EE Source covers a business-to-business catalog, inventory tracking and inquiry management. Search engine optimization helps buyers find parts through the public site.",
    question:"If a buyer starts with a part number and a supplier opens the inquiry the next morning, what information should travel with it?",
    scope:["Parts catalog","Inventory","Inquiries","Search visibility"]
  },
  {
    slug:"tisdc", name:"TISDC 2026", field:"Design", art:"paper",
    object:"Pleats", caption:"A folded paper study", anchor:[512,373,286,154,38], alt:"A pleated paper form that twists in a continuous loop.",
    title:"A closer look at a design entry",
    short:"A student submits a piece of design. What should the people reviewing it look at more closely?",
    intro:"Screening for AI-generated material and potentially harmful content in student design submissions.",
    human:"When a student sends in a design, people will look at it for different reasons. Someone checking the submission has a different question from someone considering the idea behind it.",
    system:"For the 2026 Taiwan International Student Design Competition, our work covers two kinds of screening. One looks for signs of AI generation. The other checks for potentially harmful material.",
    question:"When a system flags something for closer inspection, what would a reviewer need to see to make an informed judgment?",
    scope:["Design submissions","AI detection","Content screening"]
  },
  {
    slug:"wucheng-tang", name:"Wucheng Tang", field:"Heritage", art:"register",
    object:"Stitch", caption:"A thread-bound register", anchor:[361,455,255,710,36], alt:"An indigo thread-bound register with a lifting cover and unprinted leaves.",
    title:"How a family finds its way home",
    short:"A name on a family tree can lead to a place, a journey and a gathering. How can one record hold all three?",
    intro:"A digital ancestral hall connects generations of family history with the life of a clan association today.",
    human:"A family tree can tell you who came before you. A map answers another question about the same person. Where did they live, and where did the family go next?",
    system:"The Wucheng Tang Digital Ancestral Hall brings together genealogical records, printable family trees, a map and a timeline of migration. A member directory and a calendar of ceremonies connect the archive to the present.",
    question:"What would you put on a printed family tree so that a younger relative could bring it to a gathering and start a conversation?",
    scope:["Family records","Printable charts","Migration map","Community events"]
  }
];
const num = n => String(n).padStart(2,"0");
const arrow = text => `<span>${text}</span> {{right}}`;
function illustration(item, index) {
  const [x,y,elbow,base,end]=item.anchor;
  return `<figure class="ww-figure ww-folio__plate">
    <div class="ww-folio__print">
      <img width="1536" height="1024" src="{{art-${item.art}}}" alt="${item.alt}">
      <svg class="ww-annot ww-folio__leaders" viewBox="0 0 1200 800" role="img">
        <title>Detail · ${item.object}</title>
        <g class="ww-annot__item">
          <path class="ww-folio__halo" d="M${x} ${y}L${elbow} ${base}H${end}" pathLength="1"/>
          <path class="ww-annot__line" d="M${x} ${y}L${elbow} ${base}H${end}" pathLength="1"/>
          <circle class="ww-annot__dot" cx="${x}" cy="${y}" r="10"/>
          <text x="${end}" y="${base-23}">${item.object}</text>
        </g>
      </svg>
    </div>
    <figcaption class="ww-figure__caption"><span class="ww-figure__no">Fig. ${num(index+1)}</span><span>${item.caption} · AI illustration</span></figcaption>
  </figure>`;
}
export function group() {
  return `<section class="ww-folio__band ww-folio__collection" id="work" aria-labelledby="selected">
  <div class="ww-folio__wrap">
    <div class="ww-folio__bar">
      <h2 class="ww-folio__heading" id="selected">Selected work</h2>
      <div class="ww-folio__browse" data-viewer hidden>
        <span class="ww-index"><span class="ww-layers" aria-hidden="true"><i class="is-current"></i><i></i><i></i></span><span class="ww-index__count">01 / 03</span></span>
        <button type="button" class="ww-btn ww-btn--secondary ww-btn--icon" data-dir="-1" aria-label="Previous project">{{left}}</button>
        <button type="button" class="ww-btn ww-btn--secondary ww-btn--icon" data-dir="1" aria-label="Next project">{{right}}</button>
      </div>
    </div>
    <div class="ww-folio__picks" data-picker role="group" aria-label="Choose a project" hidden>
      ${work.map((item,i) => `<button type="button" aria-pressed="${i===0}" aria-controls="preview-${item.slug}"><span>${num(i+1)}</span>${item.field}</button>`).join("\n      ")}
    </div>
    <div class="ww-folio__binder" aria-live="polite" aria-atomic="true">
    ${work.map((item,i) => `<article class="ww-folio__sheet" id="preview-${item.slug}" data-project="${item.slug}" aria-labelledby="client-${i}">
      ${illustration(item,i)}
      <div class="ww-folio__abstract">
        <p class="ww-kicker"><span class="ww-kicker__no">No. ${num(i+1)}</span>${item.field}</p>
        <h3 id="client-${i}">${item.name}</h3>
        <p class="ww-folio__premise">${item.short}</p>
        <p class="ww-folio__synopsis">${item.intro}</p>
        <a class="ww-folio__link" href="#${item.slug}" aria-label="Read the case · ${item.name}">${arrow("Read the case")}</a>
      </div>
    </article>`).join("\n    ")}
    </div>
  </div>
</section>`;
}
export function stories() {
  return work.map((item,i) => {
    const next=work[(i+1)%work.length];
    return `<article class="ww-folio__story" id="${item.slug}" data-story data-title="${item.name}" aria-labelledby="title-${item.slug}">
  <div class="ww-folio__wrap">
    <header class="ww-folio__storytop">
      <div class="ww-folio__bar">
        <a class="ww-folio__back" href="#work">{{left}} Selected work</a>
        <span class="ww-kicker">${item.field} · ${num(i+1)} / ${num(work.length)}</span>
      </div>
      <div class="ww-folio__spread">
        <div>
          <p class="ww-kicker">${item.name}</p>
          <h1 class="ww-folio__heading" id="title-${item.slug}">${item.title}</h1>
          <hr class="ww-rule">
          <p class="ww-folio__standfirst">${item.intro}</p>
        </div>
        <div data-portrait="${item.slug}"></div>
      </div>
    </header>
    <div class="ww-folio__spread ww-folio__band">
      <aside class="ww-folio__scope" aria-label="Scope">
        <p class="ww-kicker">Project scope</p>
        <ul>${item.scope.map(s=>`<li>${s}</li>`).join("")}</ul>
      </aside>
      <div class="ww-folio__prose">
        <h2>The people involved</h2><p>${item.human}</p>
        <h2>What we worked on</h2><p>${item.system}</p>
        <aside class="ww-folio__question"><p class="ww-kicker">A question for the table</p><p>${item.question}</p></aside>
        <p class="ww-folio__source">Project scope from <a href="https://walking-whales.com/" target="_blank" rel="noopener noreferrer">Walking Whale’s public portfolio</a>.${i===1 ? ' See the <a href="https://www.tisdc.org/en/" target="_blank" rel="noopener noreferrer">competition website</a>.' : ''}</p>
      </div>
    </div>
    <nav class="ww-folio__bar ww-folio__end" aria-label="Continue reading">
      <a class="ww-folio__back" href="#work">{{left}} All work</a>
      <a class="ww-folio__link" href="#${next.slug}">${arrow("Next · "+next.name)}</a>
    </nav>
  </div>
</article>`;
  }).join("\n");
}
