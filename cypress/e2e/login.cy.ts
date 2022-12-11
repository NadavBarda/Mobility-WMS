describe('login successfully', () => {

  beforeEach(() => {
    cy.visit('http://localhost:4200/')
  })

  it('logs in', () => {
    cy.get('#customernumber').type('30000')
    cy.get('#agentid').type('10')
    cy.get('#password').type('14999',{force: true})
    cy.get('.submit-button').click({force: true})

    cy.location('pathname',{timeout:20000}).should('eq', '/home')
  })
})