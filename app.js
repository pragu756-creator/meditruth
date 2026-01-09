// MediTruth — simple client-side demo
const DB = [
  {
    id:1,
    name:"paracetamol",
    displayName:"Paracetamol (Acetaminophen)",
    purpose:"Pain relief and fever reducer.",
    uses:"Used for headaches, fever, and mild pain.",
    overuse:"Overuse can cause serious liver damage. Do not exceed recommended dose.",
    risk:"caution",
    organs:["liver"],
    interactsWith:["alcohol"],
    sources:["WHO","FDA","peer-reviewed studies"]
  },
  {
    id:2,
    name:"ibuprofen",
    displayName:"Ibuprofen",
    purpose:"Reduces inflammation, pain, and fever.",
    uses:"Common for muscle pain, menstrual cramps, and inflammation.",
    overuse:"Can affect stomach lining and kidneys with long-term use.",
    risk:"caution",
    organs:["kidney"],
    interactsWith:[],
    sources:["WHO","FDA"]
  },
  {
    id:3,
    name:"diazepam",
    displayName:"Diazepam",
    purpose:"Calms anxiety and helps with muscle spasms.",
    uses:"Short-term treatment of severe anxiety, seizures.",
    overuse:"Can cause drowsiness, dependence, and affect breathing when mixed with alcohol.",
    risk:"high",
    organs:["brain","heart"],
    interactsWith:["alcohol","opioids"],
    sources:["FDA","peer-reviewed studies"]
  }
]

// Helpers
const el = id=>document.getElementById(id)
const show = (id)=>el(id).classList.remove('hidden')
const hide = (id)=>el(id).classList.add('hidden')

// Auth & onboarding
const loginForm = el('loginForm')
const guestBtn = el('guestBtn')
const startAppBtn = el('startAppBtn')
const onboarding = el('onboarding')
const auth = el('auth')
const mainApp = el('mainApp')

loginForm.addEventListener('submit', e=>{
  e.preventDefault()
  const email = el('email').value
  // mock login
  localStorage.setItem('medtruth_user', JSON.stringify({email}))
  showOnboarding()
})
guestBtn.addEventListener('click', showOnboarding)
startAppBtn.addEventListener('click', ()=>{hide('onboarding'); show('mainApp')})

function showOnboarding(){ hide('auth'); show('onboarding') }

// Profile
el('profileForm').addEventListener('submit', e=>{
  e.preventDefault()
  const profile = {age:el('age').value, gender:el('gender').value, phone:el('phone').value}
  localStorage.setItem('medtruth_profile', JSON.stringify(profile))
  alert('Profile saved — this enables personalized safety warnings')
})

// Large text
el('largeTextBtn').addEventListener('click', ()=>{
  document.body.classList.toggle('large-text')
})

// Theme (dark mode)
const themeToggle = el('themeToggle')
function applyTheme(theme){
  if(theme==='dark'){
    document.documentElement.classList.add('dark')
    if(themeToggle) themeToggle.textContent = '☀️'
    localStorage.setItem('medtruth_theme','dark')
  } else {
    document.documentElement.classList.remove('dark')
    if(themeToggle) themeToggle.textContent = '🌙'
    localStorage.setItem('medtruth_theme','light')
  }
}
if(themeToggle){
  themeToggle.addEventListener('click', ()=>{
    const isDark = document.documentElement.classList.toggle('dark')
    applyTheme(isDark? 'dark' : 'light')
  })
}

// Logout
el('logoutBtn').addEventListener('click', ()=>{
  localStorage.removeItem('medtruth_user')
  localStorage.removeItem('medtruth_profile')
  location.reload()
})

// Medicine lookup
el('medForm').addEventListener('submit', e=>{
  e.preventDefault()
  const name = el('medName').value.trim().toLowerCase()
  const file = el('medImage').files[0]
  if(file){
    const reader = new FileReader()
    reader.onload = ()=>{
      el('pillImg').src = reader.result
      // set gentle gradient based on image colors
      setGradientFromImage(reader.result)
    }
    reader.readAsDataURL(file)
  } else {
    el('pillImg').src = ''
    resetGradient()
  }
  lookupMedicine(name)
})

// Color extraction and gradient application
function setGradientFromImage(dataUrl){
  const img = new Image()
  img.crossOrigin = 'Anonymous'
  img.onload = ()=>{
    // downscale for faster sampling
    const w = 60, h = 60
    const c = document.createElement('canvas')
    c.width = w; c.height = h
    const ctx = c.getContext('2d')
    ctx.drawImage(img,0,0,w,h)
    const d = ctx.getImageData(0,0,w,h).data
    let r=0,g=0,b=0,count=0
    for(let i=0;i<d.length;i+=4*6){ // sample every 6th pixel
      const a = d[i+3]
      if(a===0) continue
      r += d[i]; g += d[i+1]; b += d[i+2]; count++
    }
    if(count===0) return
    r = Math.round(r/count); g = Math.round(g/count); b = Math.round(b/count)
    // create two lightened variants
    const c1 = lightenRGB([r,g,b],0.70)
    const c2 = lightenRGB([r,g,b],0.88)
    const css = `linear-gradient(135deg, rgba(${c1.join(',')},0.14), rgba(${c2.join(',')},0.06))`
    document.documentElement.style.setProperty('--bg-gradient', css)
  }
  img.onerror = ()=>{}
  img.src = dataUrl
}

function resetGradient(){
  document.documentElement.style.setProperty('--bg-gradient','linear-gradient(135deg,#f6f8fb,#ffffff)')
}

function lightenRGB([r,g,b],factor){
  // mix with white by factor (0..1) where higher => lighter
  const nr = Math.round(r + (255 - r) * factor)
  const ng = Math.round(g + (255 - g) * factor)
  const nb = Math.round(b + (255 - b) * factor)
  return [nr,ng,nb]
}

function lookupMedicine(name){
  const found = DB.find(m=>m.name===name || m.displayName.toLowerCase().includes(name))
  if(!found){ hide('resultCard'); show('notFound'); return }
  hide('notFound')
  show('resultCard')
  el('resultName').textContent = found.displayName
  el('purpose').textContent = `Purpose: ${found.purpose}`
  el('uses').textContent = `Common uses: ${found.uses}`
  el('overuse').textContent = `Overuse warning: ${found.overuse}`
  // risk badge
  const badge = el('riskBadge')
  badge.className = 'badge'
  if(found.risk==='low') badge.classList.add('risk-low'), badge.textContent='Low'
  if(found.risk==='caution') badge.classList.add('risk-caution'), badge.textContent='Caution'
  if(found.risk==='high') badge.classList.add('risk-high'), badge.textContent='High'
  // organs
  const organsEl = el('organs'); organsEl.innerHTML=''
  const icons = {liver:'🫀',kidney:'🫁',heart:'❤️',brain:'🧠'}
  found.organs.forEach(o=>{
    const d=document.createElement('div'); d.className='organ'; d.textContent = `${icons[o]||'⚕️'} ${o}`; organsEl.appendChild(d)
  })
  // alerts
  const alerts = []
  const profile = JSON.parse(localStorage.getItem('medtruth_profile')||'{}')
  if(found.interactsWith.includes('alcohol')) alerts.push('May interact with alcohol — avoid drinking while taking this medicine.')
  if(found.interactsWith.length) alerts.push(`Known interactions: ${found.interactsWith.join(', ')}`)
  if(profile.age && profile.age<12 && found.risk==='high') alerts.push('Child safety: consult a pediatrician before giving to children.')
  // show alerts
  const alertsEl = el('alerts'); alertsEl.innerHTML=''
  if(alerts.length){
    alerts.forEach(a=>{const n=document.createElement('div'); n.className='alert'; n.textContent=a; alertsEl.appendChild(n)})
  } else {
    alertsEl.textContent = 'No immediate alerts from our database.'
  }
}

// Simple startup: if user already logged, skip to onboarding/main
window.addEventListener('load', ()=>{
  const user = localStorage.getItem('medtruth_user')
  if(user){ hide('auth'); show('onboarding') }
  // Initialize theme from storage or OS preference
  const saved = localStorage.getItem('medtruth_theme')
  if(saved){ applyTheme(saved) }
  else if(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches){ applyTheme('dark') }
})
