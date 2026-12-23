// Illustrative data stays local. This example never makes a reservation or sends a message.
((parts) => {
  "use strict";
  function makeEdition(choices) {
    const root = document.getElementById("fieldbook"),
      records = [
        {
          id: "case",
          title: "One place left",
          line: "Can the desk offer the last place while two other swimmers are deciding?",
          tags: ["Bookings", "Operations"],
          body: "Three of the 24 places look open. Two are already on hold. Follow one call through the class list and try the decision yourself.",
          ask: "Who can release a place that someone else has promised?",
          j: 0,
          heading: "Class list",
          options: ["17:00", "18:00"],
          results: ["One place left", "Class full"],
          scopeText:
            "A club connects its class schedule with membership and facility records. The front desk needs to see which class can take another swimmer.",
          number: "01",
          kind: "Case study",
          company: "Swimming lessons",
          field: "Sports",
        },
        {
          id: "essay",
          title: "Before we say yes",
          line: "Look for the pause before someone promises an answer.",
          tags: ["Handover", "Operations"],
          body: "A conversation at a pool, a lesson at a music school and a box in an archive all begin with a small delay. Each delay points to a different piece of missing information.",
          ask: "When did we last have to ask someone else before answering a simple question?",
          j: null,
          number: "02",
          kind: "Field note",
          company: "Walking Whale",
          field: "Writing",
        },
        {
          id: "tables",
          title: "Room for eight",
          line: "What changes when the party grows from two to eight?",
          tags: ["Bookings", "AI"],
          body: "In this example, the host needs two adjacent tables. A guest only needs to know when to arrive. A useful reply leaves the host enough information to prepare both tables together.",
          ask: "Which part of this request needs a host to make the final call?",
          j: 1,
          heading: "Table plan",
          options: ["Two guests", "Eight guests"],
          results: ["One table", "Join two tables"],
          scopeText:
            "Guests can ask about reservations through an AI service. Restaurant staff manage requests from the other side of that conversation.",
          number: "03",
          kind: "Project note",
          company: "Restaurant bookings",
          field: "Dining",
        },
        {
          id: "review",
          title: "A closer look",
          line: "Which part of a submission should a reviewer inspect first?",
          tags: ["AI", "Review"],
          body: "In this example, one area of an entry is marked for attention. The reviewer can compare that area with the whole piece before deciding whether to ask the entrant a question.",
          ask: "What should a reviewer be able to check before trusting a flag?",
          j: 5,
          heading: "Entry review",
          options: ["Submission", "Review area"],
          results: ["Original view", "Look here"],
          scopeText:
            "Organizers screen entries for harmful material and signs of AI generation. In this sketch, a marker directs the reviewer to a detail.",
          number: "04",
          kind: "Project note",
          company: "Design jury",
          field: "Student design",
        },
        {
          id: "supply",
          title: "A part on the shelf",
          line: "Can the buyer order the whole quantity at once?",
          tags: ["Operations", "Commerce"],
          body: "Try twelve units and then twenty-four. In the example, a larger request needs a conversation. Keeping the part and quantity together gives the supplier a concrete question to answer.",
          ask: "What does a supplier need to see when an order turns into an inquiry?",
          j: 2,
          heading: "Inventory",
          options: ["12 units", "24 units"],
          results: ["In stock", "Ask about supply"],
          scopeText:
            "A buyer finds a component. Stock information and product inquiries sit alongside the catalog.",
          number: "05",
          kind: "Project note",
          company: "Electronic parts",
          field: "Electronic parts",
        },
        {
          id: "note",
          title: "Write down the exception",
          line: "The most useful line in a handover can be the one thing that changed.",
          tags: ["Handover", "Review"],
          body: "Consider a shift with twelve ordinary appointments and one change. A list of thirteen names forces the next person to reconstruct the morning. Try giving the change a verb, an owner and a stopping point. “Call the guest after the host checks both tables.” The next shift now knows when it can stop looking.",
          ask: "Which single change would we put at the top of our next handover?",
          j: null,
          number: "06",
          kind: "Field note",
          company: "Walking Whale",
          field: "Writing",
        },
        {
          id: "archive",
          title: "A family in print",
          line: "How can a reader follow one branch through a much larger tree?",
          tags: ["Records", "Print"],
          body: "Select a different branch in the sketch. The reader can see the connection to an ancestor and still tell which part belongs on the page. The printed copy needs to carry the same context.",
          ask: "Which relationships still need to be clear after someone folds the page?",
          j: 3,
          heading: "Family tree",
          options: ["Branch A", "Branch B"],
          results: ["West branch", "East branch"],
          scopeText: "Families can follow a branch across generations, trace migration, and print the chart.",
          number: "07",
          kind: "Project note",
          company: "Family archive",
          field: "Heritage",
        },
        {
          id: "keys",
          title: "When the key works",
          line: "Exactly when should a guest be able to open the door?",
          tags: ["Operations", "Bookings"],
          body: "Move between the two moments in the example. The guest sees whether the key is active. A colleague answering a call needs to know which part of the stay determines that answer.",
          ask: "What explanation would help someone waiting at the door?",
          j: 6,
          heading: "Access window",
          options: ["Before arrival", "During stay"],
          results: ["Key inactive", "Key active"],
          scopeText:
            "A villa platform in Japan connects shared ownership and revenue with daily operations, including keyless check-in.",
          number: "08",
          kind: "Project note",
          company: "Guest access",
          field: "Property",
        },
        {
          id: "care",
          title: "A record of care",
          line: "What should a member see when checking a pet’s history?",
          tags: ["Records", "Commerce"],
          body: "Imagine a member looking for the latest care note before a visit. A short route to that note matters as much as a complete history. In this sketch, both views keep the same animal in sight.",
          ask: "Which fact would we look up in a hurry?",
          j: 4,
          heading: "Member record",
          options: ["Pedigree", "Care notes"],
          results: ["Family history", "Latest checkup"],
          scopeText: "Member accounts bring together a cat’s pedigree, health records, and care journal.",
          number: "09",
          kind: "Project note",
          company: "Animal care",
          field: "Animal care",
        },
      ],
      guidebook = parts;
    const copyCase =
        "A receptionist needs to see whether the last place is still free while a swimmer waits on the phone.",
      copyEssay =
        "Ask a colleague to take you back to the last time they paused before saying yes. What did they need to check?";
    const id = (k) => root.querySelector("#" + k),
      one = (sel, n = root) => n.querySelector(sel),
      all = (sel, n = root) => Array.from(n.querySelectorAll(sel));
    const pressed = (n, on) => n.setAttribute("aria-pressed", String(!!on)),
      set = (n, s) => {
        if (n.textContent !== String(s)) n.textContent = s;
      };
    const journal = (() => {
      const review = true,
        classes = [
          {
            id: "A01",
            time: "07:00",
            title: "First lengths",
            pool: "North",
            limit: 16,
            booked: 14,
            held: 0,
            reviewed: false,
          },
          {
            id: "B02",
            time: "07:30",
            title: "Open practice",
            pool: "South",
            limit: 24,
            booked: 23,
            held: 1,
            reviewed: false,
          },
          {
            id: "A03",
            time: "08:15",
            title: "Turns",
            pool: "North",
            limit: 12,
            booked: 10,
            held: 2,
            reviewed: false,
          },
          {
            id: "B04",
            time: "09:00",
            title: "Family swim",
            pool: "South",
            limit: 24,
            booked: 18,
            held: 2,
            reviewed: false,
          },
          {
            id: "A05",
            time: "10:00",
            title: "First lengths",
            pool: "North",
            limit: 16,
            booked: 15,
            held: 0,
            reviewed: false,
          },
          {
            id: "A06",
            time: "11:30",
            title: "Endurance",
            pool: "North",
            limit: 24,
            booked: 21,
            held: 1,
            reviewed: false,
          },
          {
            id: "B07",
            time: "12:15",
            title: "Open practice",
            pool: "South",
            limit: 24,
            booked: 24,
            held: 0,
            reviewed: false,
          },
          {
            id: "B08",
            time: "13:00",
            title: "Front crawl",
            pool: "South",
            limit: 18,
            booked: 15,
            held: 0,
            reviewed: false,
          },
          {
            id: "A09",
            time: "14:15",
            title: "Family swim",
            pool: "North",
            limit: 24,
            booked: 22,
            held: 1,
            reviewed: false,
          },
          {
            id: "B10",
            time: "15:30",
            title: "Turns",
            pool: "South",
            limit: 12,
            booked: 9,
            held: 1,
            reviewed: false,
          },
          {
            id: "A11",
            time: "16:00",
            title: "Endurance",
            pool: "North",
            limit: 24,
            booked: 19,
            held: 0,
            reviewed: false,
          },
          {
            id: "B12",
            time: "16:30",
            title: "First lengths",
            pool: "South",
            limit: 16,
            booked: 12,
            held: 1,
            reviewed: false,
          },
          {
            id: "A13",
            time: "17:00",
            title: "Front crawl",
            pool: "North",
            limit: 24,
            booked: 21,
            held: 2,
            reviewed: false,
          },
          {
            id: "B14",
            time: "17:30",
            title: "Open practice",
            pool: "South",
            limit: 24,
            booked: 21,
            held: 0,
            reviewed: false,
          },
          {
            id: "A15",
            time: "18:00",
            title: "Front crawl",
            pool: "North",
            limit: 24,
            booked: 24,
            held: 0,
            reviewed: false,
          },
          {
            id: "B16",
            time: "18:30",
            title: "Endurance",
            pool: "South",
            limit: 24,
            booked: 17,
            held: 2,
            reviewed: false,
          },
          {
            id: "B17",
            time: "19:00",
            title: "Family swim",
            pool: "South",
            limit: 24,
            booked: 20,
            held: 1,
            reviewed: false,
          },
          {
            id: "A18",
            time: "20:00",
            title: "Open practice",
            pool: "North",
            limit: 24,
            booked: 22,
            held: 2,
            reviewed: false,
          },
        ],
        passages = {
          case: {
            title: "One place left",
            excerpt:
              "A receptionist needs to see whether the last place is still free while a swimmer waits on the phone.",
            quote: "The next person to answer the phone should know which promises are still open.",
            label: "Swimming lessons · Membership, course booking and facility integration",
          },
          essay: {
            title: "Before we say yes",
            excerpt:
              "Ask a colleague to take you back to the last time they paused before saying yes. What did they need to check?",
            quote: "A handover is a good place to see what one person knows that the next person needs.",
            label: "Walking Whale · A note on designing with a team",
          },
        };
      const q = one,
        chosen = pressed;
      // Local classroom exercise. Only records in the currently filtered result
      // can be selected. A record under inspection may finish leaving a filter.
      function openDesk({ root: desk, reach, back, refresh }) {
        const one = (s) => desk.querySelector(s),
          many = (s) => Array.from(desk.querySelectorAll(s));
        const id = (k) => one("#" + k),
          inputs = many("[data-include]"),
          jobs = many("[data-id]");
        const rows = new Map(jobs.map((tr) => [tr.dataset.id, tr]));
        const current = new Map(classes.map((c) => [c.id, { ...c, edits: [] }]));
        const query = id("lookup"),
          selector = id("course"),
          sort = id("sort-by"),
          flip = id("flip");
        const filterPanel = id("filter-choices"),
          tags = one(".ww-find__filters"),
          results = id("sheet-entries");
        const card = id("class-card"),
          overlay = id("desk-layer"),
          home = id("card-anchor"),
          resetBox = id("clear-confirm");
        const qty = id("hold-qty"),
          subtract = id("subtract"),
          add = id("add"),
          submit = id("set-hold"),
          message = id("held-report");
        const allMatched = id("select-found"),
          tools = id("batch-tools"),
          confirm = id("mark-rows"),
          receipt = id("receipt");
        const line = document.createElement("tr"),
          cell = document.createElement("td");
        line.setAttribute("data-attached", "");
        cell.colSpan = 7;
        line.append(cell);
        let filter = "all",
          pool = "",
          up = true,
          active = null,
          selected = new Set(),
          matches = [],
          reviewing = false,
          undo = null;
        let fromCase = false,
          selectMode = false,
          usedSheet = false;
        const available = (r) => r.limit - r.booked - r.held;
        const match = (r, k) =>
          k === "all" ||
          (k === "open" && available(r) > 0) ||
          (k === "last" && available(r) === 1) ||
          (k === "full" && available(r) === 0) ||
          (k === "held" && r.held > 0) ||
          (k === "checked" && r.reviewed);
        const format = (r) =>
          available(r) === 0 ? "Full" : available(r) === 1 ? "1 left" : available(r) + " open";
        const text = (n, s) => {
          if (n.textContent !== String(s)) n.textContent = s;
        };
        const activeRow = () => (active ? rows.get(active.id) : null);
        function dots(n, r) {
          const count = r.limit + "-" + r.booked + "-" + r.held;
          if (n.dataset.count === count) return;
          n.dataset.count = count;
          n.replaceChildren(
            ...Array.from({ length: r.limit }, (_, i) => {
              const dot = document.createElement("i");
              dot.dataset.dot = i < r.booked ? "booked" : i < r.booked + r.held ? "held" : "open";
              return dot;
            }),
          );
        }
        function notice(s, yes = false) {
          text(receipt, s);
          id("batch-result").hidden = !s;
          id("batch-result").toggleAttribute("data-done", yes);
          id("undo-check").hidden = !undo;
        }
        function picking() {
          if (desk.dataset.select === "m0") {
            selected.clear();
            reviewing = false;
            selectMode = false;
          }
          const mode = desk.dataset.select === "m1" || selectMode || selected.size > 0;
          desk.toggleAttribute("data-selecting", mode);
          id("select-list").hidden = desk.dataset.select !== "m2";
          text(q("span", id("select-list")), mode ? "Done" : "Select");
          for (const box of inputs) {
            box.checked = selected.has(box.value);
            box.disabled = !matches.some((r) => r.id === box.value);
            rows.get(box.value).toggleAttribute("data-chosen", box.checked);
          }
          allMatched.disabled = matches.length === 0;
          allMatched.checked = selected.size === matches.length && matches.length > 0;
          allMatched.indeterminate = selected.size > 0 && !allMatched.checked;
          tools.hidden = selected.size === 0;
          const check = matches.filter((r) => selected.has(r.id) && !r.reviewed);
          const preview = desk.dataset.batch === "a2";
          const extra = selected.size - check.length;
          if (!selected.size || !check.length) reviewing = false;
          text(
            id("chosen-count"),
            selected.size + " selected" + (extra ? " · " + extra + " already checked" : ""),
          );
          id("examine").hidden = !preview || reviewing || !check.length;
          confirm.hidden = !check.length || (preview && !reviewing);
          text(confirm.firstElementChild, "Mark " + check.length + " checked");
          id("check-list").hidden = !reviewing || !preview;
          q("ol", id("check-list")).replaceChildren(
            ...check.map((r) => {
              const n = document.createElement("li");
              n.textContent = r.time + "　" + r.title + " · " + r.pool;
              return n;
            }),
          );
        }
        function sortRows(items) {
          const property = (r) => (sort.value === "left" ? available(r) : r[sort.value]);
          return items.sort((a, b) => {
            const v = property(a),
              w = property(b);
            return (
              (up ? 1 : -1) * (typeof v === "number" ? v - w : v.localeCompare(w)) ||
              a.time.localeCompare(b.time)
            );
          });
        }
        function render() {
          const words = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean),
            records = Array.from(current.values());
          const found = records.filter(
            (r) =>
              (!pool || pool === r.pool) &&
              (!selector.value || r.title === selector.value) &&
              words.every((s) => [r.id, r.time, r.title, r.pool].join(" ").toLowerCase().includes(s)),
          );
          for (const button of many("[data-only]")) {
            const k = button.dataset.only;
            chosen(button, k === filter);
            text(q("b", button), found.filter((r) => match(r, k)).length);
          }
          matches = sortRows(found.filter((r) => match(r, filter)));
          const included = new Set(matches.map((r) => r.id));
          let dropped = 0;
          for (const key of selected)
            if (!included.has(key)) {
              selected.delete(key);
              dropped++;
            }
          if (dropped) {
            reviewing = false;
            notice(
              dropped +
                (dropped === 1 ? " selection cleared." : " selections cleared.") +
                " Only matching rows stay selected.",
            );
          }
          id("one-left").nextSibling.nodeValue =
            records.filter((r) => available(r) === 1).length === 1
              ? " class with one left"
              : " classes with one left";
          text(
            id("remaining"),
            records.reduce((a, v) => a + available(v), 0),
          );
          text(id("one-left"), records.filter((r) => available(r) === 1).length);
          id("erase").hidden = !query.value;
          const filtered = !!(query.value || pool || selector.value || filter !== "all");
          id("clear-search").hidden = !filtered;
          const flags = [
            pool,
            selector.value,
            filter === "all" ? "" : q('[data-only="' + filter + '"] span').textContent,
          ].filter(Boolean);
          text(
            id("shown-count"),
            matches.length +
              (matches.length === 1 ? " class" : " classes") +
              (flags.length ? " · " + flags.join(" · ") : ""),
          );
          text(q("span", id("filter-open")), flags.length ? "Filters (" + flags.length + ")" : "Filters");
          for (const n of many("[data-heading]")) {
            const same = n.dataset.heading === sort.value;
            if (same) n.setAttribute("aria-sort", up ? "ascending" : "descending");
            else n.removeAttribute("aria-sort");
            text(q("span", n), same ? (up ? "↑" : "↓") : "");
          }
          flip.setAttribute("aria-label", up ? "Sort descending" : "Sort ascending");
          flip.toggleAttribute("data-reverse", !up);
          const pinned = active && !included.has(active.id);
          id("outside-filter").hidden = !pinned;
          const order = sortRows(records.slice());
          const sequence = order.map((x) => x.id).join();
          const moved = results.dataset.sequence !== sequence;
          for (const r of order) {
            const tr = rows.get(r.id),
              left = available(r);
            tr.hidden = !included.has(r.id) && r !== active;
            if (moved) results.append(tr);
            tr.dataset.cue = left === 0 ? "full" : left === 1 ? "last" : "open";
            tr.toggleAttribute("data-current", r === active);
            const button = q("[data-row-open]", tr);
            button.setAttribute("aria-expanded", String(r === active));
            button.setAttribute(
              "aria-label",
              r.time + " " + r.title + ", " + r.pool + " pool, " + format(r) + (r.reviewed ? ", checked" : ""),
            );
            q("[data-stamp]", tr).hidden = !r.reviewed;
            text(q("[data-total]", tr), r.booked);
            text(q("[data-holds]", tr), r.held);
            text(q("[data-left]", tr), left);
            text(q("[data-label]", tr), format(r));
            text(q("[data-mobile-total]", tr), r.booked + " booked · " + r.held + " held");
            dots(q(".ww-register__dots", tr), r);
          }
          results.dataset.sequence = sequence;
          if (active && card.parentNode === cell && line.previousElementSibling !== activeRow())
            activeRow().after(line);
          const empty = !matches.length && !active;
          id("empty-list").hidden = !empty;
          one(".ww-register__frame").hidden = empty;
          picking();
          refresh();
        }
        function clearFilter() {
          filter = "all";
          pool = "";
          query.value = selector.value = "";
          one('input[name="pool-name"][value=""]').checked = true;
        }
        function dismiss(focus = true) {
          const tr = activeRow();
          const open = overlay.open;
          if (open) overlay.close();
          if (card.parentNode !== home) home.append(card);
          line.remove();
          active = null;
          card.hidden = true;
          render();
          if (focus && tr) {
            const key = tr.hidden ? query : q("[data-row-open]", tr);
            key.focus({ preventScroll: true });
            if (!inlineDesk()) key.scrollIntoView({ block: "nearest", behavior: "instant" });
          }
        }
        function validate(flag = true) {
          if (!active) return false;
          const left = available(active),
            n = Number(qty.value),
            ok = /^\d+$/.test(qty.value.trim()) && n >= 1 && n <= left;
          subtract.disabled = ok && n === 1;
          add.disabled = ok && n === left;
          text(submit.firstElementChild, ok && n > 1 ? "Hold " + n + " places" : "Hold one place");
          const warn = flag && !ok && left;
          qty.setAttribute("aria-invalid", warn ? "true" : "false");
          text(
            id("hold-qty-tip"),
            warn
              ? left === 1
                ? "Only one place remains. Enter 1."
                : "Enter a whole number from 1 to " + left + "."
              : left === 1
                ? "There is one place left."
                : left + " places available.",
          );
          return ok;
        }
        function cardState(words = "", done = false) {
          const r = active,
            left = available(r);
          text(id("arrival-id"), r.id + " · " + r.pool + " pool");
          text(id("arrival-name"), r.time + "　" + r.title);
          text(id("open-count"), left);
          text(id("open-count").nextElementSibling, left === 1 ? "place left" : "places left");
          dots(id("map"), r);
          for (const [key, value] of [
            ["capacity", r.limit],
            ["booked", r.booked],
            ["held", r.held],
          ])
            text(id(key), value);
          one("[data-hold-editor]").hidden = !left;
          id("no-space").hidden = !!left || done;
          id("undo-hold").hidden = r.edits.length === 0;
          id("return-case").hidden = !fromCase;
          text(message, words);
          message.toggleAttribute("data-done", done);
          qty.value = "1";
          qty.dataset.wwMax = String(left);
          validate(false);
        }
        const inlineDesk = () => true;
        function place(scroll) {
          const sheet = desk.dataset.inspect === "o2";
          if (!sheet && overlay.open) overlay.close();
          if (sheet) {
            line.remove();
            overlay.append(card);
          } else {
            cell.append(card);
            activeRow().after(line);
          }
          card.hidden = false;
          if (sheet && !overlay.open) overlay.showModal();
          if (sheet) overlay.scrollTop = 0;
          usedSheet = sheet;
          if (scroll) {
            if (sheet || inlineDesk()) id("arrival-name").focus({ preventScroll: true });
            else reach(activeRow(), id("arrival-name"), 12);
            if (!sheet && inlineDesk()) card.scrollIntoView({ block: "nearest", behavior: "instant" });
          }
        }
        function open(at, link = false, scroll = true) {
          const record = classes.find((r) => r.time === at || r.id === at);
          if (!record) return;
          if (active) dismiss(false);
          active = current.get(record.id);
          fromCase = link;
          cardState();
          render();
          place(scroll);
        }
        function commit() {
          if (!active || !available(active)) return;
          if (!validate()) {
            qty.focus();
            return;
          }
          const n = Number(qty.value);
          active.edits.push(n);
          active.held += n;
          render();
          cardState(
            "Held " + n + (n === 1 ? " place" : " places") + " at " + active.time + ". " + format(active) + ".",
            true,
          );
          if (!available(active)) message.focus({ preventScroll: true });
        }
        id("undo-hold").onclick = () => {
          if (!active?.edits.length) return;
          const n = active.edits.pop();
          active.held -= n;
          render();
          cardState("Hold undone. " + format(active) + ".");
          if (!active.edits.length) submit.focus({ preventScroll: true });
        };
        id("return-case").onclick = () => {
          dismiss(false);
          back();
        };
        id("close-class").onclick = () => dismiss();
        overlay.addEventListener("cancel", (e) => {
          e.preventDefault();
          dismiss();
        });
        overlay.addEventListener("close", () => {
          if (active && usedSheet && !overlay.open && card.parentNode === overlay) dismiss();
        });
        desk.addEventListener("keydown", (e) => {
          if (e.isComposing || e.key !== "Escape") return;
          if (e.target === query && query.value) {
            e.stopPropagation();
            e.preventDefault();
            query.value = "";
            filterChanged();
            return;
          }
          if (active) {
            e.preventDefault();
            e.stopPropagation();
            dismiss();
          }
        });
        for (const tr of jobs) {
          tr.addEventListener("click", (e) => {
            if (e.target.closest(".ww-register__check")) return;
            const same = active?.id === tr.dataset.id;
            if (same) dismiss();
            else open(tr.dataset.id);
          });
        }
        function filterChanged() {
          if (active) dismiss(false);
          reviewing = false;
          render();
        }
        for (const n of many("[data-only]"))
          n.onclick = () => {
            filter = n.dataset.only;
            filterChanged();
          };
        query.oninput = selector.onchange = filterChanged;
        for (const n of many('[name="pool-name"]'))
          n.onchange = () => {
            pool = n.value;
            filterChanged();
          };
        query.onkeydown = (e) => {
          if (e.key === "Enter" && !e.isComposing) {
            e.preventDefault();
            if (matches.length) q("[data-row-open]", rows.get(matches[0].id)).focus();
          }
        };
        id("erase").onclick = () => {
          query.value = "";
          filterChanged();
          query.focus();
        };
        id("restore-list").onclick = id("clear-search").onclick = () => {
          clearFilter();
          filterChanged();
          query.focus();
        };
        id("filter-open").onclick = () => {
          const expand = id("filter-open").getAttribute("aria-expanded") !== "true";
          id("filter-open").setAttribute("aria-expanded", String(expand));
          layoutFilters();
        };
        sort.onchange = () => {
          up = true;
          filterChanged();
        };
        flip.onclick = () => {
          up = !up;
          filterChanged();
        };
        for (const h of many("[data-heading]"))
          q("button", h).onclick = () => {
            up = sort.value !== h.dataset.heading || !up;
            sort.value = h.dataset.heading;
            filterChanged();
          };
        for (const box of inputs)
          box.onchange = () => {
            if (box.checked) selected.add(box.value);
            else selected.delete(box.value);
            reviewing = false;
            picking();
          };
        allMatched.onchange = () => {
          selected = new Set(allMatched.checked ? matches.map((x) => x.id) : []);
          reviewing = false;
          picking();
        };
        id("select-list").onclick = () => {
          if (selectMode || selected.size) {
            selectMode = false;
            selected.clear();
          } else selectMode = true;
          reviewing = false;
          picking();
        };
        id("examine").onclick = () => {
          reviewing = true;
          picking();
          confirm.focus();
        };
        id("drop-rows").onclick = () => {
          selected.clear();
          reviewing = false;
          picking();
          allMatched.focus();
        };
        confirm.onclick = () => {
          if (desk.dataset.batch === "a2" && !reviewing) return;
          const chosen = matches.filter((r) => selected.has(r.id) && !r.reviewed);
          if (!chosen.length) return;
          for (const r of chosen) r.reviewed = true;
          undo = chosen;
          selected.clear();
          reviewing = false;
          notice("Checked " + chosen.length + (chosen.length === 1 ? " class." : " classes."), true);
          render();
          receipt.focus({ preventScroll: true });
        };
        id("undo-check").onclick = () => {
          if (!undo) return;
          for (const r of undo) r.reviewed = false;
          undo = null;
          notice("Previous checks restored.");
          render();
          receipt.focus({ preventScroll: true });
        };
        submit.onclick = commit;
        qty.onkeydown = (e) => {
          if (e.key === "Enter" && !e.isComposing) {
            e.preventDefault();
            commit();
          }
        };
        qty.oninput = () => validate(qty.getAttribute("aria-invalid") === "true");
        qty.onblur = () => validate();
        function layoutFilters() {
          const fold = desk.dataset.filters === "z2",
            on = fold || desk.clientWidth < 760;
          const expanded = id("filter-open").getAttribute("aria-expanded") === "true";
          id("filter-open").hidden = !on;
          filterPanel.hidden = on && !expanded;
          tags.hidden = fold && !expanded;
        }
        let sizeFrame = 0;
        new ResizeObserver(() => {
          if (sizeFrame) return;
          sizeFrame = requestAnimationFrame(() => {
            sizeFrame = 0;
            layoutFilters();
          });
        }).observe(desk);
        function style(values) {
          for (const k of ["list", "filters", "inspect", "select", "batch"])
            if (values[k]) desk.dataset[k] = values[k];
          layoutFilters();
          if (active && usedSheet !== (desk.dataset.inspect === "o2")) dismiss(false);
          if (desk.dataset.batch === "a1") reviewing = false;
          picking();
        }
        function reset() {
          if (active) dismiss(false);
          for (const r of classes) current.set(r.id, { ...r, edits: [] });
          clearFilter();
          sort.value = "time";
          up = true;
          reviewing = false;
          undo = null;
          selectMode = false;
          selected.clear();
          id("count-guide").open = false;
          resetBox.hidden = true;
          id("filter-open").setAttribute("aria-expanded", "false");
          notice("");
          style({});
          render();
        }
        id("reset-desk").onclick = () => {
          resetBox.hidden = false;
          id("keep-day").focus();
        };
        id("keep-day").onclick = () => {
          resetBox.hidden = true;
          id("reset-desk").focus();
        };
        id("clear-day").onclick = () => {
          reset();
          id("desk-title").focus();
        };
        desk.setAttribute("data-active", "");
        reset();
        return {
          open,
          style,
          reset,
          dismiss,
          selected: () => selected.size,
          refresh: layoutFilters,
          sample(kind) {
            if (active) dismiss(false);
            clearFilter();
            selected.clear();
            selectMode = false;
            reviewing = false;
            notice("");
            id("filter-open").setAttribute("aria-expanded", "false");
            sort.value = "time";
            up = true;
            if (kind !== "filters") selector.value = "Front crawl";
            render();
            layoutFilters();
          },
          seed() {
            if (!selected.size && desk.dataset.select !== "m0") {
              selectMode = true;
              for (const r of matches.filter((v) => !v.reviewed).slice(0, 2)) selected.add(r.id);
              picking();
            }
          },
        };
      }
      function openBook() {
        const panels = { case: q("#case"), essay: q("#essay"), desk: q("#desk") };
        const host = () => root.closest("dialog[open]");
        const inline = () => false;
        const bar = q(".ww-book__bar"),
          menu = q("#book-menu"),
          contents = q("#show-chapters"),
          meter = q(".ww-chapter-strip__progress");
        const views = q(".ww-book__nav");
        const home = { case: 0, essay: 0, desk: 0 };
        let showing = "",
          frame = 0,
          marked = null;
        const position = () => (host() ? host().scrollTop : window.scrollY);
        const inset = () => host()?.getBoundingClientRect().top || 0;
        const travel = (y) => {
          if (inline()) return;
          (host() || window).scrollTo({ top: Math.max(0, y), behavior: "instant" });
        };
        const topOf = (n) => position() + n.getBoundingClientRect().top - inset();
        function reach(n, focus = n, offset = 18) {
          if (!n) return;
          focus?.focus({ preventScroll: true });
          if (!inline()) travel(topOf(n) - bar.offsetHeight - offset - (host() ? qbar() : 0));
        }
        function qbar() {
          return host()?.querySelector(".ww-room09__bar")?.offsetHeight || 0;
        }
        function hideMenu(back = false) {
          menu.hidden = true;
          contents.setAttribute("aria-expanded", "false");
          if (back) contents.focus({ preventScroll: true });
        }
        function clip(id) {
          const el = q('[data-clip="' + id + '"]'),
            item = passages[id];
          const extract = root.dataset.share === "f2" ? "“" + item.quote + "”" : item.excerpt;
          const value = [
            item.title + " · " + item.label,
            extract,
            id === "case" ? "Illustrative example · Walking Whale" : "Walking Whale · Field notes",
          ].join("\n\n");
          const target = q("[data-clip-text]", el);
          if (value !== target.textContent) {
            target.textContent = value;
            q("textarea", el).value = value;
            q("[data-manual]", el).hidden = true;
            q("[data-clip-state]", el).textContent = "";
          }
        }
        function progress() {
          frame = 0;
          if (!showing || showing === "desk" || panels[showing].hidden || !root.offsetWidth) return;
          const pane = panels[showing],
            sections = all("[data-ordinal]", pane);
          const sample = inline() && root.closest("#specimen");
          const start = bar.getBoundingClientRect().bottom + 26;
          const bottom = (sample || host())?.getBoundingClientRect().bottom ?? innerHeight;
          let active = Math.max(
            0,
            sections.filter((n) => n.getBoundingClientRect().top <= start + 30).length - 1,
          );
          const finish = q("[data-ordinal]:last-of-type", pane).getBoundingClientRect().bottom;
          const rectangle = pane.getBoundingClientRect();
          const ratio = Math.max(
            0,
            Math.min(
              1,
              (start - rectangle.top - 26) / Math.max(1, finish - rectangle.top - (bottom - start + 26)),
            ),
          );
          if (ratio >= 1) active = sections.length - 1;
          const number = Math.round(ratio * 100);
          q("#percent").textContent = number + "%";
          q("#read-line").value = number;
          meter.setAttribute("aria-valuenow", String(number));
          all("path", meter).forEach((p, i) => p.toggleAttribute("data-passed", i < Math.round(ratio * 20)));
          for (const link of [...all("[data-jump-to]", pane), ...all("[data-jump-to]", menu)]) {
            if (+link.dataset.jumpTo === active) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          }
          const title = q("span", contents);
          title.textContent =
            rectangle.top >= start - 30
              ? "Contents"
              : q('[data-jump-to="' + active + '"]', pane).lastChild.textContent;
          contents.setAttribute("aria-label", "Contents, " + title.textContent);
          if (!inline()) {
            const link = q('[data-memory="' + showing + '"]');
            if (number > 2 && link) {
              if (!link.dataset.original) link.dataset.original = link.textContent;
              link.dataset.finished = number >= 100 ? "yes" : "no";
              link.textContent = number >= 100 ? "Read again" : "Continue reading · " + number + "%";
            }
          }
        }
        function refresh() {
          if (!frame) frame = requestAnimationFrame(progress);
        }
        function open(id, { keep = false, scroll = true, focus = false } = {}) {
          if (!panels[id]) return;
          if (showing && !inline() && scroll) home[showing] = position();
          showing = id;
          root.dataset.mode = id;
          for (const [key, pane] of Object.entries(panels)) pane.hidden = id !== key;
          for (const n of all("[data-go]", views)) {
            if (n.dataset.go === id) n.setAttribute("aria-current", "page");
            else n.removeAttribute("aria-current");
          }
          hideMenu();
          if (id !== "desk") {
            menu.replaceChildren(...all("[data-jump-to]", panels[id]).map((n) => n.cloneNode(true)));
            clip(id);
          }
          if (scroll && !inline()) {
            const saved = keep ? home[id] : 0;
            if (focus)
              (saved ? q("[aria-current=page]", views) : q("h1", panels[id]))?.focus({ preventScroll: true });
            travel(
              saved ||
                (!review && id === "desk"
                  ? Math.round(q(".ww-book__imprint").getBoundingClientRect().height)
                  : 0),
            );
          }
          refresh();
        }
        const roster = openDesk({
          root: q("#desk"),
          reach,
          refresh,
          back: () => {
            open("case", { scroll: false });
            if (review) syncRoom("case");
            if (marked?.isConnected) reach(marked, marked, 64);
            else travel(home.case);
          },
        });
        function example(n) {
          marked = n;
          if (inline()) {
            viewInRoom("desk", n.dataset.example);
            return;
          }
          if (review) syncRoom("desk");
          open("desk", { scroll: false });
          roster.open(n.dataset.example, true);
        }
        root.addEventListener("click", (e) => {
          const a = e.target.closest("a[href]");
          if (!a || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
          // An inline link can move this very anchor into the reading dialog.
          // Keep the global drawer click handler from closing it in the same event.
          if (review && a.closest(".ww-leaf")) e.stopPropagation();
          if (a.hasAttribute("data-example")) {
            e.preventDefault();
            example(a);
            return;
          }
          if (a.dataset.go) {
            e.preventDefault();
            if (inline()) {
              viewInRoom(a.dataset.go);
              return;
            }
            const id = a.dataset.go;
            if (!review && id !== showing)
              try {
                history.pushState({ field: id }, "", "#" + id);
              } catch {}
            if (review) {
              request(id, { restore: lastOffset(id) });
              return;
            }
            const newPage = id !== showing;
            const finished = a.closest(".ww-library") && q("[data-memory]", a)?.dataset.finished === "yes";
            open(id, { keep: newPage && !finished, focus: true });
            return;
          }
          if (
            a.hasAttribute("data-jump-to") ||
            a.hasAttribute("data-endref") ||
            a.hasAttribute("data-backref")
          ) {
            e.preventDefault();
            hideMenu();
            const dest = q(a.hash);
            if (!dest) return;
            if (inline()) {
              viewInRoom(showing, null, a.hash);
              return;
            }
            if (a.hasAttribute("data-backref")) {
              const link = q("[data-endref]", dest);
              reach(link, link, 60);
              return;
            }
            reach(dest, q("h2", dest) || dest);
          }
        });
        for (const a of all("[data-cite]")) {
          const note = q("#" + a.getAttribute("aria-controls"));
          note.hidden = true;
          a.onclick = () => {
            note.hidden = !note.hidden;
            a.setAttribute("aria-expanded", String(!note.hidden));
            a.lastChild.textContent = note.hidden ? " Read the note" : " Close note";
            refresh();
          };
        }
        for (const el of all("[data-clip]")) {
          const select = () => {
            q("[data-manual]", el).hidden = false;
            const t = q("textarea", el);
            t.focus();
            t.select();
            t.setSelectionRange(0, t.value.length);
            q("[data-clip-state]", el).textContent = "Selected. Use your device to copy.";
          };
          q("[data-all-text]", el).onclick = select;
          q("[data-prepare]", el).onclick = async () => {
            const text = q("[data-clip-text]", el).textContent;
            try {
              await navigator.clipboard.writeText(text);
              q("[data-clip-state]", el).textContent = "Passage copied.";
            } catch {
              select();
            }
          };
        }
        contents.addEventListener("click", () => {
          if (!menu.hidden) {
            hideMenu(true);
            return;
          }
          menu.hidden = false;
          contents.setAttribute("aria-expanded", "true");
        });
        document.addEventListener("click", (e) => {
          if (!bar.contains(e.target) && !menu.hidden) hideMenu();
        });
        root.addEventListener("keydown", (e) => {
          if (e.key === "Escape" && !menu.hidden) {
            e.stopPropagation();
            e.preventDefault();
            hideMenu(true);
          }
        });

        document.addEventListener("scroll", refresh, { capture: true, passive: true });
        window.addEventListener("resize", refresh);
        new ResizeObserver(refresh).observe(root);
        if (!review)
          window.addEventListener("popstate", () => {
            const id = location.hash.slice(1);
            open(panels[id] ? id : "case", { keep: true });
          });
        const apply = (values) => {
          for (const name of ["cover", "summary", "toc", "meter", "join", "quote", "notes", "share"]) {
            if (values[name]) root.dataset[name] = values[name];
          }
          clip("case");
          clip("essay");
          roster.style(values);
          refresh();
        };
        root.setAttribute("data-enhanced", "");
        const start = location.hash.slice(1);
        open(!review && panels[start] ? start : "case", { scroll: false });
        return {
          open,
          refresh,
          apply,
          roster,
          get page() {
            return showing;
          },
          go: (hash) => {
            const el = q(hash);
            if (el) reach(el, q("h2", el) || el);
          },
          reset() {
            roster.reset();
            hideMenu();
            marked = null;
            for (const n of all("details")) n.open = false;
            for (const n of all('[data-cite][aria-expanded="true"]')) n.click();
            for (const n of all("[data-manual]")) n.hidden = true;
            for (const n of all("[data-clip-state]")) n.textContent = "";
            for (const id of Object.keys(home)) home[id] = 0;
            for (const n of all("[data-original]")) {
              n.textContent = n.dataset.original;
              delete n.dataset.finished;
            }
          },
        };
      }
      return openBook();
    })();
    function library() {
      const byId = new Map(records.map((r) => [r.id, r]));
      const term = id("query-12"),
        entries = all("[data-entry]"),
        draw = id("short-draw");
      const tags = id("tags-toggle"),
        panel = id("tag-list"),
        bookmark = id("resume-top");
      const record = id("send-record"),
        card = id("card-canvas"),
        message = id("short-message");
      const find = (k) => one('[data-entry="' + k + '"]');
      const folded = () => root.dataset.find === "f2";
      let topic = "all",
        resume = null,
        preview = "case",
        entry = "tables",
        crop = "wide",
        origin = "index",
        ticket = 0,
        expanded = false;
      const refresh = () => {
        const words = term.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
        let left = 0;
        for (const n of entries) {
          const d = byId.get(n.dataset.entry);
          const search = [d.title, d.company, d.field, d.kind, d.scopeText, d.line, d.body, ...d.tags]
            .join(" ")
            .toLowerCase();
          n.hidden = !(topic === "all" || d.tags.includes(topic)) || !words.every((w) => search.includes(w));
          n.toggleAttribute("data-front", !n.hidden && left === 0);
          n.toggleAttribute("data-lean", !d.art && !one("svg.ww-print", n));
          if (!n.hidden) left++;
          const prev = one("[data-old]", n);
          prev?.remove();
          if (resume?.key === d.id && root.dataset.trail === "r1") {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "ww-quiet";
            b.dataset.old = "";
            b.textContent = "Continue · " + resume.value + "%";
            b.onclick = () => read(d.id, true);
            one(".ww-index12__caption", n).append(b);
          }
        }
        bookmark.hidden = root.dataset.trail !== "r2" || !resume;
        if (resume)
          one("button", bookmark).textContent =
            "Continue · " + byId.get(resume.key).title + " · " + resume.value + "%";
        tags.hidden = !folded();
        tags.setAttribute("aria-expanded", String(expanded));
        panel.hidden = folded() && !expanded;
        set(one("span", tags), topic === "all" ? "Tags" : "Tags (1)");
        id("index-empty").hidden = left > 0;
        id("reading-list").hidden = left === 0;
        id("show-all").hidden = !(words.length || topic !== "all");
        id("erase-query-12").hidden = !term.value;
        set(
          id("result-count"),
          left +
            " of " +
            entries.length +
            (topic !== "all" ? " · " + topic : "") +
            " · " +
            (left === 1 ? "entry" : "entries"),
        );
        for (const b of all("[data-subject]")) pressed(b, b.dataset.subject === topic);
      };
      function clear() {
        term.value = "";
        topic = "all";
        expanded = false;
        refresh();
      }
      function watch() {
        const key = currentView();
        if (!["case", "essay"].includes(key)) return;
        const pct = parseInt(id("percent").textContent, 10);
        if (pct >= 99) {
          if (resume?.key === key) resume = null;
        } else if (pct >= 3) resume = { key, value: pct, top: lastOffset(key) };
      }
      const mutation = new MutationObserver(watch);
      mutation.observe(id("percent"), { childList: true, characterData: true, subtree: true });
      function brief(k) {
        entry = k;
        const d = byId.get(k);
        set(one("h1", id("short-note")), d.title);
        set(id("short-label"), d.number + "　 /　 " + d.kind);
        set(id("short-name"), d.company);
        set(id("short-question"), d.line);
        set(id("short-ask"), d.ask);
        set(id("short-body"), d.body);
        set(id("short-fact"), d.scopeText || "");
        id("short-fact").hidden = !d.scopeText;
        const svg = one("svg.ww-print", find(k));
        draw.closest("figure").hidden = !svg;
        draw.replaceChildren();
        id("short-options").replaceChildren();
        if (!svg) return;
        draw.append(svg.cloneNode(true));
        set(id("short-key"), d.heading + " · Example");
        for (const [i, word] of d.options.entries()) {
          const b = document.createElement("button");
          b.type = "button";
          b.textContent = word;
          id("short-options").append(b);
          b.onclick = () => {
            draw.dataset.view = i;
            for (const btn of all("button", id("short-options"))) pressed(btn, btn === b);
            set(id("operation"), d.results[i]);
          };
        }
        one("button", id("short-options")).click();
      }
      function read(k, again = false) {
        if (["case", "essay"].includes(k)) {
          const y = again && resume?.key === k ? resume.top : 0;
          request(k, { restore: y, section: again ? resume?.section?.id : null, trigger: one("a", find(k)) });
        } else {
          request(k, { trigger: one("a", find(k)) });
        }
      }
      function refer(k) {
        const page = currentView();
        origin = page === "pass" ? origin : page === "short-note" ? entry : page;
        preview = k;
        request("pass", { article: k });
      }
      function scale(svg) {
        const replica = svg.cloneNode(true),
          src = [svg, ...svg.querySelectorAll("*")],
          dest = [replica, ...replica.querySelectorAll("*")];
        for (const [i, el] of src.entries()) {
          const out = dest[i];
          if (el.matches('[data-detail="1"]')) {
            out.remove();
            continue;
          }
          if (el.hasAttribute("fill") || el.hasAttribute("stroke") || el.nodeName === "text") {
            let computed = getComputedStyle(el);
            for (const key of ["fill", "stroke"])
              if (el.getAttribute(key) === "currentColor") out.setAttribute(key, computed.color);
            if (el.nodeName === "text") out.setAttribute("font-family", "monospace");
          }
        }
        const vb = svg.viewBox.baseVal;
        replica.setAttribute("width", "1600");
        replica.setAttribute("height", String(Math.round((1600 * vb.height) / vb.width)));
        const img = new Image();
        img.src =
          "data:image/svg+xml;charset=utf-8," +
          encodeURIComponent(new XMLSerializer().serializeToString(replica));
        return img;
      }
      async function paint() {
        const serial = ++ticket,
          wide = crop === "wide",
          d = byId.get(preview),
          mode = root.dataset.jacket;
        const svg = one("svg.ww-print", find(preview)) || one("#image-bank svg"),
          logo = one("#image-bank img");
        id("save-image").disabled = true;
        card.dataset.ready = "pending";
        id("image-status").textContent = "";
        const proof = one(".ww-jacket12__proof");
        proof.hidden = true;
        proof.removeAttribute("src");
        card.hidden = false;
        try {
          const img = scale(svg);
          await Promise.all([
            img.decode(),
            logo.decode(),
            document.fonts.ready,
            document.fonts.load("400 64px Marcellus"),
            document.fonts.load('400 26px "Libre Baskerville"'),
            document.fonts.load('400 21px "IBM Plex Mono"'),
          ]);
          if (ticket !== serial) return;
          const W = wide ? 1200 : 1080,
            H = wide ? 630 : 1080;
          card.width = W;
          card.height = H;
          const ctx = card.getContext("2d"),
            css = getComputedStyle(root),
            col = (name) => css.getPropertyValue(name).trim();
          const ink = col("--navy"),
            sea = col("--sea"),
            paper = col("--chalk"),
            bone = col("--hair");
          const words = (s, x, y, size, font, color = ink) => {
            ctx.fillStyle = color;
            ctx.font = "400 " + size + 'px "' + font + '"';
            ctx.fillText(s, x, y);
          };
          const rule = (y) => {
            ctx.fillStyle = bone;
            ctx.fillRect(62, y, W - 124, 2);
          };
          const fit = (source, x, y, w, h) => {
            const r = Math.min(w / source.naturalWidth, h / source.naturalHeight),
              a = source.naturalWidth * r,
              b = source.naturalHeight * r;
            ctx.drawImage(source, x + (w - a) / 2, y + (h - b) / 2, a, b);
          };
          const lines = (s, x, y, limit, size, h, font, c) => {
            ctx.font = "400 " + size + 'px "' + font + '"';
            let row = "";
            for (const w of s.split(" ")) {
              const next = (row ? row + " " : "") + w;
              if (row && (w === "|" || ctx.measureText(next).width > limit)) {
                words(row, x, y, size, font, c);
                row = w === "|" ? "" : w;
                y += h;
              } else row = next;
            }
            words(row, x, y, size, font, c);
            return y;
          };
          ctx.fillStyle = paper;
          ctx.fillRect(0, 0, W, H);
          fit(logo, 64, 36, wide ? 214 : 256, wide ? 74 : 93);
          ctx.textAlign = "right";
          words(
            d.number + "   /   " + d.kind.toUpperCase(),
            W - 64,
            wide ? 88 : 96,
            wide ? 24 : 29,
            "IBM Plex Mono",
            sea,
          );
          ctx.textAlign = "left";
          rule(wide ? 145 : 170);
          if (mode === "c1") {
            const mainTitle = wide
              ? {
                  essay: "Before we | say yes",
                  supply: "A part | on the shelf",
                  note: "Write down | the exception",
                  care: "A record | of care",
                }[d.id] || d.title
              : d.title;
            const y = lines(
              mainTitle,
              62,
              wide ? 284 : 308,
              wide ? 562 : 944,
              wide ? 76 : 96,
              wide ? 88 : 106,
              "Marcellus",
              ink,
            );
            lines(
              d.line,
              65,
              y + (wide ? 62 : 73),
              wide ? 510 : 940,
              wide ? 28 : 36,
              wide ? 43 : 52,
              "Libre Baskerville",
              sea,
            );
            if (wide) fit(img, 637, 167, 504, 338);
            else fit(img, 112, 550, 856, 372);
          } else if (mode === "c2") {
            const y = wide ? 151 : 177,
              h = wide ? 263 : 545;
            ctx.save();
            ctx.beginPath();
            ctx.rect(63, y, W - 126, h);
            ctx.clip();
            fit(img, wide ? -24 : 8, y - h * 0.27, wide ? 1248 : 1064, h * 1.53);
            ctx.restore();
            rule(y + h);
            lines(d.title, 62, wide ? 498 : 849, W - 126, wide ? 64 : 73, wide ? 66 : 82, "Marcellus", ink);
          } else {
            const coverTitle =
              d.id === "case"
                ? "Can we offer | the last place?"
                : (!wide &&
                    {
                      essay: "Before we | say yes",
                      supply: "A part | on the shelf",
                      care: "A record | of care",
                      note: "Write down | the exception",
                    }[d.id]) ||
                  d.title;
            lines(
              coverTitle,
              62,
              wide ? 292 : 364,
              W - 124,
              wide ? 99 : 121,
              wide ? 108 : 141,
              "Marcellus",
              ink,
            );
            ctx.save();
            ctx.beginPath();
            ctx.rect(66, wide ? 441 : 640, W - 132, wide ? 88 : 287);
            ctx.clip();
            for (let j = 0; j < 20; j++) {
              ctx.strokeStyle = j % 6 ? sea : ink;
              ctx.lineWidth = j % 6 ? 1 : 2.6;
              ctx.beginPath();
              for (let x = 0; x <= W; x += 4) {
                const z =
                  (wide ? 468 : 729) +
                  j * (wide ? 2 : 6) +
                  (wide ? 19 : 58) * Math.sin(x / 148 + j * 0.11 + Number(d.number) * 0.48);
                ctx.lineTo(x, z);
              }
              ctx.stroke();
            }
            ctx.restore();
          }
          rule(H - 89);
          words(d.company, 64, H - 39, wide ? 24 : 28, "Inter", ink);
          ctx.textAlign = "right";
          words("ILLUSTRATIVE", W - 64, H - 39, wide ? 19 : 22, "IBM Plex Mono", sea);
          card.setAttribute("aria-label", d.title + " · " + d.company + " · " + d.kind);
          card.dataset.ready = "yes";
          id("save-image").disabled = false;
        } catch (e) {
          if (ticket === serial) {
            id("image-status").textContent =
              "The illustration could not load. You can still copy the introduction.";
            card.dataset.ready = "failed";
          }
        }
      }
      function compose() {
        const d = byId.get(preview);
        record.value = preview;
        for (const b of all("[data-crop]")) pressed(b, b.dataset.crop === crop);
        const opener = d.title + " · " + d.company;
        const body =
          d.id === "case" ? copyCase : d.id === "essay" ? copyEssay : d.line + " " + (d.scopeText || d.body);
        set(
          message,
          [opener, body, root.dataset.intro === "d1" ? d.ask : "", "Walking Whale · Illustrative example"]
            .filter(Boolean)
            .join("\n\n"),
        );
        set(id("dimensions-12"), crop === "wide" ? "1200 × 630 px" : "1080 × 1080 px");
        resetCopy(id("pass"));
        paint();
      }
      function refreshPass(k = "case") {
        preview = k;
        compose();
      }
      term.oninput = refresh;
      id("show-all").onclick = id("reset-search").onclick = () => {
        clear();
        term.focus();
      };
      tags.onclick = () => {
        expanded = !expanded;
        refresh();
      };
      for (const b of all("[data-subject]"))
        b.onclick = () => {
          topic = b.dataset.subject;
          refresh();
        };
      for (const b of all("[data-crop]"))
        b.onclick = () => {
          crop = b.dataset.crop;
          compose();
        };
      record.onchange = () => {
        preview = record.value;
        compose();
        try {
          history.replaceState({ page: "pass" }, "", "#pass-" + preview);
        } catch {}
      };
      for (const b of all("[data-read]"))
        b.onclick = (e) => {
          e.preventDefault();
          read(b.dataset.read);
        };
      for (const b of all("[data-pass12]")) b.onclick = () => refer(b.dataset.pass12);
      id("pass-short").onclick = () => refer(entry);
      id("receive").onclick = () => read(preview);
      id("return-pass").onclick = () => request(origin, { back: true });
      id("save-image").onclick = () => {
        const uri = card.toDataURL("image/png");
        const a = document.createElement("a");
        a.download = "Walking-Whale-" + preview + "-" + crop + ".png";
        a.href = uri;
        const proof = one(".ww-jacket12__proof");
        proof.src = uri;
        proof.alt = card.getAttribute("aria-label");
        proof.hidden = false;
        card.hidden = true;
        a.click();
        set(id("image-status"), "If the download does not start, press and hold the image to save.");
      };
      one("button", bookmark).onclick = () => {
        if (resume) read(resume.key, true);
      };
      return {
        refresh,
        compose,
        read,
        watch,
        clear,
        brief,
        refer,
        refreshPass,
        sample(k) {
          if (k === "trail") {
            const note = id("essay-part-2");
            resume = { key: "essay", value: 46, top: 0, section: note };
          } else if (k === "find") {
            topic = "Bookings";
            expanded = false;
            term.value = "";
          }
          refresh();
        },
        reset() {
          resume = null;
          origin = "index";
          preview = "case";
          crop = "wide";
          clear();
          brief("tables");
        },
      };
    }
    function shiftDesk() {
      const keys = all("[data-scene]").map((n) => n.dataset.scene);
      const labels = ["Schedule", "Search", "Interrupted hold", "Last place", "Batch check"];
      const log = new Map();
      let here = keys[0];
      const target = (k) => one('[data-situation="' + k + '"]');
      const body = () => target(here);
      const initial = {
        loading: "Wait for the current counts.",
        empty: "Find front crawl at 17:00 in the South pool.",
        lost: "Verify H-017 before offering a place.",
        race: "A13 is full. Check alternatives with the swimmer.",
        partial: "Review A13. Two rows are already checked.",
      };
      function note(key, words, done = false) {
        log.set(key, { words, done });
      }
      function write() {
        resetCopy(id("shift"));
        const entries = Array.from(log, ([key, r]) => [labels[keys.indexOf(key)], r]);
        const lines = (done) =>
          entries
            .filter(([, v]) => v.done === done)
            .map(([label, v]) => label + " · " + v.words)
            .join("\n") || "None.";
        const digest =
          root.dataset.handover === "j1"
            ? "Still open\n" + lines(false) + "\n\nSettled\n" + lines(true)
            : entries
                .map(
                  ([label, v], i) =>
                    String(i + 1).padStart(2, "0") +
                    "　" +
                    label +
                    " · " +
                    (v.done ? "Settled" : "Open") +
                    "\n" +
                    v.words,
                )
                .join("\n\n");
        set(
          id("shift-memo"),
          "Shift note · Practice records\n\n" +
            (entries.length ? digest : "Open an exercise first. Nothing to pass on yet."),
        );
        one("[data-copy12]", id("shift")).disabled = !entries.length;
      }
      function refresh() {
        for (const n of all("[data-situation]")) n.hidden = n.dataset.situation !== here;
        for (const b of all("[data-scene]")) pressed(b, b.dataset.scene === here);
        for (const n of all("[data-display]", id("shift")))
          n.hidden = root.dataset[n.closest("[data-situation]").dataset.situation] !== n.dataset.display;
        id("see-handover").hidden = ["partial", "handover"].includes(here);
        set(
          one("span", id("next-exercise")),
          here === "handover" ? "First exercise" : here === "partial" ? "View handover" : "Next example",
        );
        if (here === "handover") write();
      }
      function begin(k) {
        const n = target(k);
        if (k === "handover") return;
        one("[data-before]", n).hidden = false;
        one("[data-after]", n).hidden = true;
        for (const d of all("details", n)) d.open = false;
        for (const b of all("[data-step]", n)) b.hidden = b.dataset.step === "undo";
        set(id("race-note"), "Ask whether the change works for the swimmer. Nothing has been reserved.");
        if (k === "partial") {
          id("one-change").hidden = false;
          set(id("partial-status"), "");
        }
      }
      function pick(k, trial = false, move = false) {
        if (!keys.includes(k)) k = "loading";
        here = k;
        if (trial) {
          log.clear();
          for (const key of keys) begin(key);
          if (k === "handover") {
            note("loading", "Current counts confirmed.", true);
            note("lost", initial.lost);
            note("partial", initial.partial);
          }
        }
        if (k !== "handover" && !log.has(k)) note(k, initial[k]);
        refresh();
        if (move) {
          const t = one("h2", body());
          t.focus({ preventScroll: true });
          t.scrollIntoView({ block: "nearest", behavior: "instant" });
        }
      }
      const button = (k) => one('[data-step="' + k + '"]', body());
      function step(action) {
        if (action === "retry") {
          begin(here);
          note(here, initial[here]);
          refresh();
          one("h2", body()).focus();
          return;
        }
        if (action === "calendar") {
          request("desk", { classTime: "17:00" });
          return;
        }
        const a = one("[data-after]", body());
        one("[data-before]", body()).hidden = true;
        a.hidden = false;
        if (action === "refresh") note(here, "16:45 · A13 has one place left.", true);
        if (["north", "later"].includes(action)) {
          const north = action === "north";
          set(id("near-title"), north ? "One match · Time kept" : "One match · Pool kept");
          const msg = north
            ? "17:00 · Front crawl · North pool · 1 left"
            : "13:00 · Front crawl · South pool · 3 open";
          set(id("near-list"), msg);
          note(here, "Check this option with the caller. " + msg + ".");
        }
        if (["verify", "absent", "renew"].includes(action)) {
          const accepted = action !== "absent";
          const msg = !accepted
            ? "H-017 was never recorded. Confirm if the caller still wants the place."
            : action === "renew"
              ? "H-017 confirmed once. One place held."
              : "H-017 is already confirmed. The desk has one hold. No second request was sent.";
          button("renew").hidden = accepted;
          set(id("verified-text"), msg);
          id("verified-text").toggleAttribute("data-done", accepted);
          set(
            id("verification"),
            accepted
              ? "A13 · 17:00　 /　 1 held for this request"
              : "A13 · 17:00　 /　 0 held for this request",
          );
          note(here, msg, accepted);
        }
        if (action === "compare") note(here, "Check whether 17:30 in the South pool works. No place held.");
        if (action === "refer") {
          button("refer").hidden = true;
          set(id("race-note"), "In the handover. Ask before changing class or pool. No place held.");
          note(here, "Ask about 17:30 open practice in the South pool. No place held.");
        }
        if (["review", "finish", "undo"].includes(action)) {
          const done = action === "finish";
          button("finish").hidden = done;
          button("undo").hidden = !done;
          id("one-change").hidden = done;
          const msg = done
            ? "A13 checked. All three checked once."
            : action === "undo"
              ? "A13 reopened. The other two checks are unchanged."
              : "";
          set(id("partial-status"), msg);
          id("partial-status").toggleAttribute("data-done", done);
          note(here, done ? msg : initial.partial, done);
        }
        set(id("shift-announcement"), log.get(here).words);
        a.tabIndex = -1;
        a.focus({ preventScroll: true });
        a.scrollIntoView({ block: "nearest", behavior: "instant" });
      }
      for (const b of all("[data-scene]")) b.onclick = () => pick(b.dataset.scene);
      for (const b of all("[data-step]", id("shift"))) b.onclick = () => step(b.dataset.step);
      id("next-exercise").onclick = () => pick(keys[(keys.indexOf(here) + 1) % keys.length], false, true);
      id("see-handover").onclick = () => pick("handover", false, true);
      const reset = () => {
        log.clear();
        for (const k of keys) begin(k);
        here = keys[0];
        refresh();
        write();
      };
      reset();
      return {
        reset,
        pick,
        refresh,
        enter() {
          if (!log.size && here !== "handover") pick(here);
        },
      };
    }
    function makeGuide() {
      const query = id("manual-term"),
        group = id("manual-group"),
        status = id("manual-state"),
        rail = one(".ww-manual12__rail");
      const detail = id("manual-detail"),
        screen = id("manual-preview");
      const rows = new Map(guidebook.map((d, i) => [d.name, { ...d, number: String(i + 1).padStart(2, "0") }]));
      const buttons = all("[data-part]", rail);
      let part = "button",
        shown = "",
        signature = "";
      function renderWith(d) {
        const key = [part, root.dataset.snippet].join("/");
        if (shown === key) return;
        shown = key;
        set(id("manual-title"), d.title);
        set(id("manual-rule"), d.rule);
        set(id("manual-avoid"), d.avoid);
        set(id("manual-sector"), d.number + "   /   " + d.task);
        set(id("manual-badge"), d.status);

        set(id("manual-path"), d.path);
        id("manual-open").href = "../../" + d.path;
        id("manual-guide").href = "../../" + d.path.replace(/\.html$/, ".prompt.md");
        set(id("manual-code"), d.snippet);
        const t = document.createElement("template");
        // Only local, versioned fragments from the manifest enter the preview.
        t.innerHTML = d.snippet;
        for (const img of all("img", t.content)) {
          const logos = all("img", id("brand-library"));
          img.src = logos[Number(img.getAttribute("src").includes("mark/walking-whale-navigation"))].src;
        }
        for (const n of all("*", t.content)) {
          for (const a of [
            "id",
            "name",
            "href",
            "for",
            "aria-labelledby",
            "aria-describedby",
            "aria-controls",
            "autofocus",
            "tabindex",
          ])
            n.removeAttribute(a);
        }
        screen.replaceChildren(t.content);

        id("code-fold").open = root.dataset.snippet === "s1";
        set(id("related"), rows.get(d.related).title + " →");
        resetCopy(detail);
      }
      function draw() {
        const byName = root.dataset.lookup === "g2";
        const terms = query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
        const ordered = buttons.slice().sort((a, b) => {
          const l = rows.get(a.dataset.part),
            r = rows.get(b.dataset.part);
          return byName ? l.title.localeCompare(r.title, "en") : Number(l.number) - Number(r.number);
        });
        if (signature !== String(byName)) {
          rail.append(...ordered);
          signature = String(byName);
        }
        let available = [];
        for (const b of ordered) {
          const d = rows.get(b.dataset.part);
          const words = [d.zh, d.verb, d.name, d.title, d.rule, d.task, d.avoid, d.status, d.path]
            .join(" ")
            .toLowerCase();
          b.hidden = !(
            (!group.value || group.value === d.task) &&
            (!status.value || status.value === d.status) &&
            terms.every((t) => words.includes(t))
          );
          if (!b.hidden) available.push(d.name);
        }
        if (!available.includes(part) && available.length) part = available[0];
        for (const b of buttons) {
          if (b.dataset.part === part) b.setAttribute("aria-current", "true");
          else b.removeAttribute("aria-current");
        }
        id("manual-miss").hidden = !!available.length;
        detail.hidden = rail.hidden = !available.length;
        set(id("found-parts"), available.length + " of " + rows.size + "　 /　 " + (byName ? "Name" : "Task"));
        id("show-parts").hidden = !status.value && !group.value && !terms.length;
        id("erase-manual-term").hidden = !query.value;
        if (available.length) renderWith(rows.get(part));
      }
      function jump(k) {
        part = k;
        draw();
        const n = id("manual-title");
        n.focus({ preventScroll: true });
        const title = detail.getBoundingClientRect();
        if (title.top < 130 || title.top > innerHeight * 0.48)
          detail.scrollIntoView({ block: "start", behavior: "instant" });
      }
      function clear() {
        query.value = group.value = status.value = "";
      }
      const reset = () => {
        part = "button";
        shown = "";
        clear();
        rail.scrollTop = 0;
        draw();
      };
      for (const b of buttons) b.onclick = () => jump(b.dataset.part);
      query.oninput =
        group.onchange =
        status.onchange =
          () => {
            rail.scrollTop = 0;
            draw();
          };
      id("show-parts").onclick = id("manual-all").onclick = () => {
        clear();
        draw();
        query.focus();
      };
      id("part-top").onclick = () => {
        one('[aria-current="true"]', rail)?.focus();
      };
      id("related").onclick = () => {
        const k = rows.get(part).related;
        clear();
        jump(k);
      };
      function sample(task) {
        clear();
        shown = "";
        part = task === "recipe" ? "table" : task === "snippet" ? "button" : "layout";
        rail.scrollTop = 0;
        draw();
      }
      return { draw, reset, sample };
    }
    function printRoom() {
      const book = id("papers"),
        sheets = all("[data-sheet]", book),
        keys = sheets.map((n) => n.dataset.sheet),
        selector = id("choose-paper");
      const single = id("black-only");
      let page = "profile",
        ink = false,
        choice = null;
      function fit() {
        book.dataset.size = choice || (book.clientWidth && book.clientWidth < 575 ? "read" : "proof");
        for (const n of all("[data-paper-view]")) pressed(n, n.dataset.paperView === book.dataset.size);
      }
      function refresh() {
        selector.value = page;
        book.dataset.selected = page;
        id("cover-choice").hidden = page !== "cover";
        for (const n of sheets) {
          n.toggleAttribute("data-present", n.dataset.sheet === page);
          n.toggleAttribute("data-black", ink || ["estimate", "agreement", "sign"].includes(n.dataset.sheet));
        }
        const only = ["estimate", "agreement", "sign"].includes(page);
        single.disabled = only;
        pressed(single, only || ink);
        set(single, only ? "Black ink only" : ink ? "Black ink ✓" : "Black ink");
        for (const b of all("[data-pick-page]")) {
          if (b.dataset.pickPage === page) b.setAttribute("aria-current", "page");
          else b.removeAttribute("aria-current");
        }
        const j = keys.indexOf(page);
        id("paper-prev").disabled = j === 0;
        id("paper-next").disabled = j === keys.length - 1;
        set(id("paper-number"), "0" + (j + 1) + " / 08");
        fit();
      }
      function choose(k, move = false) {
        if (!keys.includes(k)) return;
        page = k;
        refresh();
        if (move) {
          const bar = one(".ww-papers12__strip");
          bar.scrollIntoView({ block: "start", behavior: "instant" });
          const n = one("[data-present] h2", book);
          n.tabIndex = -1;
          n.focus({ preventScroll: true });
        }
      }
      function reset() {
        ink = false;
        choice = null;
        choose("profile");
      }
      function sample(k) {
        ink = false;
        choice = null;
        choose(k === "header" ? "agreement" : k);
      }
      for (const n of all("[data-paper-view]"))
        n.onclick = () => {
          choice = n.dataset.paperView;
          fit();
        };
      single.onclick = () => {
        ink = !ink;
        refresh();
      };
      selector.onchange = () => choose(selector.value);
      for (const n of all("[data-pick-page]")) n.onclick = () => choose(n.dataset.pickPage, true);
      id("paper-prev").onclick = () => choose(keys[keys.indexOf(page) - 1], true);
      id("paper-next").onclick = () => choose(keys[keys.indexOf(page) + 1], true);
      id("print-all").onclick = () => window.print();
      new ResizeObserver(fit).observe(book);
      reset();
      return { reset, refresh, fit, sample, choose };
    }
    const host = () => null;
    const inline = () => false;
    const box = () => host() || window;
    const offset = () => (host() ? host().scrollTop : scrollY);
    const pages = Object.fromEntries(
      ["index", "case", "essay", "desk", "short-note", "pass", "shift", "manual", "papers"].map((k) => [
        k,
        id(k),
      ]),
    );
    const currentView = () => view;
    const lastOffset = (k) => (view === k ? offset() : memory[k] || 0);
    const area = (k) =>
      ["case", "essay", "short-note", "pass"].includes(k) ? "index" : k === "shift" ? "desk" : k;
    const memory = Object.create(null);
    const scroll = (y) => {
      if (!inline()) box().scrollTo({ top: Math.max(0, y), behavior: "instant" });
    };
    function resetCopy(section) {
      for (const n of all("[data-copy-kind]", section)) {
        one("label", n).hidden = true;
        one("textarea", n).value = "";
        set(one("small", n), "");
      }
    }
    function copyState() {
      for (const key of all("[data-copy12]"))
        key.onclick = async () => {
          const group = key.closest("[data-copy-kind]");
          const kind = group.dataset.copyKind;
          const value =
            kind === "intro"
              ? id("short-message").textContent
              : kind === "shift"
                ? id("shift-memo").textContent
                : kind === "path"
                  ? id("manual-path").textContent
                  : id("manual-code").textContent;
          const state = one("small", group),
            tip = one("label", group),
            t = one("textarea", group);
          if (!value) return;
          try {
            await navigator.clipboard.writeText(value);
            set(state, "Copied.");
            tip.hidden = true;
          } catch {
            tip.hidden = false;
            t.value = value;
            t.focus();
            t.select();
            t.setSelectionRange(0, t.value.length);
            set(state, "Selected. Use Copy on your device.");
          }
        };
    }
    let view = "",
      lastTrigger = null,
      backTo = null;
    function attributes(values) {
      for (const [k, v] of Object.entries(values)) root.dataset[k] = v;
    }
    attributes(choices);
    root.dataset.online = "";
    for (const btn of all("[data-erase]")) {
      const input = id(btn.dataset.erase);
      btn.id = "erase-" + input.id;
      btn.onclick = () => {
        input.value = "";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.focus();
      };
    }
    const shelf = library(),
      workshop = shiftDesk(),
      manual = makeGuide(),
      print = printRoom();
    copyState();
    function doPage(k) {
      root.dataset.page = k;
      for (const [name, n] of Object.entries(pages)) n.hidden = k !== name;
      for (const a of all(".ww-book__nav [data-page]")) {
        if (a.dataset.page === area(k)) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      }
      const reading = k === "case" || k === "essay";
      one(".ww-chapter-strip").hidden = !reading;
      id("book-menu").hidden = true;
      id("show-chapters").setAttribute("aria-expanded", "false");
      view = k;
    }
    function syncRoom(k) {
      if (view && !inline()) memory[view] = offset();
      doPage(k);
    }
    function show(k, opts = {}) {
      if (!Object.hasOwn(pages, k) && records.some((d) => d.id === k)) {
        shelf.brief(k);
        k = "short-note";
      }
      if (!Object.hasOwn(pages, k)) k = "index";
      if (view && !inline() && !opts.quiet) {
        if (["case", "essay"].includes(view)) shelf.watch();
        memory[view] = offset();
      }
      if (id("desk-layer").open) journal.roster.dismiss(false);
      if (["case", "essay", "desk"].includes(k)) journal.open(k, { scroll: false });
      doPage(k);
      if (k === "index") shelf.refresh();
      if (k === "pass") {
        if (opts.article) shelf.refreshPass(opts.article);
        else shelf.compose();
      }
      if (k === "desk") journal.roster.refresh();
      if (k === "manual") manual.draw();
      if (k === "papers") print.refresh();
      if (k === "shift") {
        workshop.enter();
        workshop.refresh();
      }
      if (!opts.quiet) {
        const y = opts.restore ?? (opts.back ? memory[k] : 0);
        const dest =
          opts.back && lastTrigger?.isConnected && lastTrigger.getClientRects().length
            ? lastTrigger
            : y
              ? one(".ww-book__nav [aria-current]")
              : one("h1", pages[k]);
        if (dest && opts.focus !== false) dest.focus({ preventScroll: true });
        scroll(y || 0);
      }
      journal.refresh();
    }
    function request(k, opts = {}) {
      const old = view;
      const hash = opts.article ? "pass-" + opts.article : k;
      if (old !== k)
        try {
          history.pushState({ page: k }, "", "#" + hash);
        } catch {}
      if (opts.trigger) lastTrigger = opts.trigger;
      if (old === "index" && k !== "index") backTo = old;
      show(k, { ...opts, back: opts.back ?? (k === "index" && old !== "index" && backTo === "index") });
      if (opts.section) journal.go("#" + opts.section);
      if (opts.classTime) journal.roster.open(opts.classTime, false);
    }
    for (const b of all("[data-page]")) {
      if (!b.matches("a,button")) continue;
      b.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        request(b.dataset.page);
      });
    }
    id("read-top").onclick = () => {
      scroll(0);
      one(".ww-book__nav [aria-current]").focus({ preventScroll: true });
    };
    function reset() {
      shelf.reset();
      workshop.reset();
      journal.reset();
      manual.reset();
      print.reset();
      resetCopy(root);
      for (const k of Object.keys(memory)) delete memory[k];
      lastTrigger = backTo = null;
    }
    function apply(values) {
      attributes(values);
      shelf.refresh();
      manual.draw();
      print.refresh();
      workshop.refresh();
      if (view === "pass") shelf.compose();
    }
    function start(first) {
      function route(options) {
        const hash = location.hash.slice(1);
        if (hash.startsWith("pass-") && records.some((d) => d.id === hash.slice(5))) {
          show("pass", { ...options, article: hash.slice(5) });
        } else show(hash || first, options);
      }
      {
        window.addEventListener("popstate", () => route({ back: true }));
        route({ focus: false });
      }
    }
    shelf.reset();
    return {
      start,
      apply,
      get page() {
        return view;
      },
      refresh: () => {
        journal.refresh();
        print.fit();
      },
      closing: () => {
        if (id("desk-layer").open) journal.roster.dismiss(false);
      },
    };
  }
  const pages = makeEdition({
    shelf: "i1",
    find: "f2",
    trail: "r2",
    jacket: "c1",
    intro: "d1",
    loading: "l1",
    race: "x1",
    partial: "p1",
    handover: "j1",
    lookup: "g1",
    recipe: "u1",
    snippet: "s2",
    meeting: "a1",
    plan: "w1",
    estimate: "q1",
    header: "b1",
    sign: "y1",
    empty: "e1",
    lost: "z1",
  });
  const papers = document.getElementById("papers");
  papers.dataset.cover = "v1";
  for (const key of ["empty", "lost", "cover"]) {
    const group = Array.from(document.querySelectorAll("[data-context-" + key + "]"));
    for (const b of group)
      b.onclick = () => {
        const value = b.getAttribute("data-context-" + key);
        if (key === "cover") papers.dataset.cover = value;
        else pages.apply({ [key]: value });
        for (const other of group) other.setAttribute("aria-pressed", String(b === other));
      };
  }
  pages.start("index");
  document.fonts.ready.then(() => {
    document.body.dataset.ready = "true";
    pages.refresh();
  });
})(walkingWhaleParts);
