// Paste your free key from web3forms.com between the quotes (safe to be public).
const WEB3FORMS_KEY = "";
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contactForm");
  if (!form) return;
  const wanted = new URLSearchParams(location.search).get("package");
  if (wanted) [...form.service.options].forEach((o) => { if (o.dataset.id === wanted) o.selected = true; });
  const note = form.querySelector(".form-note");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.reportValidity() || form.website.value) return;
    const data = Object.fromEntries(new FormData(form));
    delete data.website;
    const text = `Name: ${data.name}\nEmail: ${data.email}\nBrand: ${data.business}\nService: ${data.service}\n${data.message}`;
    const wa = "https://wa.me/918860670204?text=" + encodeURIComponent(text);
    if (!WEB3FORMS_KEY) { location.href = wa; return; }
    const button = document.getElementById("contactSubmitBtn");
    button.disabled = true;
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: WEB3FORMS_KEY, subject: "New website enquiry", ...data }),
      });
      if (!(await res.json()).success) throw new Error("failed");
      form.reset();
      note.textContent = "Enquiry sent. We will reply soon.";
    } catch {
      note.innerHTML = 'Could not send. <a href="' + wa + '">Send it on WhatsApp</a> instead.';
    }
    button.disabled = false;
  });
});
