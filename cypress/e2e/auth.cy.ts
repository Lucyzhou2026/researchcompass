describe('Auth', () => {
  it('redirects to /login when session invalid, then logs in successfully', () => {
    cy.intercept('GET', '/api/auth/session', { statusCode: 401, body: {} }).as('session')
    cy.intercept('POST', '/api/auth/refresh', { statusCode: 401, body: {} }).as('refresh')
    cy.intercept('POST', '/api/auth/login', { statusCode: 200, body: { user: { id: 'u1', email: 'a@b.com' } } }).as('login')

    cy.visit('/projects')
    cy.location('pathname').should('eq', '/login')

    cy.get('input[name="email"]').type('a@b.com')
    cy.get('input[name="password"]').type('password123')
    cy.contains('button', /Login|登录/i).click()

    cy.location('pathname').should('eq', '/projects')
  })

  it('recovers session via refresh', () => {
    let sessionCalls = 0
    cy.intercept('GET', '/api/auth/session', (req) => {
      sessionCalls += 1
      if (sessionCalls <= 1) {
        req.reply({ statusCode: 401, body: {} })
      } else {
        req.reply({ statusCode: 200, body: { user: { id: 'u1', email: 'a@b.com' } } })
      }
    }).as('session')
    cy.intercept('POST', '/api/auth/refresh', { statusCode: 200, body: { ok: true } }).as('refresh')

    cy.visit('/projects')
    cy.location('pathname').should('eq', '/projects')
  })
})

