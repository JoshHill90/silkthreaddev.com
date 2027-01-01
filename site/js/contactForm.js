// Contact form: used by the contact page and the homepage. Needs turnstile.js loaded first, and a <form class="site-contact-form"> (not "contact-form": an old rule in index.css styles that name).
const baseURL = "https://worker.silkthreaddev.com/"
const phoneNumbers = document.querySelectorAll('.phoneTag')
const form = document.querySelector('form.site-contact-form')
const loader = document.getElementById("loading") // the contact page has a spinner; the homepage doesn't
// 555-555-5555 as you type; a hyphen is only added once a digit follows it, so backspace works
const formatPhone = (value) => {
	const d = value.replace(/\D/g, '').replace(/^1(?=\d{10})/, '').slice(0, 10);
	return [d.slice(0, 3), d.slice(3, 6), d.slice(6)].filter(Boolean).join('-');
}
// Links in emails and ads can fill in the form, for example
// /site/contact/contact.html?topic=free-call&utm_source=reach&utm_medium=email&utm_campaign=stopped-early
// Only the topics listed here are used, so a link can't put any other words in the form.
const TOPICS = {
	'free-call': {
		subject: 'Free 20-minute call',
		details: "Hi Josh, I'd like to set up my free 20-minute call.\n\nWhat I'd like help with: \n\nGood days and times for me: "
	}
}
const params = new URLSearchParams(window.location.search)
const topic = TOPICS[params.get('topic')]
if (topic) {
	const subject = form.querySelector('[name=subject]')
	const details = form.querySelector('[name=details]')
	if (!subject.value) subject.value = topic.subject
	if (!details.value) details.value = topic.details
}
const campaign = (params.get('utm_campaign') || '').replace(/[^\w-]/g, '').slice(0, 60)
form.querySelector('[name=campaign]').value = campaign

phoneNumbers.forEach((field) => {
	field.addEventListener('input', () => { field.value = formatPhone(field.value); });
})


form.addEventListener('submit', async (event) => {
	event.preventDefault()
	const formBtn = form.querySelector('[type=submit]');
	formBtn.disabled = true;
	const turnstile = await botCheck.getToken();
	if (botCheck.on && !turnstile) {
		formBtn.disabled = false;
		alert(botCheck.message);
		return;
	}
	form.hidden = true;

	// Fetch the form data
	const formData = new FormData(form);
	if (loader) loader.hidden = false
	// Convert form data to JSON object
	const data = {};
	formData.forEach((value, key) => {
		data[key] = value;
	});
	if (botCheck.on) data.turnstile = turnstile;
	fetch(`${baseURL}api/v1/dynamic-form/`, {
		method: 'POST',
		body: JSON.stringify(data),
		headers: {
			'Content-Type': 'application/json'
		}
	})
		.then((res) => {
			if (!res.ok) throw new Error(`Form returned ${res.status}`);
			window.location.href = "/site/contact/thanks.html";
		})
		.catch((error) => {
			console.error(error);
			if (loader) loader.hidden = true;
			form.hidden = false;
			formBtn.disabled = false;
			alert("Sorry, that didn't go through. Your answers are still here, so please try again, or email hello@silkthreaddev.com.");
		});

});
