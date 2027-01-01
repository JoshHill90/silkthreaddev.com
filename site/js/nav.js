// The site menu, kept in one place. Each page has a <nav id="site-nav"> with plain backup links and this script right after it;
// the script swaps the backup for the full menu, so the page never shows an empty bar if the script fails to load.
// Members Portal is left out: client. and owner.silkthreaddev.com have no DNS record. Add it back here when they do.
(function () {
	const services = [
		['/site/developer-service/web-development.html', 'Web Development'],
		['/site/developer-service/business-application-and-automation.html', 'Applications and Automation'],
		['/site/developer-service/ai-integration.html', 'AI for Small Business'],
		['/site/developer-service/web-hosting.html', 'Web Hosting'],
	]
	const pages = [
		['/site/work.html', 'Work'],
		['/site/blog/', 'Blog'],
		['/about.html', 'About'],
		['/site/contact/contact.html', 'Contact'],
	]
	const here = location.pathname.replace(/index\.html$/, '')
	// the quote form and thank-you page live under /site/contact/, so they light up Contact too
	const isHere = href => href === '/site/contact/contact.html' ? here.startsWith('/site/contact/')
		: href === '/site/blog/' ? here.startsWith('/site/blog/') : here === href
	const link = ([href, text]) => isHere(href)
		? `<a class="nav-link active" aria-current="page" href="${href}">${text}</a>`
		: `<a class="nav-link" href="${href}">${text}</a>`
	const onService = here === '/site/services.html' || services.some(([href]) => href === here)

	document.getElementById('site-nav').innerHTML = `
		<div class="container">
			<a class="navbar-brand" href="/">Silk Thread Dev</a>
			<button class="navbar-toggler custom-toggler" type="button" data-bs-toggle="collapse"
				data-bs-target="#navbarNavAltMarkup" aria-controls="navbarNavAltMarkup" aria-expanded="false"
				aria-label="Toggle navigation">
				<span class="navbar-toggler-icon"></span>
			</button>
			<div class="collapse navbar-collapse" id="navbarNavAltMarkup">
				<div class="navbar-nav">
					${link(['/', 'Home'])}
					<div class="nav-item dropdown">
						<a class="nav-link dropdown-toggle${onService ? ' active' : ''}" data-bs-toggle="dropdown" href="#"
							role="button" aria-expanded="false">Services</a>
						<ul class="dropdown-menu">
							<li><a class="dropdown-item${here === '/site/services.html' ? ' active" aria-current="page' : ''}" href="/site/services.html">All services and how it works</a></li>
							<li><hr class="dropdown-divider"></li>
							${services.map(([href, text]) => `<li><a class="dropdown-item${href === here ? ' active" aria-current="page' : ''}" href="${href}">${text}</a></li>`).join('')}
						</ul>
					</div>
					${pages.map(link).join('')}
				</div>
				<a class="nav-link nav-phone ms-lg-auto" href="tel:+12523782468">(252) 378-2468</a>
			</div>
		</div>`
})()
