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
// console.log("🚀 Product Options JS loaded (stable multi-type)");

// (function () {
//   const INIT_FLAG = "__tpo_initialized__";

//   function initProductOptions() {
//     if (window[INIT_FLAG]) return;
//     window[INIT_FLAG] = true;

//     const containers = document.querySelectorAll("#product-options-app");
//     if (!containers.length) return;

//     const isEditor = window.Shopify?.designMode === true;

//     containers.forEach((container) => {
//       if (container.dataset.loaded === "true") return;
//       container.dataset.loaded = "true";

//       const productId = container.dataset.productId;
//       if (!productId) return;

//       /* =========================
//          THEME EDITOR PLACEHOLDER
//          ========================= */
//       if (isEditor) {
//         container.innerHTML = `
//           <div style="padding:12px;border:1px dashed #ccc;background:#fafafa">
//             <strong>Product Options App</strong><br>
//             Options appear on the live product page.
//           </div>
//         `;
//         return;
//       }

//       const form = document.querySelector(
//         'form[action="/cart/add"]'
//       );

//       if (!form || form.dataset.tpoInjected) return;
//       form.dataset.tpoInjected = "true";

//       fetch(`/apps/product-options?productId=${productId}`)
//         .then((r) => r.json())
//         .then((options) => {
//           if (!Array.isArray(options) || !options.length) return;

//           options.forEach((option) => {
//             const wrap = document.createElement("div");
//             wrap.style.marginBottom = "14px";

//             const label = document.createElement("label");
//             label.textContent =
//               option.name + (option.required ? " *" : "");
//             label.style.fontWeight = "600";
//             label.style.display = "block";
//             label.style.marginBottom = "6px";

//             wrap.appendChild(label);

//             /* =========================
//                TEXT / NUMBER
//                ========================= */
//             if (option.type === "text" || option.type === "number") {
//               const input = document.createElement("input");
//               input.type = option.type;
//               input.name = `properties[${option.name}]`;
//               input.required = option.required;
//               input.style.width = "100%";
//               input.style.padding = "8px";
//               wrap.appendChild(input);
//             }

//             /* =========================
//                FILE
//                ========================= */
//             if (option.type === "file") {
//               const fileInput = document.createElement("input");
//               fileInput.type = "file";

//               const hidden = document.createElement("input");
//               hidden.type = "hidden";
//               hidden.name = `properties[${option.name}]`;

//               const status = document.createElement("div");
//               status.style.fontSize = "13px";
//               status.style.marginTop = "4px";

//               let uploading = false;

//               fileInput.addEventListener("change", async () => {
//                 const file = fileInput.files[0];
//                 if (!file) return;

//                 uploading = true;
//                 status.textContent = "Uploading…";

//                 try {
//                   const url = await uploadFile(file);
//                   hidden.value = url;
//                   status.textContent = "Uploaded ✔";
//                 } catch (e) {
//                   console.error(e);
//                   status.textContent = "Upload failed ❌";
//                 } finally {
//                   uploading = false;
//                 }
//               });

//               // 🔒 Block cart submit while uploading / missing file
//               form.addEventListener("submit", (e) => {
//                 if (uploading || (option.required && !hidden.value)) {
//                   e.preventDefault();
//                   alert("Please complete file upload before adding to cart.");
//                 }
//               });

//               wrap.appendChild(fileInput);
//               wrap.appendChild(hidden);
//               wrap.appendChild(status);
//             }

//             const insertBefore =
//               form.querySelector(".product-form__buttons") ||
//               form.lastElementChild;

//             form.insertBefore(wrap, insertBefore);
//           });
//         })
//         .catch(console.error);
//     });
//   }

//   /* =========================
//      FILE UPLOAD (OPTION A)
//      ========================= */
//     async function uploadFile(file) {
//       const meta = new FormData();
//       meta.append("filename", file.name);
//       meta.append("mimeType", file.type);
//       meta.append("size", file.size.toString());

//       const res = await fetch("/apps/product-options/upload", {
//         method: "POST",
//         body: meta,
//         credentials: "same-origin",
//       });

//       if (!res.ok) throw new Error("Staged upload init failed");

//       const { uploadUrl, fields, resourceUrl } = await res.json();

//       const uploadData = new FormData();
//       Object.entries(fields).forEach(([k, v]) =>
//         uploadData.append(k, v)
//       );
//       uploadData.append("file", file);

//       const uploadRes = await fetch(uploadUrl, {
//         method: "POST",
//         body: uploadData,
//       });

//       if (!uploadRes.ok) throw new Error("Storage upload failed");

//       return resourceUrl; // ✅ cdn.shopify.com URL
//     }



//   document.addEventListener("DOMContentLoaded", initProductOptions);
//   document.addEventListener("shopify:section:load", initProductOptions);
// })();



// final code
// console.log("🚀 Product Options JS loaded (stable multi-type)");

// (function () {
//   const INIT_FLAG = "__tpo_initialized__";

//   /* =========================
//      FILE UPLOAD (PERMANENT CDN)
//      ========================= */
//   async function uploadFile(file) {
//     // STEP 1: Ask proxy for staged upload
//     const meta = new FormData();
//     meta.append("filename", file.name);
//     meta.append("mimeType", file.type);
//     meta.append("size", file.size.toString());

//     const res = await fetch("/apps/product-options/upload", {
//       method: "POST",
//       body: meta,
//       credentials: "same-origin",
//     });

//     if (!res.ok) {
//       const err = await res.json();
//       throw new Error(err.error || "Staged upload failed");
//     }

//     const { uploadUrl, fields, resourceUrl } = await res.json();

//     // STEP 2: Upload file bytes to Google/AWS
//     const uploadData = new FormData();
//     Object.entries(fields).forEach(([k, v]) =>
//       uploadData.append(k, v)
//     );
//     uploadData.append("file", file);

//     const uploadRes = await fetch(uploadUrl, {
//       method: "POST",
//       body: uploadData,
//     });

//     if (!uploadRes.ok) {
//       throw new Error("Storage upload failed");
//     }

//     // STEP 3: Confirm upload → get permanent CDN URL
//     const confirmRes = await fetch("/apps/product-options/confirm", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       credentials: "same-origin",
//       body: JSON.stringify({
//         resourceUrl,
//         filename: file.name,
//       }),
//     });

//     if (!confirmRes.ok) {
//       const err = await confirmRes.json();
//       throw new Error(err.error || "CDN confirmation failed");
//     }

//     const { cdnUrl } = await confirmRes.json();

//     return cdnUrl; // ✅ cdn.shopify.com (permanent)
//   }

//   function initProductOptions() {
//     if (window[INIT_FLAG]) return;
//     window[INIT_FLAG] = true;

//     const containers = document.querySelectorAll("#product-options-app");
//     if (!containers.length) return;

//     const isEditor = window.Shopify?.designMode === true;

//     containers.forEach((container) => {
//       if (container.dataset.loaded === "true") return;
//       container.dataset.loaded = "true";

//       const productId = container.dataset.productId;
//       if (!productId) return;

//       /* =========================
//          THEME EDITOR PLACEHOLDER
//          ========================= */
//       if (isEditor) {
//         container.innerHTML = `
//           <div style="padding:12px;border:1px dashed #ccc;background:#fafafa">
//             <strong>Product Options App</strong><br>
//             Options appear on the live product page.
//           </div>
//         `;
//         return;
//       }

//       const form = document.querySelector(
//         'form[action="/cart/add"][data-type="add-to-cart-form"]'
//       );
//       if (!form) return;

//       fetch(`/apps/product-options?productId=${productId}`)
//         .then(r => r.json())
//         .then(options => {
//           if (!Array.isArray(options)) return;

//           options.forEach(option => {
//             const wrap = document.createElement("div");
//             wrap.style.marginBottom = "14px";

//             const label = document.createElement("label");
//             label.textContent = option.name + (option.required ? " *" : "");
//             label.style.display = "block";
//             label.style.fontWeight = "600";
//             label.style.marginBottom = "6px";

//             wrap.appendChild(label);

//             /* =========================
//                TEXT / NUMBER
//                ========================= */
//             if (option.type === "text" || option.type === "number") {
//               const input = document.createElement("input");
//               input.type = option.type;
//               input.name = `properties[${option.name}]`;
//               input.required = option.required;
//               input.style.width = "100%";
//               input.style.padding = "8px";
//               wrap.appendChild(input);
//             }

//             /* =========================
//                FILE
//                ========================= */
//             if (option.type === "file") {
//               const fileInput = document.createElement("input");
//               fileInput.type = "file";

//               const hidden = document.createElement("input");
//               hidden.type = "hidden";
//               hidden.name = `properties[${option.name}]`;

//               const status = document.createElement("div");
//               status.style.fontSize = "12px";
//               status.style.marginTop = "4px";

//               let uploading = false;

//               fileInput.addEventListener("change", async () => {
//                 const file = fileInput.files[0];
//                 if (!file) return;

//                 uploading = true;
//                 status.textContent = "Uploading…";

//                 try {
//                   const cdnUrl = await uploadFile(file);
//                   hidden.value = cdnUrl;
//                   status.textContent = "Uploaded ✔";
//                 } catch (e) {
//                   console.error(e);
//                   status.textContent = "Upload failed ❌";
//                 } finally {
//                   uploading = false;
//                 }
//               });

//               // 🔒 Block cart submit if required file missing
//               form.addEventListener("submit", (e) => {
//                 if (uploading || (option.required && !hidden.value)) {
//                   e.preventDefault();
//                   alert("Please complete file upload before adding to cart.");
//                 }
//               });

//               wrap.appendChild(fileInput);
//               wrap.appendChild(hidden);
//               wrap.appendChild(status);
//             }

//             const insertBefore =
//               form.querySelector(".product-form__buttons") ||
//               form.lastElementChild;

//             form.insertBefore(wrap, insertBefore);
//           });
//         });
//     });
//   }

//   document.addEventListener("DOMContentLoaded", initProductOptions);
//   document.addEventListener("shopify:section:load", initProductOptions);
// })();






















// ******************************************************
console.log("🚀 Dynamic Product Options JS loaded");

(function () {
  const INIT_FLAG = "__tpo_initialized__";

  // --- ASYNC HELPERS (FILE UPLOAD) ---
  async function uploadFile(file) {
    const meta = new FormData();
    meta.append("filename", file.name);
    meta.append("mimeType", file.type);
    meta.append("size", file.size.toString());

    const res = await fetch("/apps/product-options/upload", { method: "POST", body: meta });
    const { uploadUrl, fields, resourceUrl } = await res.json();

    const uploadData = new FormData();
    Object.entries(fields).forEach(([k, v]) => uploadData.append(k, v));
    uploadData.append("file", file);

    await fetch(uploadUrl, { method: "POST", body: uploadData });

    const confirmRes = await fetch("/apps/product-options/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resourceUrl, filename: file.name }),
    });

    const { cdnUrl } = await confirmRes.json();
    return cdnUrl;
  }

  // --- RENDERERS FOR EVERY DATABASE KEY ---
  const Renderers = {
    /* ================= INPUT CATEGORY ================= */
    text: (opt) => `<input type="text" class="tpo-input" name="properties[${opt.name}]" placeholder="${opt.config.placeholder || ''}" ${opt.required ? 'required' : ''}>`,
    
    textarea: (opt) => `<textarea class="tpo-input" name="properties[${opt.name}]" rows="${opt.config.rows || 4}" placeholder="${opt.config.placeholder || ''}" ${opt.required ? 'required' : ''}></textarea>`,
    
    number: (opt) => `<input type="number" class="tpo-input" name="properties[${opt.name}]" min="${opt.config.min || ''}" max="${opt.config.max || ''}" step="${opt.config.step || 1}" ${opt.required ? 'required' : ''}>`,
    
    date: (opt) => `<input type="date" class="tpo-input" name="properties[${opt.name}]" ${opt.required ? 'required' : ''}>`,
    
    time: (opt) => `<input type="time" class="tpo-input" name="properties[${opt.name}]" ${opt.required ? 'required' : ''}>`,

    quantity: (opt) => `<input type="number" class="tpo-input" name="properties[${opt.name}]" value="${opt.config.min || 1}" min="${opt.config.min || 1}" max="${opt.config.max || ''}">`,

    /* ================= CHOICE CATEGORY ================= */
    dropdown: (opt) => {
      // Fetch values from the new config structure
      const values = opt.config.values || [];
      
      const optionsHtml = values.map(val => 
        `<option value="${val}">${val}</option>`
      ).join('');

      return `
        <select class="tpo-input" name="properties[${opt.name}]" ${opt.required ? 'required' : ''}>
          <option value="">${opt.config.placeholder || 'Select an option'}</option>
          ${optionsHtml}
        </select>
      `;
    },

    radio: (opt) => {
      return (opt.values || []).map(v => `
        <label class="tpo-choice-label">
          <input type="radio" name="properties[${opt.name}]" value="${v.value}" ${opt.required ? 'required' : ''}> ${v.label}
        </label>
      `).join('<br>');
    },

    checkbox: (opt) => {
      return (opt.values || []).map(v => `
        <label class="tpo-choice-label">
          <input type="checkbox" name="properties[${opt.name}]_multi" value="${v.value}"> ${v.label}
        </label>
      `).join('<br>');
    },

    // NEW: Switch Renderer
    switch: (opt) => `
      <div class="tpo-switch-container">
        <span class="tpo-switch-label-off">${opt.config.offLabel || 'No'}</span>
        <label class="tpo-switch">
          <input type="checkbox" name="properties[${opt.name}]" value="Yes">
          <span class="tpo-slider"></span>
        </label>
        <span class="tpo-switch-label-on">${opt.config.onLabel || 'Yes'}</span>
      </div>
    `,

    /* ================= ADVANCED ================= */
    file: (opt) => `
      <input type="file" class="tpo-file-input" data-name="${opt.name}" accept="${opt.config.allowedTypes || '*'}">
      <input type="hidden" name="properties[${opt.name}]" class="tpo-file-hidden">
      <div class="tpo-status"></div>
    `,

    /* ================= LAYOUT CATEGORY ================= */
    heading: (opt) => `<h${opt.config.level || 3} class="tpo-heading">${opt.name}</h${opt.config.level || 3}>`,
    
    paragraph: (opt) => `<p class="tpo-paragraph">${opt.config.text || opt.name}</p>`,
    
    divider: () => `<hr class="tpo-divider">`,
    
    spacer: (opt) => `<div style="height: ${opt.config.height || 16}px;"></div>`,
  };

  function initProductOptions() {
    if (window[INIT_FLAG] || window.Shopify?.designMode) return;

    const container = document.querySelector("#product-options-app");
    if (!container) return;

    const productId = container.dataset.productId;
    const form = document.querySelector('form[action="/cart/add"][data-type="add-to-cart-form"]') 
                 || document.querySelector('form[action="/cart/add"]:not([id*="installment"])');

    if (!form) return;
    window[INIT_FLAG] = true;

    fetch(`/apps/product-options?productId=${productId}`)
      .then(r => r.json())
      .then(options => {
        options.forEach(option => {
          const wrap = document.createElement("div");
          wrap.className = `tpo-field tpo-field-${option.type}`;
          
          // Labels (only for input/choice/advanced categories)
          const isLayout = ["heading", "paragraph", "divider", "spacer"].includes(option.type);
          if (!isLayout) {
            const label = document.createElement("label");
            label.className = "tpo-label";
            label.textContent = option.name + (option.required ? " *" : "");
            wrap.appendChild(label);
          }

          // Use the dynamic renderer - Now handles 'switch' and choice types correctly
          const renderer = Renderers[option.type] || Renderers['text'];
          const html = renderer(option);
          
          const contentWrap = document.createElement("div");
          contentWrap.innerHTML = html;
          wrap.appendChild(contentWrap);

          // Logic for File Uploads
          if (option.type === "file") {
            const fileInput = contentWrap.querySelector(".tpo-file-input");
            const hidden = contentWrap.querySelector(".tpo-file-hidden");
            const status = contentWrap.querySelector(".tpo-status");

            fileInput.addEventListener("change", async () => {
              if (!fileInput.files[0]) return;
              status.textContent = "Uploading...";
              status.style.color = "#666";
              try {
                const url = await uploadFile(fileInput.files[0]);
                hidden.value = url;
                status.textContent = "Uploaded ✔";
                status.style.color = "green";
              } catch (e) {
                status.textContent = "Upload failed ❌";
                status.style.color = "red";
              }
            });
          }

          const insertBefore = form.querySelector(".product-form__buttons") || form.lastElementChild;
          form.insertBefore(wrap, insertBefore);
        });
      });
  }

  document.addEventListener("DOMContentLoaded", initProductOptions);
  document.addEventListener("shopify:section:load", initProductOptions);
  setTimeout(initProductOptions, 1200);
})();