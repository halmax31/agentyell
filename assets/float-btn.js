// Float Button: Show/Hide on Scroll
window.addEventListener('scroll', () => {
    const container = document.querySelector('.float-btn-container');
    if (window.scrollY >= 400) {
        document.body.classList.add('scroll-down');
    } else {
        document.body.classList.remove('scroll-down');
    }
});
