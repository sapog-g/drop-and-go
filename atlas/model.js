// Cost per month relative to a courier taking a household bag to an existing bin.
// Both options have the same number of paid orders. Common expenses cancel.
const Atlas = (() => {
  const cases = ['По пути', 'В одну сторону', 'Туда и обратно']
  const base = {orders:150, legs:1, correction:0, district:-1}
  function parse(text) {
    return text.trim().split(/\r?\n/).slice(1).map(line => {
      const [district,x,y,ba,bb,sa,sb,walk] = line.split(',').map(Number)
      return {district,x,y,ba,bb,sa,sb,walk, saving:(ba+bb-sa-sb)/2}
    })
  }
  function contract(walk, legs) {
    const minutes = 3 + legs * walk / 60
    return (600 + 60 * (5 + 9.2 * minutes)) / 0.8
  }
  function required(walk, scenario) {
    // At most eight bags per collection, two collections per day, 30 days.
    const count = Math.min(480, 2 * scenario.orders)
    const cost = (5500 + contract(walk,scenario.legs)) / count + 10
    return (cost / 10 - 0.5) * 75
  }
  function score(pair, scenario) {
    return pair.saving - scenario.correction - required(pair.walk, scenario)
  }
  function evaluate(pairs, scenario) {
    const selected = [], totals = [0,0,0]
    let reviewed = 0
    const alternatives = cases.map((label,legs) => ({...scenario,legs}))
    for (const pair of pairs) {
      if (scenario.district >= 0 && pair.district !== scenario.district) continue
      reviewed++
      for (let i=0; i<3; i++) {
        if (score(pair,alternatives[i]) > 1e-8) {
          totals[i]++
          if (i===scenario.legs) selected.push(pair)
        }
      }
    }
    return {selected,totals,reviewed}
  }
  function check(pair, field) {
    const groups = [[],[]]
    for (const [home,,station,bin] of field.checks) {
      if (station > 250) return null
      groups[home].push(bin-station)
    }
    if (groups.some((g,i) => !g.length || g.length !== field.entrances[i])) return null
    const means = groups.map(g => g.reduce((sum,v)=>sum+v,0)/g.length)
    return (means[0]+means[1])/2-required(pair.walk,base)
  }
  return {cases,base,parse,contract,required,score,evaluate,check}
})()
if (typeof module !== 'undefined') module.exports = Atlas
