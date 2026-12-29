// Paint is a local preference. Earned finishes are derived from the current
// campaign, so they follow an imported file and never spend shared credits.
import palette from './paint.json';
export const {finishes}=palette;
export const enamel=new Map(palette.enamel.flatMap((colors,i)=>colors.map(x=>[parseInt(x,16),i+1])));
export function progress(s,id) {
  const goal=finishes[id];
  if(!goal) return 0;
  const a=s.host||s;
  switch(goal.goal) {
    case 'Cores':return a.coreCount;
    case 'Sector': {
      const start=goal.sector*12;
      let result=0;
      for(let i=start;i<start+12;i++) result+=a.found[i];
      return result;
    }
    case 'Belts':return a.lines.length;
    case 'Ranks':return a.purchased;
    case 'Restoration':return a.grade;
    case 'Standard':return 1;
    default:return 0;
  }
}
export const owned=(s,id)=>Number.isInteger(id)&&id>=0&&id<finishes.length&&progress(s,id)>=finishes[id].count;
export const worn=(s,id)=>id&&owned(s,id)?id:0;
export const earned=s=>finishes.reduce((sum,f,i)=>sum+Number(owned(s,i)),0);
