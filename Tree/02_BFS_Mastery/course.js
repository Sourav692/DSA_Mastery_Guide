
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

(()=>{const data={"flat": [{"title": "Initialize queue", "desc": "Root 1 enqueue। এখনও কোনো node process হয়নি।", "queue": [1], "visited": [], "current": null, "level": null, "remaining": null, "output": []}, {"title": "Dequeue 1", "desc": "Front থেকে 1 সরিয়ে process করলাম।", "queue": [], "visited": [1], "current": 1, "level": 0, "remaining": null, "output": [1]}, {"title": "Enqueue 2", "desc": "Node 1-এর child 2 queue-এর rear-এ যোগ হলো।", "queue": [2], "visited": [1], "current": 1, "level": 0, "remaining": null, "output": [1]}, {"title": "Enqueue 3", "desc": "Node 1-এর child 3 queue-এর rear-এ যোগ হলো।", "queue": [2, 3], "visited": [1], "current": 1, "level": 0, "remaining": null, "output": [1]}, {"title": "Finish node 1", "desc": "Current node finished; next queued node will be processed.", "queue": [2, 3], "visited": [1], "current": null, "level": null, "remaining": null, "output": [1]}, {"title": "Dequeue 2", "desc": "Front থেকে 2 সরিয়ে process করলাম।", "queue": [3], "visited": [1, 2], "current": 2, "level": 1, "remaining": null, "output": [1, 2]}, {"title": "Enqueue 4", "desc": "Node 2-এর child 4 queue-এর rear-এ যোগ হলো।", "queue": [3, 4], "visited": [1, 2], "current": 2, "level": 1, "remaining": null, "output": [1, 2]}, {"title": "Enqueue 5", "desc": "Node 2-এর child 5 queue-এর rear-এ যোগ হলো।", "queue": [3, 4, 5], "visited": [1, 2], "current": 2, "level": 1, "remaining": null, "output": [1, 2]}, {"title": "Finish node 2", "desc": "Current node finished; next queued node will be processed.", "queue": [3, 4, 5], "visited": [1, 2], "current": null, "level": null, "remaining": null, "output": [1, 2]}, {"title": "Dequeue 3", "desc": "Front থেকে 3 সরিয়ে process করলাম।", "queue": [4, 5], "visited": [1, 2, 3], "current": 3, "level": 1, "remaining": null, "output": [1, 2, 3]}, {"title": "Enqueue 6", "desc": "Node 3-এর child 6 queue-এর rear-এ যোগ হলো।", "queue": [4, 5, 6], "visited": [1, 2, 3], "current": 3, "level": 1, "remaining": null, "output": [1, 2, 3]}, {"title": "Finish node 3", "desc": "Current node finished; next queued node will be processed.", "queue": [4, 5, 6], "visited": [1, 2, 3], "current": null, "level": null, "remaining": null, "output": [1, 2, 3]}, {"title": "Dequeue 4", "desc": "Front থেকে 4 সরিয়ে process করলাম।", "queue": [5, 6], "visited": [1, 2, 3, 4], "current": 4, "level": 2, "remaining": null, "output": [1, 2, 3, 4]}, {"title": "Finish node 4", "desc": "Current node finished; next queued node will be processed.", "queue": [5, 6], "visited": [1, 2, 3, 4], "current": null, "level": null, "remaining": null, "output": [1, 2, 3, 4]}, {"title": "Dequeue 5", "desc": "Front থেকে 5 সরিয়ে process করলাম।", "queue": [6], "visited": [1, 2, 3, 4, 5], "current": 5, "level": 2, "remaining": null, "output": [1, 2, 3, 4, 5]}, {"title": "Finish node 5", "desc": "Current node finished; next queued node will be processed.", "queue": [6], "visited": [1, 2, 3, 4, 5], "current": null, "level": null, "remaining": null, "output": [1, 2, 3, 4, 5]}, {"title": "Dequeue 6", "desc": "Front থেকে 6 সরিয়ে process করলাম।", "queue": [], "visited": [1, 2, 3, 4, 5, 6], "current": 6, "level": 2, "remaining": null, "output": [1, 2, 3, 4, 5, 6]}, {"title": "Finish node 6", "desc": "Current node finished; next queued node will be processed.", "queue": [], "visited": [1, 2, 3, 4, 5, 6], "current": null, "level": null, "remaining": null, "output": [1, 2, 3, 4, 5, 6]}, {"title": "Complete", "desc": "Queue empty → traversal ends.", "queue": [], "visited": [1, 2, 3, 4, 5, 6], "current": null, "level": null, "remaining": null, "output": [1, 2, 3, 4, 5, 6]}], "levels": [{"title": "Initialize", "desc": "Queue contains root; no level started.", "queue": [1], "visited": [], "current": null, "level": 0, "remaining": 0, "output": []}, {"title": "Snapshot len(queue) = 1", "desc": "Level 0-এ ঠিক 1 nodes process করব।", "queue": [1], "visited": [], "current": null, "level": 0, "remaining": 1, "output": []}, {"title": "Process 1", "desc": "Current level-এ 0 node বাকি। Enqueued children পরের level-এর।", "queue": [2, 3], "visited": [1], "current": 1, "level": 0, "remaining": 0, "output": [[1]]}, {"title": "Commit level 0", "desc": "Level complete: [1]। পরের batch নতুন queue length থেকে শুরু হবে।", "queue": [2, 3], "visited": [1], "current": null, "level": 0, "remaining": 0, "output": [[1]]}, {"title": "Snapshot len(queue) = 2", "desc": "Level 1-এ ঠিক 2 nodes process করব।", "queue": [2, 3], "visited": [1], "current": null, "level": 1, "remaining": 2, "output": [[1]]}, {"title": "Process 2", "desc": "Current level-এ 1 node বাকি। Enqueued children পরের level-এর।", "queue": [3, 4, 5], "visited": [1, 2], "current": 2, "level": 1, "remaining": 1, "output": [[1], [2]]}, {"title": "Process 3", "desc": "Current level-এ 0 node বাকি। Enqueued children পরের level-এর।", "queue": [4, 5, 6], "visited": [1, 2, 3], "current": 3, "level": 1, "remaining": 0, "output": [[1], [2, 3]]}, {"title": "Commit level 1", "desc": "Level complete: [2, 3]। পরের batch নতুন queue length থেকে শুরু হবে।", "queue": [4, 5, 6], "visited": [1, 2, 3], "current": null, "level": 1, "remaining": 0, "output": [[1], [2, 3]]}, {"title": "Snapshot len(queue) = 3", "desc": "Level 2-এ ঠিক 3 nodes process করব।", "queue": [4, 5, 6], "visited": [1, 2, 3], "current": null, "level": 2, "remaining": 3, "output": [[1], [2, 3]]}, {"title": "Process 4", "desc": "Current level-এ 2 node বাকি। Enqueued children পরের level-এর।", "queue": [5, 6], "visited": [1, 2, 3, 4], "current": 4, "level": 2, "remaining": 2, "output": [[1], [2, 3], [4]]}, {"title": "Process 5", "desc": "Current level-এ 1 node বাকি। Enqueued children পরের level-এর।", "queue": [6], "visited": [1, 2, 3, 4, 5], "current": 5, "level": 2, "remaining": 1, "output": [[1], [2, 3], [4, 5]]}, {"title": "Process 6", "desc": "Current level-এ 0 node বাকি। Enqueued children পরের level-এর।", "queue": [], "visited": [1, 2, 3, 4, 5, 6], "current": 6, "level": 2, "remaining": 0, "output": [[1], [2, 3], [4, 5, 6]]}, {"title": "Commit level 2", "desc": "Level complete: [4, 5, 6]। পরের batch নতুন queue length থেকে শুরু হবে।", "queue": [], "visited": [1, 2, 3, 4, 5, 6], "current": null, "level": 2, "remaining": 0, "output": [[1], [2, 3], [4, 5, 6]]}, {"title": "Complete", "desc": "Queue empty; all levels returned.", "queue": [], "visited": [1, 2, 3, 4, 5, 6], "current": null, "level": 3, "remaining": 0, "output": [[1], [2, 3], [4, 5, 6]]}]};for(const root of document.querySelectorAll(".bfs-viewer")){const states=data[root.dataset.viewer];if(!states)continue;const el=s=>root.querySelector("[data-"+s+"]");let pos=0,timer=null;function stop(){if(timer!==null){clearInterval(timer);timer=null}el("play").textContent="Play"}function show(i){pos=Math.max(0,Math.min(i,states.length-1));const s=states[pos];el("step").textContent="Step "+(pos+1)+" / "+states.length;el("event").textContent=s.title;el("desc").textContent=s.desc;el("range").value=pos;el("level").textContent=s.level??"—";el("remaining").textContent=s.remaining??"—";el("output").textContent=JSON.stringify(s.output);el("queue").replaceChildren(...s.queue.map(n=>{const span=document.createElement("span");span.textContent=n;return span}));if(!s.queue.length)el("queue").textContent="Empty";root.querySelectorAll("[data-bfs-node]").forEach(g=>{const n=Number(g.dataset.bfsNode);g.querySelector("circle").setAttribute("fill",s.current===n?"#f8d28a":s.queue.includes(n)?"#b8d6fa":s.visited.includes(n)?"#bce7cb":"#e5e7eb")});el("prev").disabled=pos===0;el("next").disabled=pos===states.length-1;if(pos===states.length-1)stop()}el("prev").onclick=()=>{stop();show(pos-1)};el("next").onclick=()=>{stop();show(pos+1)};el("reset").onclick=()=>{stop();show(0)};el("range").oninput=e=>{stop();show(+e.target.value)};el("play").onclick=()=>{if(timer!==null){stop();return}if(pos===states.length-1)show(0);el("play").textContent="Pause";timer=setInterval(()=>show(pos+1),900)};window.addEventListener("hashchange",stop);show(0)}})();
