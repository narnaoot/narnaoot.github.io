// The cat. To use your own artwork instead, publish the image beside this file and name it here,
// e.g. {awake:'cat-awake.png', sleepy:'cat-sleepy.png', happy:'cat-happy.png', asleep:'cat-asleep.png'}
const CAT_ART = {awake:'', sleepy:'', happy:'', asleep:''};
{
const F='#8495c9', D='#6678b0', L='#a9b7e2', C='#fff4e2', K='#1d2543', P='#ff9d8f';
const eyes = {
  awake: x=>`<ellipse cx="${x}" cy="126" rx="21" ry="23" fill="${K}"/><circle cx="${x+7}" cy="117" r="8" fill="#fff"/><circle cx="${x-7}" cy="136" r="4" fill="#fff" opacity=".85"/><path class="lid" opacity="0" d="M${x-24} 101h48v50h-48z" fill="${F}"/>`,
  sleepy:x=>`<ellipse cx="${x}" cy="127" rx="21" ry="22" fill="${K}"/><circle cx="${x+7}" cy="130" r="6.5" fill="#fff"/><path d="M${x-25} 100h50v24q-25 7-50 0z" fill="${F}"/><path d="M${x-22} 124q22 6 44 0" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>`,
  happy: x=>`<path d="M${x-19} 132q19-25 38 0" fill="none" stroke="${K}" stroke-width="6" stroke-linecap="round"/>`,
  asleep:x=>`<path d="M${x-19} 125q19 18 38 0" fill="none" stroke="${K}" stroke-width="6" stroke-linecap="round"/>`
};
window.catSvg = (pose='awake') => CAT_ART[pose] ? `<img src="${CAT_ART[pose]}" alt="">` : `<svg viewBox="0 0 340 268" aria-hidden="true">
<ellipse cx="172" cy="252" rx="146" ry="13" fill="${K}" opacity=".16"/>
<path class="tail" d="M270 226c42 6 60-22 48-50-6-14-24-8-20 6 6 20-12 26-34 18z" fill="${D}"/>
<g class="breath"><path d="M38 250C14 176 78 134 168 134s158 44 134 116q-3 6-12 6H50q-9 0-12-6z" fill="${F}"/>
<path d="M302 250c14-42-4-76-42-96 14 40 2 78-26 102h56q9 0 12-6z" fill="${D}"/>
<path d="M104 256c-12-46 16-74 54-74s66 28 54 74z" fill="${C}"/></g>
<path d="M60 92C50 48 54 22 64 18c10-3 38 18 56 40z" fill="${F}"/><path d="M71 76c-5-22-4-35 1-37 6-1 19 10 28 22z" fill="${P}"/>
<path d="M256 92c10-44 6-70-4-74-10-3-38 18-56 40z" fill="${D}"/><path d="M245 76c5-22 4-35-1-37-6-1-19 10-28 22z" fill="${P}"/>
<path d="M158 42c66 0 110 34 110 83 0 46-46 73-110 73S48 171 48 125c0-49 44-83 110-83z" fill="${F}"/>
<path d="M158 42c66 0 110 34 110 83 0 46-46 73-110 73 60-10 88-40 86-78-2-42-38-70-86-78z" fill="${D}" opacity=".45"/>
<path d="M146 43c0 16 3 26 12 33 9-7 12-17 12-33z" fill="${D}"/><path d="M118 49c1 11 5 18 13 23M198 49c-1 11-5 18-13 23" fill="none" stroke="${D}" stroke-width="7" stroke-linecap="round"/>
<ellipse cx="158" cy="160" rx="44" ry="29" fill="${C}"/>
<ellipse cx="80" cy="155" rx="17" ry="10" fill="${P}" opacity=".75"/><ellipse cx="236" cy="155" rx="17" ry="10" fill="${P}" opacity=".75"/>
${eyes[pose](105)}${eyes[pose](211)}
<path d="M149 145q9-5 18 0 2 7-9 12-11-5-9-12z" fill="${P}"/>
<path d="M158 157v5q-2 10-13 9M158 162q2 10 13 9" fill="none" stroke="${K}" stroke-width="3.6" stroke-linecap="round"/>
${pose==='happy'?`<path d="M151 170q7 14 14 0z" fill="#e0604f"/>`:''}
<path d="M40 142l-30-6M40 156l-31 5M276 142l30-6M276 156l31 5" stroke="${L}" stroke-width="3.4" stroke-linecap="round"/>
<g fill="${C}"><ellipse cx="124" cy="247" rx="27" ry="16"/><ellipse cx="194" cy="247" rx="27" ry="16"/></g>
<path d="M116 243v9M130 243v9M187 243v9M201 243v9" stroke="${D}" stroke-width="3" stroke-linecap="round"/>
${pose==='asleep'?'<text class="zz" x="276" y="58">z</text><text class="zz" x="298" y="32" style="font-size:36px">Z</text>':''}</svg>`;
// five small faces for mood, 1 = rough … 5 = good
const face = [
 `<path d="M20 38l12-6M60 38l-12-6" stroke="${K}" stroke-width="3" stroke-linecap="round"/><circle cx="27" cy="45" r="5" fill="${K}"/><circle cx="53" cy="45" r="5" fill="${K}"/><path d="M33 61q7-8 14 0" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/><path d="M20 50q-5 8 0 10 5-2 0-10z" fill="#bfe6ff"/>`,
 `<circle cx="27" cy="44" r="5" fill="${K}"/><circle cx="53" cy="44" r="5" fill="${K}"/><path d="M34 60q6-5 12 0" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`,
 `<circle cx="27" cy="44" r="5.5" fill="${K}"/><circle cx="53" cy="44" r="5.5" fill="${K}"/><path d="M34 58h12" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`,
 `<circle cx="27" cy="44" r="6" fill="${K}"/><circle cx="53" cy="44" r="6" fill="${K}"/><path d="M33 56q7 7 14 0" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`,
 `<path d="M20 46q7-9 14 0M46 46q7-9 14 0" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/><path d="M32 54q8 13 16 0z" fill="#e0604f"/>`];
window.faceSvg = n => `<svg viewBox="0 0 80 76" aria-hidden="true"><path d="M12 34L13 8q1-4 5-2l16 13zM68 34L67 8q-1-4-5-2L46 19z" fill="${D}"/><ellipse cx="40" cy="44" rx="34" ry="28" fill="${L}"/>${face[n-1]}<circle cx="15" cy="53" r="4" fill="${P}" opacity=".8"/><circle cx="65" cy="53" r="4" fill="${P}" opacity=".8"/></svg>`;
}
