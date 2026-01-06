// console.log("🚀 Product Options JS loaded (final fixed + editor safe)");

// (function () {
//   const INIT_FLAG = "__tpo_initialized__";

//   function initProductOptions() {
//     // 🔒 Global init guard
//     if (window[INIT_FLAG]) return;
//     window[INIT_FLAG] = true;

//     const containers = document.querySelectorAll("#product-options-app");
//     if (!containers.length) {
//       console.warn("[TPO] No app containers found");
//       return;
//     }

//     // 🧠 Detect Theme Editor
//     const isEditor =
//       window.Shopify && window.Shopify.designMode === true;

//     containers.forEach((container) => {
//       // Prevent duplicate per container
//       if (container.dataset.loaded === "true") return;
//       container.dataset.loaded = "true";

//       const productId = container.dataset.productId;
//       if (!productId) {
//         console.warn("[TPO] Missing productId");
//         return;
//       }

//       /* ============================
//          1️⃣ THEME EDITOR PLACEHOLDER
//          ============================ */
//       if (isEditor) {
//         container.innerHTML = `
//           <div style="
//             padding: 12px;
//             border: 1px dashed #c9c9c9;
//             background: #fafafa;
//             font-size: 14px;
//             color: #555;
//           ">
//             <strong>Product Options App</strong><br>
//             Options appear on the live product page.
//           </div>
//         `;
//         return;
//       }

//       /* ============================
//          2️⃣ LIVE STOREFRONT LOGIC
//          ============================ */

//       // Find MAIN Shopify add-to-cart form
//       const productForm = document.querySelector(
//         'form[action="/cart/add"][data-type="add-to-cart-form"]'
//       );

//       if (!productForm) {
//         console.warn("[TPO] Main product form not found");
//         return;
//       }

//       // Prevent duplicate injection
//       if (productForm.dataset.tpoInjected === "true") return;
//       productForm.dataset.tpoInjected = "true";

//       fetch(`/apps/product-options?productId=${productId}`)
//         .then((res) => {
//           if (!res.ok) throw new Error(`HTTP ${res.status}`);
//           return res.json();
//         })
//         .then((options) => {
//           if (!Array.isArray(options) || options.length === 0) {
//             console.log("[TPO] No options found");
//             return;
//           }

//           options.forEach((option) => {
//             if (option.type !== "text") return;

//             const wrapper = document.createElement("div");
//             wrapper.className = "tpo-field";
//             wrapper.style.marginBottom = "12px";

//             const label = document.createElement("label");
//             label.className = "tpo-label";
//             label.textContent =
//               option.name + (option.required ? " *" : "");
//             label.style.display = "block";
//             label.style.fontWeight = "600";

//             const input = document.createElement("input");
//             input.className = "tpo-input";
//             input.type = "text";
//             input.name = `properties[${option.name}]`; // ✅ Order properties
//             input.required = option.required;
//             input.style.width = "100%";
//             input.style.padding = "8px";
//             input.style.marginTop = "4px";

//             wrapper.appendChild(label);
//             wrapper.appendChild(input);

//             // Insert before Add to Cart button
//             const buttonWrapper =
//               productForm.querySelector(".product-form__buttons") ||
//               productForm.lastElementChild;

//             productForm.insertBefore(wrapper, buttonWrapper);
//           });

//           console.log("[TPO] Product options injected successfully");
//         })
//         .catch((err) => {
//           console.error("[TPO] Fetch failed:", err);
//         });
//     });
//   }

//   // Initial load
//   document.addEventListener("DOMContentLoaded", initProductOptions);

//   // Shopify dynamic section reload
//   document.addEventListener("shopify:section:load", initProductOptions);
// })();

// ********************************************************
// Dynamic Version
// ********************************************************

// console.log("🚀 Product Options JS loaded (multi-type support)");

// (function () {
//   const INIT_FLAG = "__tpo_initialized__";

//   async function uploadFile(file) {
//     const formData = new FormData();
//     formData.append("file", file);

//     const res = await fetch("/apps/product-options/upload", {
//       method: "POST",
//       body: formData,
//     });

//     if (!res.ok) {
//       throw new Error("File upload failed");
//     }

//     const data = await res.json();
//     return data.url;
//   }

//   function initProductOptions() {
//     if (window[INIT_FLAG]) return;
//     window[INIT_FLAG] = true;

//     const container = document.querySelector("#product-options-app");
//     if (!container) return;

//     const productId = container.dataset.productId;
//     if (!productId) return;

//     const productForm = document.querySelector(
//       'form[action="/cart/add"]'
//     );

//     if (!productForm) return;
//     if (productForm.dataset.tpoInjected === "true") return;
//     productForm.dataset.tpoInjected = "true";

//     fetch(`/apps/product-options?productId=${productId}`)
//       .then((res) => res.json())
//       .then((options) => {
//         if (!Array.isArray(options) || options.length === 0) return;

//         options.forEach((option) => {
//           const wrapper = document.createElement("div");
//           wrapper.className = "tpo-field";
//           wrapper.style.marginBottom = "12px";

//           const label = document.createElement("label");
//           label.textContent =
//             option.name + (option.required ? " *" : "");
//           label.style.display = "block";
//           label.style.fontWeight = "600";

//           wrapper.appendChild(label);

//           /* ---------------- TEXT ---------------- */
//           if (option.type === "text") {
//             const input = document.createElement("input");
//             input.type = "text";
//             input.name = `properties[${option.name}]`;
//             input.required = option.required;
//             input.style.width = "100%";

//             wrapper.appendChild(input);
//           }

//           /* ---------------- NUMBER ---------------- */
//           if (option.type === "number") {
//             const input = document.createElement("input");
//             input.type = "number";
//             input.name = `properties[${option.name}]`;
//             input.required = option.required;
//             input.style.width = "100%";

//             wrapper.appendChild(input);
//           }

//           /* ---------------- FILE ---------------- */
//           if (option.type === "file") {
//             const fileInput = document.createElement("input");
//             fileInput.type = "file";
//             fileInput.required = option.required;

//             const hiddenInput = document.createElement("input");
//             hiddenInput.type = "hidden";
//             hiddenInput.name = `properties[${option.name}]`;

//             const status = document.createElement("small");
//             status.style.display = "block";
//             status.style.marginTop = "4px";

//             fileInput.addEventListener("change", async () => {
//               if (!fileInput.files[0]) return;

//               status.textContent = "Uploading...";
//               status.style.color = "gray";

//               try {
//                 const url = await uploadFile(fileInput.files[0]);
//                 hiddenInput.value = url;

//                 status.textContent = "Uploaded ✓";
//                 status.style.color = "green";
//               } catch (e) {
//                 status.textContent = "Upload failed";
//                 status.style.color = "red";
//                 hiddenInput.value = "";
//               }
//             });

//             wrapper.appendChild(fileInput);
//             wrapper.appendChild(hiddenInput);
//             wrapper.appendChild(status);
//           }

//           const insertBefore =
//             productForm.querySelector(".product-form__buttons") ||
//             productForm.lastElementChild;

//           productForm.insertBefore(wrapper, insertBefore);
//         });

//         console.log("✅ Product options rendered");
//       })
//       .catch(console.error);
//   }

//   document.addEventListener("DOMContentLoaded", initProductOptions);
//   document.addEventListener("shopify:section:load", initProductOptions);
// })();


// ********************************************************
// Final Version with fixes
// ********************************************************

console.log("🚀 Product Options JS loaded (stable multi-type)");

(function () {
  const INIT_FLAG = "__tpo_initialized__";

  function initProductOptions() {
    if (window[INIT_FLAG]) return;
    window[INIT_FLAG] = true;

    const containers = document.querySelectorAll("#product-options-app");
    if (!containers.length) return;

    const isEditor = window.Shopify?.designMode === true;

    containers.forEach((container) => {
      if (container.dataset.loaded === "true") return;
      container.dataset.loaded = "true";

      const productId = container.dataset.productId;
      if (!productId) return;

      /* =========================
         THEME EDITOR PLACEHOLDER
         ========================= */
      if (isEditor) {
        container.innerHTML = `
          <div style="padding:12px;border:1px dashed #ccc;background:#fafafa">
            <strong>Product Options App</strong><br>
            Options appear on the live product page.
          </div>
        `;
        return;
      }

      const form = document.querySelector(
        'form[action="/cart/add"][data-type="add-to-cart-form"]'
      );

      if (!form || form.dataset.tpoInjected) return;
      form.dataset.tpoInjected = "true";

      fetch(`/apps/product-options?productId=${productId}`)
        .then((r) => r.json())
        .then((options) => {
          if (!Array.isArray(options) || !options.length) return;

          options.forEach((option) => {
            const wrap = document.createElement("div");
            wrap.style.marginBottom = "14px";

            const label = document.createElement("label");
            label.textContent =
              option.name + (option.required ? " *" : "");
            label.style.fontWeight = "600";

            wrap.appendChild(label);

            /* =========================
               TEXT / NUMBER
               ========================= */
            if (option.type === "text" || option.type === "number") {
              const input = document.createElement("input");
              input.type = option.type;
              input.name = `properties[${option.name}]`;
              input.required = option.required;
              input.style.width = "100%";
              input.style.padding = "8px";
              wrap.appendChild(input);
            }

            /* =========================
               FILE
               ========================= */
            if (option.type === "file") {
              const fileInput = document.createElement("input");
              fileInput.type = "file";

              const hidden = document.createElement("input");
              hidden.type = "hidden";
              hidden.name = `properties[${option.name}]`;

              const status = document.createElement("div");
              status.style.fontSize = "13px";
              status.style.marginTop = "4px";

              let uploading = false;

              fileInput.addEventListener("change", async () => {
                const file = fileInput.files[0];
                if (!file) return;

                uploading = true;
                status.textContent = "Uploading…";

                try {
                  const url = await uploadFile(file);
                  hidden.value = url;
                  status.textContent = "Uploaded ✔";
                } catch {
                  status.textContent = "Upload failed ❌";
                } finally {
                  uploading = false;
                }
              });

              // 🔒 Block cart submit while uploading
              form.addEventListener("submit", (e) => {
                if (uploading || !hidden.value) {
                  e.preventDefault();
                  alert("Please wait for file upload to finish.");
                }
              });

              wrap.appendChild(fileInput);
              wrap.appendChild(hidden);
              wrap.appendChild(status);
            }

            const insertBefore =
              form.querySelector(".product-form__buttons") ||
              form.lastElementChild;

            form.insertBefore(wrap, insertBefore);
          });
        })
        .catch(console.error);
    });
  }

  /* =========================
     FILE UPLOAD (APP PROXY)
     ========================= */
  async function uploadFile(file) {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/apps/product-options/upload", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) throw new Error("Upload failed");
    const data = await res.json();
    return data.url;
  }

  document.addEventListener("DOMContentLoaded", initProductOptions);
  document.addEventListener("shopify:section:load", initProductOptions);
})();
