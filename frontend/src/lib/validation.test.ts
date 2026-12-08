import { describe, expect, it } from 'vitest'
import { EMPTY_FORM, toFormValues, toUserInput, validateUser, type UserFormValues } from './validation'

const valid: UserFormValues = {
  first_name: 'Ada',
  last_name: 'Lovelace',
  email: 'ada@example.com',
  gender: 'female',
  telephone: '+44 20 7946 0958',
  age: '36',
}

describe('validateUser', () => {
  it('accepts a complete, valid form', () => {
    expect(validateUser(valid)).toEqual({})
  })

  it('requires every field except telephone', () => {
    expect(Object.keys(validateUser(EMPTY_FORM))).toEqual([
      'first_name',
      'last_name',
      'email',
      'gender',
      'age',
    ])
  })

  it('treats whitespace-only names as missing', () => {
    expect(validateUser({ ...valid, first_name: '   ' })).toHaveProperty('first_name')
  })

  it.each(['plain', 'no-domain@', '@no-local.com', 'two words@example.com', 'no-tld@example'])(
    'rejects the email "%s"',
    (email) => {
      expect(validateUser({ ...valid, email })).toHaveProperty('email')
    },
  )

  it('rejects a gender outside the allowed list', () => {
    expect(validateUser({ ...valid, gender: 'robot' })).toHaveProperty('gender')
  })

  it('allows an empty telephone but rejects letters', () => {
    expect(validateUser({ ...valid, telephone: '' })).toEqual({})
    expect(validateUser({ ...valid, telephone: 'call me' })).toHaveProperty('telephone')
  })

  it.each(['-1', '3.5', 'abc', '151'])('rejects the age "%s"', (age) => {
    expect(validateUser({ ...valid, age })).toHaveProperty('age')
  })

  it.each(['0', '150'])('accepts the boundary age "%s"', (age) => {
    expect(validateUser({ ...valid, age })).toEqual({})
  })
})

describe('toUserInput', () => {
  it('trims text, converts age to a number and an empty telephone to null', () => {
    expect(
      toUserInput({ ...valid, first_name: '  Ada ', email: ' ada@example.com ', telephone: '  ', age: ' 36 ' }),
    ).toEqual({
      first_name: 'Ada',
      last_name: 'Lovelace',
      email: 'ada@example.com',
      gender: 'female',
      telephone: null,
      age: 36,
    })
  })

  it('round-trips with toFormValues', () => {
    const user = { id: 7, ...toUserInput(valid) }
    expect(toUserInput(toFormValues(user))).toEqual(toUserInput(valid))
  })
})
