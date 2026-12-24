document.getElementById('year').textContent = new Date().getFullYear();

// Underline the menu link of the section being read.
const links = [...document.querySelectorAll('.top nav a')];
const spy = new IntersectionObserver((entries) => {
    for (const entry of entries) {
        const link = links.find((a) => a.hash === `#${entry.target.id}`);
        if (link) link.classList.toggle('on', entry.isIntersecting);
    }
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach((section) => spy.observe(section));

// Contact form
const form = document.getElementById('contactForm');
const note = document.getElementById('formNote');
const fields = [...form.querySelectorAll('input, textarea')];

function check(field) {
    const value = field.value.trim();
    const ok = field.type === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) : value !== '';
    field.closest('.field').classList.toggle('bad', !ok);
    field.setAttribute('aria-invalid', String(!ok));
    return ok;
}

fields.forEach((field) => field.addEventListener('input', () => {
    if (field.closest('.bad')) check(field);
}));

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const wrong = fields.filter((field) => !check(field));
    if (wrong.length) return wrong[0].focus();

    const button = form.querySelector('button');
    const data = Object.fromEntries(fields.map((field) => [field.id, field.value.trim()]));
    button.disabled = true;
    note.textContent = 'Sending…';
    try {
        const response = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await response.json().catch(() => ({}));
        if (response.ok && result.success) {
            form.reset();
            note.textContent = 'Message sent. I’ll reply soon.';
        } else if (response.status === 503 && result.fallback) {
            // Mail isn't configured on the server: hand over to the visitor's email app.
            const subject = encodeURIComponent(`Portfolio contact from ${data.name}`);
            const body = encodeURIComponent(`${data.message}\n\n${data.name} (${data.email})`);
            window.location.href = `${result.fallback}?subject=${subject}&body=${body}`;
            note.textContent = 'Your email app should open with the message ready. If it doesn’t, write to atikrj8@gmail.com.';
        } else {
            note.textContent = result.error || 'The message didn’t send. Please email atikrj8@gmail.com.';
        }
    } catch {
        note.textContent = 'The message didn’t send. Check your connection, or email atikrj8@gmail.com.';
    } finally {
        button.disabled = false;
    }
});
