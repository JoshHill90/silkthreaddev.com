const observer = new IntersectionObserver((entries) => {
	entries.forEach(element => {
		// slide in once, then stay put
		if (element.isIntersecting) {
			element.target.classList.add('show')
			element.target.classList.remove('hide')
			observer.unobserve(element.target)
		}
	});
})


const leftSlide = document.querySelectorAll(".left-slide")
const upSlide = document.querySelectorAll(".up-slide")
const rightSlide = document.querySelectorAll(".right-slide")
upSlide.forEach((el) => observer.observe(el))
leftSlide.forEach((el) => observer.observe(el))
rightSlide.forEach((el) => observer.observe(el))