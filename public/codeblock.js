(() => {
  const codeBlocks = document.querySelectorAll("pre.astro-code");
  codeBlocks.forEach((pre) => {
    const wrapper = document.createElement("div");
    wrapper.className = "code-block-wrapper";
    pre.parentNode?.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);

    const actions = document.createElement("div");
    actions.className = "code-actions";

    // Wrap Button
    const wrapButton = document.createElement("button");
    wrapButton.className = "code-action-button wrap-button";
    wrapButton.title = "auto wrap";
    wrapButton.tabIndex = -1;
    wrapButton.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="wrap-icon"><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="12" x2="15" y2="12"></line><line x1="3" y1="18" x2="21" y2="18"></line><polyline points="16 12 21 17 16 22"></polyline></svg>
  `;

    const code = pre.querySelector("code");
    if (code) {
      const lines = code.querySelectorAll(".line");
      if (lines.length <= 2) {
        pre.classList.add("is-wrapped");
        wrapButton.classList.add("active");
      }
    }

    wrapButton.addEventListener("click", () => {
      pre.classList.toggle("is-wrapped");
      wrapButton.classList.toggle("active");
    });

    // Copy Button
    const copyButton = document.createElement("button");
    copyButton.className = "code-action-button copy-button";
    copyButton.title = "copy to clipboard";
    copyButton.tabIndex = -1;
    copyButton.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" class="copy-icon"><g class="copy-outline"><g fill="currentColor" fill-rule="evenodd" class="Vector" clip-rule="evenodd"><path d="M2 11.667a3.4 3.4 0 0 1 3.4-3.4h2.205v2H5.4a1.4 1.4 0 0 0-1.4 1.4v7.2a1.4 1.4 0 0 0 1.4 1.4h7.2a1.4 1.4 0 0 0 1.4-1.4v-1.8h2v1.8a3.4 3.4 0 0 1-3.4 3.4H5.4a3.4 3.4 0 0 1-3.4-3.4z"/><path d="M10 3h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4m0 2a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z"/></g></g></svg>
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="check-icon hidden"><polyline points="20 6 9 17 4 12"></polyline></svg>
  `;
    copyButton.addEventListener("click", async () => {
      const code = pre.querySelector("code");
      if (!code) return;
      try {
        await navigator.clipboard.writeText(code.textContent || "");
        const copyIcon = copyButton.querySelector(".copy-icon");
        const checkIcon = copyButton.querySelector(".check-icon");

        copyIcon?.classList.add("hidden");
        checkIcon?.classList.remove("hidden");
        copyButton.classList.add("copied");

        setTimeout(() => {
          copyIcon?.classList.remove("hidden");
          checkIcon?.classList.add("hidden");
          copyButton.classList.remove("copied");
        }, 2000);
      } catch (_e) {}
    });

    actions.appendChild(wrapButton);
    actions.appendChild(copyButton);
    wrapper.appendChild(actions);

    // Language Label
    const language = pre.getAttribute("data-language");
    if (language) {
      const langDisplay = document.createElement("div");
      langDisplay.className = "code-language-label";
      langDisplay.textContent = language;
      wrapper.appendChild(langDisplay);
    }
  });
})();
