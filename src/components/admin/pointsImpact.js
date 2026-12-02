/**
 * Worst-case cost of the points settings currently in the form (saved or not). Pure.
 * "Worst case" = a person who hits every weekly cap, on the top plan multiplier.
 */

const MAX_PLAN_MULTIPLIER = 1.5

const weeklyLimit = rule => {
  if (rule.weeklyCap !== '' && rule.weeklyCap != null) return Number(rule.weeklyCap)
  if (rule.dailyCap !== '' && rule.dailyCap != null) return Number(rule.dailyCap) * 7
  return null
}

export function simulateImpact({ rules, referral, pointsPerDollar, referralWeeklyCap, monthlyBudgetDollars, people = 1000 }) {
  const perDollar = Number(pointsPerDollar) || 20
  const byRole = {}
  for (const role of ['Trainee', 'Trainer']) {
    let points = 0
    const uncapped = []
    for (const r of rules) {
      if (!r.enabled) continue
      const roles = String(r.roles || '').split(',').map(x => x.trim().toLowerCase())
      if (!roles.includes(role.toLowerCase())) continue
      const limit = weeklyLimit(r)
      if (limit == null) uncapped.push(r.label)
      else points += limit
    }
    const boosted = Math.round(points * MAX_PLAN_MULTIPLIER)
    byRole[role] = {
      weeklyPoints: boosted,
      weeklyDollars: boosted / perDollar,
      monthlyDollars: (boosted / perDollar) * (52 / 12),
      uncapped
    }
  }

  // A referrer's best week: weekly cap x (invite reward + first-lesson reward), plus each friend's welcome.
  const worstPair = (referral || []).reduce(
    (m, r) =>
      Math.max(m, Number(r.signupReferrer || 0) + Number(r.firstBookingReferrer || 0) + Number(r.signupReferee || 0)),
    0
  )
  const referralWeeklyPoints = Math.round(worstPair * Number(referralWeeklyCap || 0))

  const monthlyPerPerson = Math.max(byRole.Trainee.monthlyDollars, byRole.Trainer.monthlyDollars)
  const monthlyForPeople = monthlyPerPerson * people
  const budget = Number(monthlyBudgetDollars) || 0
  return {
    byRole,
    referralWeeklyPoints,
    referralWeeklyDollars: referralWeeklyPoints / perDollar,
    people,
    monthlyForPeople,
    budget,
    overBudget: budget > 0 && monthlyForPeople > budget
  }
}
