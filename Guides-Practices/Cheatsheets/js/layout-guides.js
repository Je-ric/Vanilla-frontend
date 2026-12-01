const layoutGuide = document.querySelector("[data-layout-guide]");

if (layoutGuide) {
    const kind = layoutGuide.dataset.layoutGuide;
    const preview = layoutGuide.querySelector("[data-preview]");
    const stage = layoutGuide.querySelector(".lab-stage");
    const controls = Object.fromEntries(
        [...layoutGuide.querySelectorAll("[data-control]")].map((control) => [control.dataset.control, control]),
    );
    const defaults = Object.fromEntries(
        Object.entries(controls).map(([key, control]) => [
            key,
            control.type === "checkbox" ? control.checked : control.value,
        ]),
    );
    const itemSizes = { shrink: "0 1 96px", fixed: "0 0 96px", grow: "1 1 96px" };
    const presets =
        kind === "flex"
            ? {
                  toolbar: {
                      values: { direction: "row", wrap: "nowrap", justify: "space-between", align: "center" },
                      explanation: "Toolbar: share free horizontal space between items. Try a narrower container next.",
                  },
                  stack: {
                      values: { direction: "column", wrap: "nowrap", justify: "flex-start", align: "stretch" },
                      explanation:
                          "Vertical stack: the main axis points down. Justify content now controls vertical spacing.",
                  },
                  tags: {
                      values: {
                          direction: "row",
                          wrap: "wrap",
                          align: "center",
                          content: "flex-start",
                          sizing: "fixed",
                          count: "8",
                          width: "65",
                          gap: "8",
                      },
                      explanation:
                          "Wrapping tags: each item starts at 96px and new lines form as needed. Change the width or Align content.",
                  },
                  stretch: {
                      values: { direction: "row", wrap: "nowrap", align: "stretch", sizing: "grow" },
                      explanation:
                          "Stretch items: automatic heights can fill the cross axis, while grow shares the main-axis space.",
                  },
              }
            : {
                  cards: {
                      values: { mode: "responsive", count: "6", span: false },
                      explanation:
                          "Responsive cards: auto-fit chooses the column count. Narrow the container and watch the track count.",
                  },
                  centered: {
                      values: {
                          mode: "fixed",
                          columns: "3",
                          rows: "2",
                          count: "6",
                          justify: "center",
                          align: "center",
                          content: "center",
                      },
                      explanation:
                          "Center fixed tracks: the 100px columns can leave free space. Compare Justify tracks with Align items.",
                  },
                  featured: {
                      values: { mode: "fraction", columns: "3", rows: "2", count: "5", span: true },
                      explanation:
                          "Featured card: item 1 spans two columns. The remaining items auto-place around that larger area.",
                  },
                  implicit: {
                      values: { mode: "fraction", columns: "2", rows: "1", count: "8", span: false },
                      explanation:
                          "Implicit rows: only one row is explicit, but eight items need more tracks. Extra rows use grid-auto-rows.",
                  },
              };

    function applyValues(values) {
        for (const [key, value] of Object.entries({ ...defaults, ...values })) {
            if (controls[key].type === "checkbox") controls[key].checked = value;
            else controls[key].value = value;
        }
    }

    function readState() {
        const state = {};
        for (const [key, control] of Object.entries(controls)) {
            if (control.type === "checkbox") state[key] = control.checked;
            else if (control.type === "range") {
                state[key] = Math.max(Number(control.min), Math.min(Number(control.max), Number(control.value)));
            } else state[key] = control.value;
        }
        return state;
    }

    function updateItems(count) {
        if (preview.children.length === count) return;
        const items = Array.from({ length: count }, (_, index) => {
            const item = document.createElement("li");
            item.className = "layout-item";
            item.textContent = String(index + 1);
            return item;
        });
        preview.replaceChildren(...items);
    }

    function flexLineCount(direction) {
        const isRow = direction.startsWith("row");
        const bands = [];
        for (const item of preview.children) {
            const rect = item.getBoundingClientRect();
            const start = isRow ? rect.top : rect.left;
            const end = isRow ? rect.bottom : rect.right;
            const band = bands.find((candidate) => Math.min(end, candidate.end) - Math.max(start, candidate.start) > 1);
            if (band) {
                band.start = Math.min(band.start, start);
                band.end = Math.max(band.end, end);
            } else bands.push({ start, end });
        }
        return bands.length;
    }

    function updateObservation() {
        const state = readState();
        const observation = layoutGuide.querySelector("[data-observation]");
        if (kind === "flex") {
            const isRow = state.direction.startsWith("row");
            const lines = state.wrap === "nowrap" ? 1 : flexLineCount(state.direction);
            const mainAxis = isRow ? "horizontal" : "vertical";
            const crossAxis = isRow ? "vertical" : "horizontal";
            let message = `${state.count} items on ${lines} flex ${lines === 1 ? "line" : "lines"}. `;
            message += `Justify content acts on the ${mainAxis} main axis; Align items acts on the ${crossAxis} cross axis. `;
            message +=
                state.wrap === "nowrap"
                    ? "Align content has no effect because wrapping is off. "
                    : "Align content positions the flex line group; narrow the container to reveal more lines. ";
            if (state.sizing === "grow")
                message += "Growing items can consume the free space that Justify content would distribute.";
            if (state.direction.endsWith("reverse"))
                message += " Visual order is reversed; HTML reading order is unchanged.";
            observation.textContent = message;
        } else {
            const style = getComputedStyle(preview);
            const columns = style.gridTemplateColumns.split(/\s+/).filter((track) => parseFloat(track) > 0).length;
            const rows = style.gridTemplateRows.split(/\s+/).filter((track) => parseFloat(track) > 0).length;
            const implicit = Math.max(0, rows - state.rows);
            let message = `${columns} ${columns === 1 ? "column" : "columns"} and ${rows} row ${rows === 1 ? "track" : "tracks"}. `;
            message += `${state.rows} ${state.rows === 1 ? "row is" : "rows are"} explicit; ${implicit} additional ${implicit === 1 ? "row is" : "rows are"} implicit. `;
            if (state.mode === "fraction")
                message +=
                    "The 1fr columns share the available width, so Justify tracks may have no free space to distribute. ";
            if (state.mode === "responsive") message += "Auto-fit chooses the column count from the available width. ";
            if (state.mode === "fixed") {
                message += "Each column is fixed at 100px. ";
                const needed = columns * 100 + Math.max(0, columns - 1) * state.gap;
                if (needed > preview.clientWidth - 24)
                    message +=
                        "These tracks overflow the narrow container. Scroll the preview; start alignment keeps the leading edge reachable. ";
            }
            if (state.span) message += "Item 1 spans two columns.";
            observation.textContent = message;
        }
    }

    function render() {
        let state = readState();
        if (kind === "grid") {
            controls.columns.disabled = state.mode === "responsive";
            const canSpan = state.mode !== "responsive" && state.columns >= 2;
            controls.span.disabled = !canSpan;
            if (!canSpan) controls.span.checked = false;
            state = readState();
        }
        updateItems(state.count);
        for (const output of layoutGuide.querySelectorAll("[data-value]")) {
            const key = output.dataset.value;
            output.value =
                kind === "grid" && key === "columns" && state.mode === "responsive"
                    ? "auto"
                    : `${state[key]}${output.dataset.unit}`;
        }
        preview.style.width = `${state.width}%`;
        preview.style.gap = `${state.gap}px`;
        preview.style.justifyContent = state.justify;
        preview.style.alignItems = state.align;
        preview.style.alignContent = state.content;

        let css;
        if (kind === "flex") {
            preview.style.flexDirection = state.direction;
            preview.style.flexWrap = state.wrap;
            preview.style.setProperty("--item-flex", itemSizes[state.sizing]);
            const arrows = { row: "→", "row-reverse": "←", column: "↓", "column-reverse": "↑" };
            layoutGuide.querySelector("[data-main-axis]").textContent = `Main axis ${arrows[state.direction]}`;
            layoutGuide.querySelector("[data-cross-axis]").textContent =
                `Cross axis ${state.direction.startsWith("row") ? "↓" : "→"}`;
            css = `.demo-flex {\n    display: flex;\n    flex-direction: ${state.direction};\n    flex-wrap: ${state.wrap};\n    justify-content: ${state.justify};\n    align-items: ${state.align};\n    align-content: ${state.content};\n    gap: ${state.gap}px;`;
        } else {
            const columns =
                state.mode === "responsive"
                    ? "repeat(auto-fit, minmax(min(100%, 140px), 1fr))"
                    : `repeat(${state.columns}, ${state.mode === "fixed" ? "100px" : "minmax(0, 1fr)"})`;
            preview.style.gridTemplateColumns = columns;
            preview.style.gridTemplateRows = `repeat(${state.rows}, 72px)`;
            preview.style.gridAutoRows = "72px";
            preview.firstElementChild.classList.toggle("is-spanning", state.span);
            css = `.demo-grid {\n    display: grid;\n    grid-template-columns: ${columns};\n    grid-template-rows: repeat(${state.rows}, 72px);\n    grid-auto-rows: 72px;\n    justify-content: ${state.justify};\n    align-items: ${state.align};\n    align-content: ${state.content};\n    gap: ${state.gap}px;`;
        }
        css += `\n    width: ${state.width}%;\n    height: 320px;\n    box-sizing: border-box;\n    margin: 0;\n    padding: 12px;\n    list-style: none;\n    border: 2px dashed #007bff;\n}\n\n.layout-item {\n    box-sizing: border-box;\n    min-width: 0;\n    min-height: 48px;\n    padding: ${kind === "flex" ? 12 : 8}px;\n    font-family: Arial, sans-serif;\n    font-size: 20px;\n    line-height: 1.2;\n    overflow-wrap: anywhere;`;
        if (kind === "flex") css += `\n    flex: ${itemSizes[state.sizing]};`;
        css += "\n}";
        if (kind === "flex") css += "\n\n.layout-item:nth-child(2) { font-size: 28px; }";
        if (kind === "grid" && state.span) css += "\n\n.demo-grid > .is-spanning { grid-column: span 2; }";
        layoutGuide.querySelector("[data-live-css]").textContent = css;
        const items = [...preview.children]
            .map((item) => `    <li class="${item.className}">${item.textContent}</li>`)
            .join("\n");
        layoutGuide.querySelector("[data-live-html]").textContent =
            `<ol class="demo-${kind}" role="list">\n${items}\n</ol>`;
        updateObservation();
    }

    function selectScenario(key) {
        layoutGuide.querySelectorAll("[data-preset]").forEach((button) => {
            button.setAttribute("aria-pressed", String(button.dataset.preset === key));
        });
    }

    for (const control of Object.values(controls)) {
        const eventName = control.tagName === "SELECT" || control.type === "checkbox" ? "change" : "input";
        control.addEventListener(eventName, () => {
            selectScenario(null);
            layoutGuide.querySelector("[data-scenario]").textContent =
                "Your custom layout. Change one property and compare its effect with the generated CSS.";
            render();
        });
    }
    for (const button of layoutGuide.querySelectorAll("[data-preset]")) {
        button.addEventListener("click", () => {
            const preset = presets[button.dataset.preset];
            applyValues(preset.values);
            selectScenario(button.dataset.preset);
            layoutGuide.querySelector("[data-scenario]").textContent = preset.explanation;
            render();
        });
    }
    layoutGuide.querySelector("[data-reset]").addEventListener("click", () => {
        applyValues(defaults);
        selectScenario(null);
        layoutGuide.querySelector("[data-scenario]").textContent =
            "Default layout restored. Change one property at a time.";
        render();
    });
    layoutGuide.querySelector(".lab-controls").disabled = false;
    layoutGuide.querySelectorAll("button[disabled]").forEach((button) => {
        button.disabled = false;
    });
    render();
    new ResizeObserver(updateObservation).observe(stage);
}
