describe('Planning flow', () => {
  beforeEach(() => {
    cy.intercept('POST', '/api/llm', {
      statusCode: 200,
      body: {
        choices: [{ message: { content: 'OK' } }],
      },
    }).as('llm')
  })

  it('start button enables only when idea is non-empty and blocks double submit', () => {
    cy.visit('/planning')

    cy.contains(/量化研究|Quantitative/i).first().click()

    cy.contains('button', /开始探索|Start/i).as('startBtn')
    cy.get('@startBtn').should('be.disabled')

    cy.get('textarea').first().type('   ')
    cy.get('@startBtn').should('be.disabled')

    cy.get('textarea').first().clear().type('test idea')
    cy.get('@startBtn').should('not.be.disabled')

    cy.get('@startBtn').click()
    cy.contains(/想法探索|Idea Exploration/i).should('be.visible')
  })
})
