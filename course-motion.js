// Coordinates refer to the 553 x 270 course photographs. All motion lives in
// the same frame as the image so the details stay aligned through card tilts.
(() => {
  const glow = (x,y,r,color,delay=0) => `
    <g class="light" style="--delay:${delay}s;color:${color}" fill="currentColor">
      <circle cx="${x}" cy="${y}" r="${r*1.7}" opacity=".8" style="filter:blur(6px)"/>
      <circle cx="${x}" cy="${y}" r="${r}"/>
      <circle cx="${x-1}" cy="${y-1}" r="${r*.5}" fill="white"/>
    </g>`
  const trace = (d,color,delay=0,width=2) => `
    <path class="trace" d="${d}" pathLength="1" fill="none" stroke="${color}"
      stroke-width="${width}" stroke-linecap="round" style="--delay:${delay}s"/>`
  const glint = (x,y,size,delay) => `
    <g transform="translate(${x} ${y}) scale(${size})">
      <path class="glint" style="--delay:${delay}s" fill="#fffbea"
        d="M0-18Q1-1 13 0Q1 1 0 18Q-1 1-13 0Q-1-1 0-18"/>
    </g>`
  const effects = {
    ict: () => `
      <g transform="matrix(1 .025 -.02 1 391 146)">
        <rect width="61" height="48" fill="#dddce6"/>
        <path stroke="#c8c5d2" d="M0 8H61M0 20H61M0 32H61M0 46H61"/>
        ${[12,21,32,42].map((h,i)=>`<rect class="bar" x="${5+i*14}" y="${46-h}" width="9" height="${h}" fill="#94233e" style="--delay:${i*.15}s"/>`).join('')}
      </g>
      <g transform="matrix(1 .02 -.025 1 283 147)">
        <rect class="selection" width="95" height="8" stroke="#00834f" fill="#29ce83" fill-opacity=".22"/>
      </g>`,
    network: () => [[214,79],[241,81],[272,72],[310,68],[351,63],[398,58],[450,52],[509,46]].map(([x,y],i)=>`
      <rect x="${x-8}" y="${y-6}" width="16" height="12" rx="3" fill="#373316"/>
      ${glow(x,y,5+i*.28,'#c5ff00',i*.19)}`).join(''),
    vbnet: () => `
      <path d="M173 111L367 99 384 173 190 197Z" fill="#191926"/>
      <g transform="matrix(1 -.09 .2 1 181 116)">
        ${['Public Class Course','  Private count As Integer','  Sub Start()','    count = 10','    Console.WriteLine(count)','  End Sub','End Class'].map((line,i)=>`
          <text class="code" y="${i*11+6}" xml:space="preserve" fill="${['#ee99fa','#7bd7ff','#ffcd75'][i%3]}" style="--delay:${i*.48}s">${line}</text>`).join('')}
      </g>`,
    graphic: () => `
      <g transform="matrix(1 -.09 .09 1 242 -2)">
        ${trace('M2 76 Q42 4 95 55 T198 50','#fff2b9',0,3)}
        ${[[2,76],[95,55],[190,51]].map(([x,y],i)=>`<rect class="node" x="${x}" y="${y}" width="8" height="8" fill="#fff" stroke="#85142e" style="--delay:${i*.6}s"/>`).join('')}
      </g>
      ${glow(397,198,3,'#ffb395',.3)}
      ${trace('M299 192Q325 222 348 201T397 198','#ffded2',0,1.8)}`,
    arduino: () => `
      ${trace('M215 78C224 -26 374 -13 390 100','#ffdc63',0,2.5)}
      ${trace('M287 74C315 -26 448 -9 445 92','#82f6ff',.5,2)}
      ${glow(316,147,5,'#87ff4b',0)}
      ${glow(484,124,10,'#ff2800',1.25)}`,
    cctv: () => `
      ${Array.from({length:16},(_,i)=>{
        const angle=i*Math.PI/8
        return glow(271+27*Math.cos(angle),120+38*Math.sin(angle),2.6,'#ff3425',i*.11)
      }).join('')}
      <g class="scan-fan">
        <path d="M267 120L0 190V257Z" fill="#9affff" opacity=".16"/>
        <path d="M267 120L0 218" stroke="#baffff" stroke-width="2" opacity=".85"/>
      </g>
      ${glow(268,120,4,'#a3ffff')}`,
    mobile: () => `
      <g transform="matrix(.84 -.5 .72 .88 204 153)">
        <rect class="diagnostic" width="100" height="3" fill="#69ffed"/>
        ${trace('M8 53H24L31 39 39 72 48 22 57 53H90','#97ffee',.35,2.5)}
      </g>
      ${glint(342,156,.8,1)}
      ${glint(171,83,.5,2)}`,
    beauty: () => `
      <g class="powder">
        ${Array.from({length:22},(_,i)=>`<circle class="dust" cx="${367+i%6*3}" cy="${110-i%5*2}" r="${1+i%3*.65}" fill="${i%2?'#fff0cd':'#fc977d'}" style="--delay:${i*.13}s;--dx:${(i%7-3)*12}px;--dy:${-24-i%5*9}px"/>`).join('')}
      </g>
      ${glint(457,171,.7,.7)}${glint(364,177,.6,1.6)}
      ${glint(397,110,.5,2.2)}`,
    cake: () => `
      ${trace('M357 154Q376 176 403 157T380 149Q367 157 392 158Q403 150 386 148','#ffc3bd',0,2.3)}
      ${trace('M321 213Q343 224 365 213T409 213T454 213T495 212','#fff6da',.7,4)}
      ${glint(355,153,.7,0)}${glint(444,154,.75,1.5)}${glint(402,203,.6,2.3)}`,
    aat: () => `
      <g transform="matrix(.91 -.42 .55 .85 7 82)">
        ${['125','1,250','2,500','3,750.00'].map((amount,i)=>`<text class="digits" x="113" y="18" text-anchor="end" style="--delay:${i}s">${amount}</text>`).join('')}
      </g>
      ${trace('M181 75L196 78 200 42 228 60 245 33 265 52 269 18','#9c0e24',0,3)}
      ${trace('M239 182L368 152M245 193L374 163','#f7c73399',.8,7)}`
  }

  document.querySelectorAll('.course-card .course-photo').forEach(frame=>{
    const img = frame.querySelector('img')
    const name = img.src.split('/').pop().split('.')[0]
    if (!effects[name]) return
    frame.insertAdjacentHTML('beforeend',`<svg aria-hidden="true" class="course-loop" viewBox="0 0 553 270" preserveAspectRatio="none">${effects[name]()}</svg>`)
  })
})()
