// Saves the last year of public contribution counts for build.mjs. Needs GITHUB_TOKEN.
import fs from 'fs'
const LV=['NONE','FIRST_QUARTILE','SECOND_QUARTILE','THIRD_QUARTILE','FOURTH_QUARTILE']
const query=`{user(login:"AlekHolt"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}}}}`
const r=await fetch('https://api.github.com/graphql',{method:'POST',headers:{authorization:`Bearer ${process.env.GITHUB_TOKEN}`},body:JSON.stringify({query})})
const c=(await r.json()).data?.user?.contributionsCollection?.contributionCalendar
if(!c?.totalContributions)throw new Error(`No contribution data (HTTP ${r.status}); keeping the last banner`)
const days=c.weeks.flatMap(w=>w.contributionDays).map(d=>[d.date,d.contributionCount,LV.indexOf(d.contributionLevel)])
fs.mkdirSync('data',{recursive:true})
fs.writeFileSync('data/contributions.json',JSON.stringify({total:c.totalContributions,days}))
console.log(c.totalContributions,'contributions')
