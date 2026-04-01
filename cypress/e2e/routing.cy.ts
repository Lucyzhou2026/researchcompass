describe('Routing', () => {
  beforeEach(() => {
    cy.intercept('GET', '/api/auth/session', { statusCode: 401, body: {} })
    cy.intercept('POST', '/api/auth/refresh', { statusCode: 401, body: {} })
  })

  it('navigates via header links and updates URL and title', () => {
    cy.visit('/')

    cy.contains('a', /Planning|规划/i).click()
    cy.location('pathname').should('eq', '/planning')
    cy.title().should('contain', 'Planning')

    cy.contains('a', /Analysis|分析/i).click()
    cy.location('pathname').should('eq', '/analysis')
    cy.title().should('contain', 'Analysis')

    cy.contains('a', /Learning|学习/i).click()
    cy.location('pathname').should('eq', '/learning')
    cy.title().should('contain', 'Learning')

    cy.contains('a', /Projects|项目/i).click()
    cy.location('pathname').should('eq', '/login')
    cy.title().should('contain', 'Login')
  })
})

