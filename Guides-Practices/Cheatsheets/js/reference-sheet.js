document.documentElement.classList.toggle("embedded", window.self !== window.top);

const numberFormatter = new Intl.NumberFormat("en", { maximumSignificantDigits: 12 });

function updateCalculator(form) {
    const firstInput = form.elements.namedItem("first");
    const secondInput = form.elements.namedItem("second");
    const output = form.querySelector("output");
    const inputs = [firstInput, secondInput];

    form.classList.remove("has-error");
    inputs.forEach((input) => {
        input.removeAttribute("aria-invalid");
        const error = form.querySelector(`#${input.id}-error`);
        error.hidden = true;
        error.textContent = "";
    });

    const invalidInput = inputs.find((input) => input.validity.badInput);
    if (invalidInput) {
        showFieldError(form, invalidInput, "Enter a valid number.");
        output.textContent = "Enter valid numbers to calculate.";
        return;
    }

    if (inputs.some((input) => input.value === "")) {
        output.textContent = "Enter two numbers.";
        return;
    }

    const first = firstInput.valueAsNumber;
    const second = secondInput.valueAsNumber;
    if (!Number.isFinite(first) || !Number.isFinite(second)) {
        output.textContent = "Use numbers within the supported range.";
        form.classList.add("has-error");
        return;
    }

    if (form.dataset.calculator === "divide" && second === 0) {
        showFieldError(form, secondInput, "The second number must not be zero.");
        output.textContent = "Cannot divide by zero.";
        return;
    }

    let result;
    switch (form.dataset.calculator) {
        case "add":
            result = first + second;
            break;
        case "subtract":
            result = first - second;
            break;
        case "multiply":
            result = first * second;
            break;
        case "divide":
            result = first / second;
            break;
    }

    output.textContent = Number.isFinite(result)
        ? numberFormatter.format(result)
        : "Result is outside the supported number range.";
    form.classList.toggle("has-error", !Number.isFinite(result));
}

function showFieldError(form, input, message) {
    input.setAttribute("aria-invalid", "true");
    const error = form.querySelector(`#${input.id}-error`);
    error.textContent = message;
    error.hidden = false;
    form.classList.add("has-error");
}

document.querySelectorAll("[data-calculator]").forEach((form) => {
    form.addEventListener("input", () => updateCalculator(form));
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        updateCalculator(form);
    });
    form.addEventListener("reset", () => {
        // Native reset restores control values after the reset event finishes.
        requestAnimationFrame(() => updateCalculator(form));
    });
});

const inputExamples = document.querySelector("[data-input-examples]");
if (inputExamples) {
    const status = inputExamples.querySelector("[data-demo-status]");
    const range = inputExamples.querySelector('input[type="range"]');
    const rangeOutput = inputExamples.querySelector("[data-range-output]");

    range.addEventListener("input", () => {
        rangeOutput.value = range.value;
    });
    inputExamples.addEventListener("submit", (event) => {
        event.preventDefault();
        status.textContent = "The examples passed browser validation. Nothing was sent or saved.";
    });
    inputExamples.querySelector("[data-demo-button]").addEventListener("click", () => {
        status.textContent = "Example button clicked. Nothing was sent or saved.";
    });
    inputExamples.addEventListener("reset", () => {
        status.textContent = "Examples reset to their defaults. Nothing was sent or saved.";
        requestAnimationFrame(() => {
            rangeOutput.value = range.value;
        });
    });
    inputExamples.addEventListener("input", () => {
        status.textContent = "Practice only. Nothing is sent or saved.";
    });
}

const spacingStage = document.querySelector("[data-spacing-stage]");
if (spacingStage) {
    const marginRange = document.querySelector("#margin-range");
    const paddingRange = document.querySelector("#padding-range");

    function updateSpacing() {
        const margin = `${marginRange.value}px`;
        const padding = `${paddingRange.value}px`;
        spacingStage.style.setProperty("--demo-margin", margin);
        spacingStage.style.setProperty("--demo-padding", padding);
        document.querySelector("[data-margin-value]").value = margin;
        document.querySelector("[data-padding-value]").value = padding;
        document.querySelector("[data-spacing-code]").textContent =
            `.demo-box {\n    margin: ${margin};\n    padding: ${padding};\n    border: 2px solid #0056b3;\n}`;
    }

    marginRange.addEventListener("input", updateSpacing);
    paddingRange.addEventListener("input", updateSpacing);
    document.querySelector("[data-spacing-reset]").addEventListener("click", () => {
        marginRange.value = marginRange.defaultValue;
        paddingRange.value = paddingRange.defaultValue;
        updateSpacing();
    });
    updateSpacing();
}
