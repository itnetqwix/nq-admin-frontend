import { describe, expect, it } from 'vitest'
import usersList, { fetchUsersList } from './usersListSlice'
import traineeReviews, { fetchTraineeReviews } from './traineeReviewsSlice'

const payload = (name, query) => ({ items: [{ name }], total: 1, page: 1, limit: 25, counts: null, query })

describe.each([
  ['users list', usersList, fetchUsersList, q => ({ search: q })],
  ['enthusiast reviews', traineeReviews, fetchTraineeReviews, q => ({ q })]
])('%s', (_, reducer, thunk, query) => {
  it('ignores an older response that arrives after a newer one', () => {
    let state = reducer(undefined, { type: '@@init' })
    state = reducer(state, thunk.pending('old'))
    state = reducer(state, thunk.pending('new'))
    state = reducer(state, thunk.fulfilled(payload('filtered', query('test@x.com')), 'new'))
    state = reducer(state, thunk.fulfilled(payload('everyone', query('')), 'old'))
    state = reducer(state, thunk.rejected(new Error('late'), 'old'))

    expect(state.items.map(i => i.name)).toEqual(['filtered'])
    expect(state.search).toBe('test@x.com')
    expect(state.error).toBeNull()
  })
})
