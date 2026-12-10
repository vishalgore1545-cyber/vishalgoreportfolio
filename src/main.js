import Lenis from 'lenis';
import { profile, projects, skills } from './content.js';
import { createGlobeScene, createLaptopScene } from './scene.js';
import './style.css';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function renderContent() {
  document.querySelectorAll('[data-profile="name"]').forEach((node) => {
    node.textContent = profile.name;
  });
  document.querySelector('[data-profile="bio"]').textContent = profile.bio;
  document.querySelector('#project-count').textContent = `01 — ${String(projects.length).padStart(2, '0')}`;

  const emailLink = document.querySelector('#contact-email');
  emailLink.href = `mailto:${profile.email}`;
  emailLink.innerHTML = `${profile.email} <span aria-hidden="true">↗</span>`;

  const phoneLink = document.querySelector('#contact-phone');
  phoneLink.href = `tel:${profile.phone.replace(/[^\d+]/g, '')}`;
  phoneLink.innerHTML = `${profile.phone} <span aria-hidden="true">↗</span>`;

  document.querySelector('#project-grid').innerHTML = projects.map((project) => `
    <article class="project-card project-${project.color}" data-project-card>
      <div class="project-card-inner">
        <div class="project-face project-front" aria-hidden="false">
          <div class="project-art art-${project.graphic}" aria-hidden="true">
            <span class="art-mark">${project.number}</span>
            <span class="art-shape"></span><span class="art-shape art-shape-secondary"></span>
          </div>
          <div class="project-meta"><span>${project.type}</span><span>${project.number} / ${String(projects.length).padStart(2, '0')}</span></div>
          <h3>${project.name}<span aria-hidden="true">↗</span></h3>
        </div>
        <div class="project-face project-back" aria-hidden="true">
          <p class="eyebrow">${project.number} / Selected project</p>
          <h3>${project.name}</h3>
          <p class="project-description">${project.description}</p>
          <ul class="project-stack">${project.stack.map((item) => `<li>${item}</li>`).join('')}</ul>
          <a class="project-link" href="${project.href}" target="_blank" rel="noreferrer">View on GitHub <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </article>
  `).join('');

  document.querySelector('#skill-list').innerHTML = skills.map((skill) => `<li>${skill}<span aria-hidden="true">↗</span></li>`).join('');
  document.querySelector('#social-links').innerHTML = profile.socials.map((social) => `<a href="${social.href}" target="_blank" rel="noreferrer">${social.label} <span aria-hidden="true">↗</span></a>`).join('');
  document.querySelector('#year').textContent = new Date().getFullYear();
}

function setupProjectFlips() {
  const cards = document.querySelectorAll('[data-project-card]');
  const setCardFace = (card, flipped) => {
    card.classList.toggle('is-visible', flipped);
    card.querySelector('.project-front').setAttribute('aria-hidden', String(flipped));
    card.querySelector('.project-back').setAttribute('aria-hidden', String(!flipped));
  };

  if (prefersReducedMotion) {
    cards.forEach((card) => setCardFace(card, true));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      setCardFace(target, isIntersecting);
    });
  }, { threshold: 0.62 });
  cards.forEach((card) => observer.observe(card));
}

renderContent();
setupProjectFlips();
createLaptopScene(document.querySelector('#laptop-scene'), skills);
createGlobeScene(document.querySelector('#globe-scene'));

if (!prefersReducedMotion) {
  const lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9 });
  const animateScroll = (time) => {
    lenis.raf(time);
    requestAnimationFrame(animateScroll);
  };
  requestAnimationFrame(animateScroll);
}