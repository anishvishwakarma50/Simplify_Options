console.log("🚀 Product Options JS loaded (final fixed + editor safe)");

(function () {
  const INIT_FLAG = "__tpo_initialized__";

  function initProductOptions() {
    // 🔒 Global init guard
    if (window[INIT_FLAG]) return;
    window[INIT_FLAG] = true;

    const containers = document.querySelectorAll("#product-options-app");
    if (!containers.length) {
      console.warn("[TPO] No app containers found");
      return;
    }

    // 🧠 Detect Theme Editor
    const isEditor =
      window.Shopify && window.Shopify.designMode === true;

    containers.forEach((container) => {
      // Prevent duplicate per container
      if (container.dataset.loaded === "true") return;
      container.dataset.loaded = "true";

      const productId = container.dataset.productId;
      if (!productId) {
        console.warn("[TPO] Missing productId");
        return;
      }

      /* ============================
         1️⃣ THEME EDITOR PLACEHOLDER
         ============================ */
      if (isEditor) {
        container.innerHTML = `
          <div style="
            padding: 12px;
            border: 1px dashed #c9c9c9;
            background: #fafafa;
            font-size: 14px;
            color: #555;
          ">
            <strong>Product Options App</strong><br>
            Options appear on the live product page.
          </div>
        `;
        return;
      }

      /* ============================
         2️⃣ LIVE STOREFRONT LOGIC
         ============================ */

      // Find MAIN Shopify add-to-cart form
      const productForm = document.querySelector(
        'form[action="/cart/add"][data-type="add-to-cart-form"]'
      );

      if (!productForm) {
        console.warn("[TPO] Main product form not found");
        return;
      }

      // Prevent duplicate injection
      if (productForm.dataset.tpoInjected === "true") return;
      productForm.dataset.tpoInjected = "true";

      fetch(`/apps/product-options?productId=${productId}`)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((options) => {
          if (!Array.isArray(options) || options.length === 0) {
            console.log("[TPO] No options found");
            return;
          }

          options.forEach((option) => {
            if (option.type !== "text") return;

            const wrapper = document.createElement("div");
            wrapper.className = "tpo-field";
            wrapper.style.marginBottom = "12px";

            const label = document.createElement("label");
            label.className = "tpo-label";
            label.textContent =
              option.name + (option.required ? " *" : "");
            label.style.display = "block";
            label.style.fontWeight = "600";

            const input = document.createElement("input");
            input.className = "tpo-input";
            input.type = "text";
            input.name = `properties[${option.name}]`; // ✅ Order properties
            input.required = option.required;
            input.style.width = "100%";
            input.style.padding = "8px";
            input.style.marginTop = "4px";

            wrapper.appendChild(label);
            wrapper.appendChild(input);

            // Insert before Add to Cart button
            const buttonWrapper =
              productForm.querySelector(".product-form__buttons") ||
              productForm.lastElementChild;

            productForm.insertBefore(wrapper, buttonWrapper);
          });

          console.log("[TPO] Product options injected successfully");
        })
        .catch((err) => {
          console.error("[TPO] Fetch failed:", err);
        });
    });
  }

  // Initial load
  document.addEventListener("DOMContentLoaded", initProductOptions);

  // Shopify dynamic section reload
  document.addEventListener("shopify:section:load", initProductOptions);
})();
