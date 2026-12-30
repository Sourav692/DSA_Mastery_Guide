"use strict";

// Hero trace: the algorithm from Core_Patterns/03_Sliding_Window/module-2.html, recording each step.
{
    const text = "abcabcbb";
    const steps = [];
    const lastSeen = {};
    let left = 0;
    let best = 0;
    [...text].forEach((ch, right) => {
        const previous = lastSeen[ch] ?? -1;
        const repeated = previous >= left;
        left = Math.max(left, previous + 1);
        lastSeen[ch] = right;
        best = Math.max(best, right - left + 1);
        steps.push({
            left, right, best,
            note: repeated
                ? `Read ${ch}. It is already in the window, so left moves to ${left}.`
                : `Read ${ch}. It is new, so the window grows to ${right - left + 1}.`,
        });
    });

    const run = document.getElementById("run");
    const cells = [...run.querySelectorAll(".cells li")];
    const button = run.querySelector("button");
    let at = 0;
    const show = () => {
        const step = steps[at];
        cells.forEach((cell, i) => cell.classList.toggle("in", i >= step.left && i <= step.right));
        for (const name of ["left", "right", "best"]) run.querySelector(`[data-var=${name}]`).textContent = step[name];
        run.querySelector(".say-step").textContent = step.note;
        button.textContent = at === steps.length - 1 ? "Start again" : "Next step";
    };
    button.addEventListener("click", () => { at = (at + 1) % steps.length; show(); });
    at = 2;
    show();
    button.hidden = false;
}

// Lesson search over the course index.
{
    const input = document.getElementById("q");
    const courses = [...document.querySelectorAll(".course")];
    input.parentElement.hidden = false;
    input.addEventListener("input", () => {
        const query = input.value.trim().toLowerCase();
        for (const course of courses) {
            const wholeCourse = course.querySelector("summary").firstChild.textContent.toLowerCase().includes(query);
            let hits = 0;
            for (const item of course.querySelectorAll("li")) {
                item.hidden = !wholeCourse && !item.textContent.toLowerCase().includes(query);
                hits += !item.hidden;
            }
            course.hidden = hits === 0;
            course.open = query !== "" && hits > 0;
        }
        for (const track of document.querySelectorAll(".track")) track.hidden = !track.querySelector(".course:not([hidden])");
        document.querySelector(".none").hidden = courses.some(course => !course.hidden);
    });
}

// Solved count, from the same record DSA_Problem_Tracker.html writes.
try {
    const progress = JSON.parse(localStorage.getItem("dsa-mastery-tracker-progress-v1")) ?? {};
    document.getElementById("solved").textContent = Object.values(progress).filter(state => state === "solved").length;
} catch { /* Storage blocked or unreadable: keep the 0 in the markup. */ }
