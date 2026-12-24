const service = document.getElementById("service")
const base_URL = "https://worker.silkthreaddev.com/"
const form = document.getElementById("serviceForm")
const webDevCol = document.getElementById("webDevCol")
const busAppsCol = document.getElementById("busAppsCol")
const hostingCol = document.getElementById("hostingCol")
const aiCol = document.getElementById("aiCol")
// services form buttons
const page2NextBtn = document.getElementById("page2")
const page1NextBtn = document.getElementById("page1")
const page2BackBtn = document.getElementById("backToPage1")
const page3BackBtn = document.getElementById("backToPage2")
// services form sections 
const selectService = document.getElementById("selectService")
const contactInfo = document.getElementById("contactInfo")
const projectInfo = document.getElementById("projectInfo")


// services cards
const yearlyHostingCard = document.getElementById("yearlyHostingCard")
const monthlyHostingCard = document.getElementById("monthlyHostingCard")
const busAutoCard = document.getElementById("busAutoCard")
const busAppCard = document.getElementById("busAppCard")
const webDevandHostingCard = document.getElementById("webDevandHostingCard")
const webDevOnlyCard = document.getElementById("webDevOnlyCard")
const aiQuoteCard = document.getElementById("aiQuoteCard")
const plusHostingCard = document.getElementById("plusHostingCard")

const phoneNumbers = document.getElementById('phone');

service.addEventListener("change", (elm) => {
	aiCol.classList.remove("showForm")
	aiCol.classList.add("hideForm")
	hostingCol.classList.remove("showForm")
	busAppsCol.classList.remove("showForm")
	webDevCol.classList.remove("showForm")
	hostingCol.classList.add("hideForm")
	busAppsCol.classList.add("hideForm")
	webDevCol.classList.add("hideForm")
	clearCards()
	page2NextBtn.classList.add("hideForm")
	document.querySelectorAll("#webDev, #busApps, #hosting, #aiHelp").forEach((el) => { el.value = "none" })
	const selector = elm.target.value

	if (selector === "web") {
		webDevCol.classList.add("showForm")

	} else if (selector === "app") {
		busAppsCol.classList.add("showForm")
	} else if (selector === "ai") {
		aiCol.classList.add("showForm")
	} else if (selector === "host") {
		hostingCol.classList.add("showForm")
	} else if (selector === "none") {

		hostingCol.classList.remove("showForm")
		busAppsCol.classList.remove("showForm")
		webDevCol.classList.remove("showForm")
	}
})

document.getElementById("busApps").addEventListener("change", (elm) => {
	clearCards()
	const selector = elm.target.value

	if (selector === "intenalApp" ||
		selector === "intranetSite" ||
		selector === "externalApp" ||
		selector === "externalAppWhosting"
	) {
		busAppCard.classList.add("showForm")
		page2NextBtn.classList.remove("hideForm")
	} else if (
		selector === "SSAuto" ||
		selector === "SSInt" ||
		selector === "MSAuto" ||
		selector === "MSInt"
	) {
		busAutoCard.classList.add("showForm")
		page2NextBtn.classList.remove("hideForm")
	} else if (selector === "none") {

	}
})

document.getElementById("webDev").addEventListener("change", (elm) => {
	clearCards()
	const selector = elm.target.value

	if (selector === "webOnly") {
		webDevOnlyCard.classList.add("showForm")
		page2NextBtn.classList.remove("hideForm")
	} else if (
		selector === "webAndHosting") {
		webDevandHostingCard.classList.add("showForm")
		page2NextBtn.classList.remove("hideForm")
	} else if (selector === "none") {

	}
})

document.getElementById("hosting").addEventListener("change", (elm) => {
	clearCards()
	const selector = elm.target.value

	if (selector === "yearly") {
		yearlyHostingCard.classList.add("showForm")
		page2NextBtn.classList.remove("hideForm")
	} else if (
		selector === "monthly") {
		monthlyHostingCard.classList.add("showForm")
		page2NextBtn.classList.remove("hideForm")
	} else if (selector === "plus") {
		plusHostingCard.classList.add("showForm")
		page2NextBtn.classList.remove("hideForm")
	} else if (selector === "none") {

	}
})

document.getElementById("aiHelp").addEventListener("change", (elm) => {
	clearCards()
	page2NextBtn.classList.add("hideForm")
	if (elm.target.value !== "none") {
		aiQuoteCard.classList.add("showForm")
		page2NextBtn.classList.remove("hideForm")
	}
})

function clearCards() {
	aiQuoteCard.classList.remove("showForm")
	aiQuoteCard.classList.add("hideForm")
	plusHostingCard.classList.remove("showForm")
	plusHostingCard.classList.add("hideForm")
	yearlyHostingCard.classList.remove("showForm")
	yearlyHostingCard.classList.add("hideForm")
	monthlyHostingCard.classList.remove("showForm")
	monthlyHostingCard.classList.add("hideForm")

	webDevandHostingCard.classList.remove("showForm")
	webDevandHostingCard.classList.add("hideForm")
	webDevOnlyCard.classList.remove("showForm")
	webDevOnlyCard.classList.add("hideForm")

	busAutoCard.classList.remove("showForm")
	busAutoCard.classList.add("hideForm")
	busAppCard.classList.remove("showForm")
	busAppCard.classList.add("hideForm")

}


// Each step is saved as it is finished, so a request is not lost if someone stops partway.
// Every save sends all the answers so far, and leadId ties them together.
let leadId = null
let lastSave = Promise.resolve()

function getAnswers() {
	return Object.fromEntries(new FormData(form))
}

function callApi(method, path, answers) {
	return fetch(`${base_URL}api/v1/${path}`, {
		method,
		body: JSON.stringify(answers),
		headers: { 'Content-Type': 'application/json' },
		keepalive: true // lets the save finish if they close the page
	})
}

// Runs in the background, one save at a time. A failed save never gets in the visitor's way
function saveStep() {
	const answers = getAnswers()
	lastSave = lastSave.then(async () => {
		const res = leadId
			? await callApi('PATCH', `leads/${leadId}/`, answers)
			// the first save carries the bot check. It can wait, because this runs in the background
			: await callApi('POST', 'leads/', { ...answers, turnstile: await botCheck.getToken(60000) })
		if (!res.ok) throw new Error(`Step not saved: ${res.status}`)
		leadId = (await res.json()).id
	}).catch((error) => console.error(error))
}

async function sendRequest() {
	// wait for the last save, but not forever
	await Promise.race([lastSave, new Promise((done) => setTimeout(done, 8000))])
	const answers = getAnswers()
	if (leadId) {
		const res = await callApi('POST', `leads/${leadId}/complete/`, answers)
		// 502 means it was saved but the email failed, and the older form would fail the same way
		if (res.ok || res.status === 502) return res
	}
	// steps were not saved, so send everything in one go like before
	const turnstile = await botCheck.getToken()
	if (botCheck.on && !turnstile) throw new Error('bot check')
	return callApi('POST', 'dynamic-form/', { ...answers, turnstile })
}

form.addEventListener('submit', async (event) => {
	event.preventDefault()
	const formBtn = document.getElementById('formBtn');
	formBtn.hidden = true;
	try {
		const res = await sendRequest()
		if (!res.ok) throw new Error(`Form returned ${res.status}`);
		window.location.href = "/site/contact/thanks.html";
	} catch (error) {
		console.error(error);
		formBtn.hidden = false;
		alert(error.message === 'bot check' ? botCheck.message : "Sorry, that didn't go through. Your answers are still here, so please try again, or email hello@silkthreaddev.com.");
	}
});

// 555-555-5555 as you type; a hyphen is only added once a digit follows it, so backspace works
phoneNumbers.addEventListener('input', () => {
	const d = phoneNumbers.value.replace(/\D/g, '').replace(/^1(?=\d{10})/, '').slice(0, 10);
	phoneNumbers.value = [d.slice(0, 3), d.slice(3, 6), d.slice(6)].filter(Boolean).join('-');
});

// Check every field on the step before moving on. The browser points at the first one that needs fixing.
page1NextBtn.addEventListener("click", () => {
	const fields = [...contactInfo.querySelectorAll("input, select")]
	if (!fields.every((field) => field.reportValidity())) return
	saveStep()
	contactInfo.classList.add("hideForm")
	selectService.classList.remove("hideForm")
})


page2NextBtn.addEventListener('click', () => {
	saveStep()
	selectService.classList.add("hideForm")
	projectInfo.classList.remove("hideForm")
})

page2BackBtn.addEventListener('click', () => {
	contactInfo.classList.remove("hideForm")
	selectService.classList.add("hideForm")
})

page3BackBtn.addEventListener('click', () => {
	selectService.classList.remove("hideForm")
	projectInfo.classList.add("hideForm")
})