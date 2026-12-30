// The cat. All five pictures share one 760×828 canvas with the paws on the bottom edge, so poses swap without jumping.
// To replace one, keep that size and a transparent background, then bump CACHE in sw.js.
{
const ART={awake:'awake',happy:'happy',proud:'proud',smile:'smile',sleepy:'asleep',asleep:'asleep'};
window.catPic=(pose='awake')=>`<img class="breath" src="cat/${ART[pose]}.webp" width="760" height="828" alt="">${pose==='asleep'?'<span class="zz" aria-hidden="true">z<b>Z</b></span>':''}`;
for(const p of new Set(Object.values(ART)))new Image().src=`cat/${p}.webp`;   // ready before they're needed
// five small faces for mood, 1 = rough … 5 = good, in the same colours as the cat
const F='#8391a8', D='#4b5871', C='#fff3e6', K='#1d2543', P='#f79c95';
const eye=(r,y=44)=>`<circle cx="26" cy="${y}" r="${r}" fill="${K}"/><circle cx="54" cy="${y}" r="${r}" fill="${K}"/><circle cx="28" cy="${y-2}" r="${r/3}" fill="#fff"/><circle cx="56" cy="${y-2}" r="${r/3}" fill="#fff"/>`;
const line=d=>`<path d="${d}" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`;
const face=[
 line('M18 36l11-5M62 36l-11-5')+eye(5.5,45)+line('M34 63q6-6 12 0')+'<path d="M19 51q-5 8 0 10 5-2 0-10z" fill="#9fd4f5"/>',
 eye(5.5)+line('M35 62q5-4 10 0'),
 eye(6)+line('M35 60h10'),
 eye(6.5)+line('M34 58q6 6 12 0'),
 line('M19 46q7-9 14 0M47 46q7-9 14 0')+'<path d="M33 57q7 12 14 0z" fill="#e0604f"/>'];
window.faceSvg=n=>`<svg viewBox="0 0 80 76" aria-hidden="true"><path d="M10 36L12 8q1-4 5-2l18 13zM70 36L68 8q-1-4-5-2L45 19z" fill="${F}"/><path d="M15 25l1-11 9 7zM65 25l-1-11-9 7z" fill="${P}"/><ellipse cx="40" cy="45" rx="35" ry="28" fill="${F}"/><path d="M40 34c3 8 10 7 20 11 8 4 10 9 4 16-10 14-38 14-48 0-6-7-4-12 4-16 10-4 17-3 20-11z" fill="${C}"/><path d="M36 18h8l-4 13zM27 20l6-1 1 9zM53 20l-6-1-1 9z" fill="${D}"/>${face[n-1]}<path d="M37.500 52h5l-2.500 3z" fill="${P}"/><circle cx="16" cy="55" r="4.500" fill="${P}" opacity=".75"/><circle cx="64" cy="55" r="4.500" fill="${P}" opacity=".75"/></svg>`;
}
