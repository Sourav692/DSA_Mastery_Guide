
(() => {
  const lessons = [...document.querySelectorAll(".lesson")];
  if (document.body.dataset.single === "true") {
    const route = () => {
      const requested = location.hash.slice(1);
      if (requested === "main" && document.querySelector(".lesson[hidden]")) return;
      const target = document.getElementById(requested);
      const active = target?.closest(".lesson") || lessons[0];
      lessons.forEach(lesson => { lesson.hidden = lesson !== active; });
      document.querySelectorAll("[data-page]").forEach(link => {
        if (link.dataset.page === active.id) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });
      document.title = active.querySelector("h1").textContent + " | " + document.body.dataset.course + " Interview Prep";
    };
    window.addEventListener("hashchange", () => {
      route();
      if (lessons.some(lesson => "#" + lesson.id === location.hash)) {
        window.scrollTo(0, 0);
        document.querySelector(".lesson:not([hidden]) h1").focus({preventScroll:true});
      } else {
        document.getElementById(location.hash.slice(1))?.scrollIntoView();
      }
      const menu = document.querySelector(".mobile-menu");
      if (menu) menu.open = false;
    });
    route();
  }

  document.querySelectorAll("[data-print]").forEach(button => {
    button.addEventListener("click", () => window.print());
  });

  const practice = document.querySelector("#practice");
  if (!practice) return;
  const drills = [...practice.querySelectorAll(".drill")];
  const navigation = practice.querySelector(".drill-nav");
  const status = navigation.querySelector(".drill-status");
  const previous = navigation.querySelector('[data-shift="-1"]');
  const next = navigation.querySelector('[data-shift="1"]');
  let position = 0;

  function showDrill(index) {
    position = index;
    drills.forEach((drill, current) => { drill.hidden = current !== index; });
    previous.disabled = index === 0;
    next.disabled = index === drills.length - 1;
    status.textContent = "Drill " + (index + 1) + " of " + drills.length;
  }

  navigation.hidden = false;
  navigation.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
      showDrill(position + Number(button.dataset.shift));
      drills[position].querySelector("h2").focus();
    });
  });

  drills.forEach(drill => {
    drill.querySelector("h2").tabIndex = -1;
    const solution = drill.querySelector(".solution");
    solution.hidden = true;
    drill.querySelector("form").addEventListener("submit", event => {
      event.preventDefault();
      const selected = drill.querySelector("input:checked");
      if (!selected) return;
      const correct = Number(selected.value) === Number(drill.dataset.answer);
      drill.querySelector(".feedback").textContent = correct
        ? "Correct approach. Compare your helper contract with the solution."
        : "Try again with the hint, or compare your choice with the solution.";
      solution.hidden = false;
    });
  });
  showDrill(0);
})();

(() => {
  document.querySelectorAll(".table-wrap").forEach(wrap => {
    const headers=[...wrap.querySelectorAll("thead th")].map(n=>n.textContent);
    const patterns=[["Step","Event"],["Node 2-এর frame","Preorder"],["Node","Remaining before current"],["Node","Left height"],["Event","path after event"],["Node","Usable L"],["Call (inorder inclusive)","Next pre value"]];
    if(!patterns.some(pair=>pair.every((s,i)=>s===headers[i])))return;
    const rows=[...wrap.querySelectorAll("tbody tr")];if(!rows.length)return;
    const controls=document.createElement("div");controls.className="trace-controls";
    const status=document.createElement("span");status.className="trace-status";status.setAttribute("aria-live","polite");
    function btn(text,fn){const b=document.createElement("button");b.type="button";b.textContent=text;b.addEventListener("click",fn);return b}
    let pos=0;
    const prev=btn("Previous step",()=>show(pos-1,true)), next=btn("Next step",()=>show(pos+1,true)), reset=btn("Reset",()=>show(0,true));
    controls.append(prev,next,reset,status);wrap.before(controls);
    function show(i,move){pos=Math.max(0,Math.min(i,rows.length-1));rows.forEach((r,j)=>{r.classList.toggle("trace-row-active",j===pos);if(j===pos)r.setAttribute("aria-current","step");else r.removeAttribute("aria-current")});status.textContent="Step "+(pos+1)+" / "+rows.length;prev.disabled=pos===0;next.disabled=pos===rows.length-1;if(move)rows[pos].scrollIntoView({block:"nearest",inline:"nearest"});}
    show(0,false);
  });
})();
