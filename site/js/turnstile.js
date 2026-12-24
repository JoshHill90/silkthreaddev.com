// Cloudflare Turnstile bot check for the forms. Load this before the form's own script.
// Paste the site key from the Cloudflare dashboard here. It is public, so it is fine in this file.
// The secret key is different: it only goes in the server's .env file, never here.
// While this is empty the check is off and the forms work as before.
const TURNSTILE_SITE_KEY = "0x4AAAAAAGz5c3pMJhPHWbW1"

const botCheck = (() => {
	const on = TURNSTILE_SITE_KEY !== ""
	let token = ""
	let widget = null
	let waiting = []

	// each token works once, so hand it out and ask for a fresh one
	function handOut() {
		if (!token || !waiting.length) return
		const give = waiting.shift()
		give(token)
		token = ""
		window.turnstile.reset(widget)
	}

	if (on) {
		window.onTurnstileLoad = () => {
			widget = window.turnstile.render("#botCheck", {
				sitekey: TURNSTILE_SITE_KEY,
				appearance: "always", // "interaction-only" hides it unless Cloudflare needs a click
				size: window.innerWidth < 374 ? "compact" : "normal", // the normal box is 300px wide
				"response-field": false,
				callback: (value) => { token = value; handOut() },
				"expired-callback": () => { token = "" }
			})
		}
		const script = document.createElement("script")
		script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstileLoad"
		script.async = true
		document.head.appendChild(script)
	}

	return {
		on,
		// Gives a token, or "" if there isn't one in time
		getToken(wait = 10000) {
			if (!on) return Promise.resolve("")
			return new Promise((resolve) => {
				const give = (value) => { clearTimeout(timer); resolve(value) }
				const timer = setTimeout(() => {
					waiting = waiting.filter((other) => other !== give)
					resolve("")
				}, wait)
				waiting.push(give)
				handOut()
			})
		},
		message: "We couldn't confirm you're a person. Please tick the check box on the form and try again, or email hello@silkthreaddev.com."
	}
})()
