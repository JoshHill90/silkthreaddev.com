// Services page steps: a tap or click opens a step's card and closes the others; Escape closes them all.
// Hover and keyboard focus are handled in process.css.
(function () {
	const steps = document.querySelectorAll('.process-step')
	const close = step => {
		step.classList.remove('open')
		step.querySelector('.step-toggle').setAttribute('aria-expanded', 'false')
	}
	steps.forEach(step => {
		const button = step.querySelector('.step-toggle')
		button.addEventListener('click', () => {
			const opening = !step.classList.contains('open')
			steps.forEach(close)
			if (opening) {
				step.classList.add('open')
				button.setAttribute('aria-expanded', 'true')
			}
		})
	})
	document.addEventListener('keydown', e => { if (e.key === 'Escape') steps.forEach(close) })
	document.addEventListener('click', e => { if (!e.target.closest('.process-step')) steps.forEach(close) })
})()
