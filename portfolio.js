for (const section of document.querySelectorAll('section')) {
  const track = section.querySelector('.swiper-wrapper');
  if (!track) continue;
  const slides = Array.from(track.children);
  for (const button of section.querySelectorAll('button')) {
    const forward = button.className.endsWith('next');
    button.addEventListener('click', () => {
      const index = slides.reduce((best, slide, i) => {
        const left = track.getBoundingClientRect().left;
        return Math.abs(slide.getBoundingClientRect().left - left) <
          Math.abs(slides[best].getBoundingClientRect().left - left) ? i : best;
      }, 0);
      const next = (index + (forward ? 1 : -1) + slides.length) % slides.length;
      const left = slides[next].getBoundingClientRect().left - track.getBoundingClientRect().left;
      track.scrollBy({ left, behavior: 'instant' });
    });
  }
}
