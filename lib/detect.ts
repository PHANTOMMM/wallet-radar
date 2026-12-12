export function decide<T extends string>(matches:T[], unavailable:string[]) {
  return matches.length===1 && unavailable.length===0 ? matches[0] : null;
}
