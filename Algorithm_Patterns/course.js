"use strict";

for (const trace of document.querySelectorAll("[data-trace]")) {
    const steps = [...trace.querySelectorAll("tbody tr")];
    const controls = trace.querySelector(".controls");
    const previous = controls.querySelector("[data-previous]");
    const next = controls.querySelector("[data-next]");
    const all = controls.querySelector("[data-all]");
    const status = controls.querySelector("[role=status]");
    let step = 0;
    let showingAll = true;

    function render() {
        steps.forEach((row, index) => {
            row.hidden = !showingAll && index !== step;
        });
        previous.setAttribute("aria-disabled", String(showingAll || step === 0));
        next.setAttribute("aria-disabled", String(!showingAll && step === steps.length - 1));
        all.setAttribute("aria-disabled", String(showingAll));
        next.textContent = showingAll ? "Start trace" : "Next step";
        status.textContent = showingAll ? `${steps.length} steps` : `Step ${step + 1} of ${steps.length}`;
    }

    previous.addEventListener("click", () => {
        if (!showingAll && step > 0) {
            step -= 1;
            render();
        }
    });
    next.addEventListener("click", () => {
        if (showingAll) {
            showingAll = false;
            step = 0;
        } else if (step < steps.length - 1) {
            step += 1;
        }
        render();
    });
    all.addEventListener("click", () => {
        showingAll = true;
        render();
    });

    render();
    controls.hidden = false;
}
