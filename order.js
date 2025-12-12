// order.js - updated with your WhatsApp number (09919946786 -> 639919946786)

// Helper: convert price string/number to number safely
function toNumber(v) {
  return Number(String(v).replace(/[^\d.]/g, "")) || 0;
}

// Load product from localStorage and show summary
window.addEventListener("DOMContentLoaded", () => {
  const product = JSON.parse(localStorage.getItem("cartProduct"));
  if (product) {
    document.getElementById("summaryName").textContent = product.name || "";
    document.getElementById("summaryPrice").textContent = "₱" + (product.price || "0");
    document.getElementById("summaryTotal").textContent = "₱" + (toNumber(product.price) + 60);
  }

  // wire payment radio visibility for GCash upload
  document.querySelectorAll("input[name='payment']").forEach(radio => {
    radio.addEventListener("change", toggleGcashUpload);
  });
  toggleGcashUpload(); // initial
});

// Show/hide GCash upload area
function toggleGcashUpload() {
  const gcashUpload = document.getElementById("gcashUpload");
  const selected = document.querySelector("input[name='payment']:checked");
  if (selected && selected.value === "GCash") {
    gcashUpload.style.display = "block";
  } else {
    gcashUpload.style.display = "none";
  }
}

/*
  Place Order:
  - Validates required fields
  - If GCash receipt uploaded, stores the image (Base64) in localStorage under key "latestGCashProof"
  - Prepares the message text
  - Opens WhatsApp chat with prefilled message (using your number)
  - Also presents a mailto: fallback (opens user's email client)
*/
function submitOrder() {
  const name = document.getElementById("fullname").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const email = document.getElementById("email").value.trim();
  const street = document.getElementById("street").value.trim();
  const barangay = document.getElementById("barangay").value.trim();
  const city = document.getElementById("city").value.trim();
  const province = document.getElementById("province").value.trim();
  const zip = document.getElementById("zip") ? document.getElementById("zip").value.trim() : "";
  const payment = document.querySelector("input[name='payment']:checked") ? document.querySelector("input[name='payment']:checked").value : "COD";

  const product = JSON.parse(localStorage.getItem("cartProduct") || "{}");
  const price = toNumber(product.price);

  // Basic validation
  if (!name || !phone || !street || !barangay || !city || !province) {
    alert("Please fill in all required fields (name, phone, and full shipping address).");
    return;
  }

  // If GCash selected and a file is uploaded, read it and save to localStorage
  const gcashFileInput = document.getElementById("gcashImage");
  if (payment === "GCash" && gcashFileInput && gcashFileInput.files && gcashFileInput.files[0]) {
    const file = gcashFileInput.files[0];
    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        // Save base64 image to localStorage (key: latestGCashProof). Be mindful of localStorage size limits.
        localStorage.setItem("latestGCashProof", JSON.stringify({
          name: file.name,
          type: file.type,
          data: e.target.result, // base64 data URL
          timestamp: Date.now()
        }));
      } catch (err) {
        console.warn("Could not save GCash proof to localStorage (size limit?).", err);
      }
      // After reading the image, continue with sending
      finishAndSend();
    };
    reader.readAsDataURL(file);
  } else {
    // No image or not GCash - send immediately
    finishAndSend();
  }

  // Function that builds message and opens whatsapp/email
  function finishAndSend() {
    const shippingFee = 60;
    const total = price + shippingFee;

    const msgLines = [
      "📦 *NEW ORDER*",
      "-------------------------",
      `👤 Name: ${name}`,
      `📞 Phone: ${phone}`,
      `📧 Email: ${email || "—"}`,
      `🏠 Address: ${street}, ${barangay}, ${city}, ${province}${zip ? " " + zip : ""}`,
      `💳 Payment: ${payment}`,
      "",
      `🛒 Product: ${product.name || "—"}`,
      `💰 Price: ₱${price}`,
      `🚚 Shipping: ₱${shippingFee}`,
      `*TOTAL: ₱${total}*`,
      "",
      "Please confirm payment and shipping details. Thank you!"
    ];

    // Note about GCash proof
    if (payment === "GCash") {
      // If proof saved in localStorage, mention that seller can find it there
      const proof = localStorage.getItem("latestGCashProof");
      if (proof) {
        msgLines.push("");
        msgLines.push("🧾 GCash proof uploaded by buyer. (Saved to localStorage - check latestGCashProof)");
        msgLines.push("Tip: If you want the buyer to attach the file in WhatsApp, ask them to attach the screenshot manually when the chat opens.");
      } else {
        msgLines.push("");
        msgLines.push("🧾 Buyer selected GCash but did not upload a proof image.");
      }
    }

    const message = msgLines.join("\n");

    // === WHATSAPP ===
    // Your WhatsApp number (Philippines): 09919946786 -> international: 639919946786
    const waNumber = "639919946786";
    const waURL = "https://wa.me/" + waNumber + "?text=" + encodeURIComponent(message);

    // === EMAIL fallback ===
    const mailSubject = encodeURIComponent("New Order from " + name);
    const mailBody = encodeURIComponent(message);
    const mailtoURL = "mailto:youremail@example.com?subject=" + mailSubject + "&body=" + mailBody;

    // Open WhatsApp (primary). If popup blockers apply, also open mailto as fallback in a tiny delay.
    window.location.href = waURL;

    // Optional: also open mailto in new tab (commented out; enable if you want an email copy)
    // setTimeout(() => window.open(mailtoURL, "_blank"), 500);
  }
}
