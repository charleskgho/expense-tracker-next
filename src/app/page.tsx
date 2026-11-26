'use client'

import { useEffect, useState } from 'react'
import { sampleExpenses, CATEGORIES, type Category, type Expense } from '../types'
import ExpenseItem from '../components/ExpenseItem'
import ExpenseForm from '../components/ExpenseForm'
import { formatAmount } from '../format'

function App() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [hydrated, setHydrated] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<Category | 'all'>('all')

  // Read once, in the browser only. Never during render — the server has no localStorage.
  // setState-in-effect is deliberate here: localStorage cannot be read during render,
  // so the load has to happen after hydration. Nothing else can seed this state.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const stored = localStorage.getItem('expenses')
      setExpenses(stored ? JSON.parse(stored) : sampleExpenses)
    } catch {
      setExpenses(sampleExpenses)
    }
    setHydrated(true)
  }, [])
  /* eslint-enable react-hooks/set-state-in-effect */

  // Write only after the read above has finished, or the first run would wipe storage.
  useEffect(() => {
    if (!hydrated) return
    localStorage.setItem('expenses', JSON.stringify(expenses))
  }, [expenses, hydrated])

  function handleAdd(newExpense: Expense) {
    setExpenses([...expenses, newExpense])
  }

  function handleDelete(id: string) {
    setExpenses(expenses.filter((expense) => expense.id !== id))
  }

  const visibleExpenses =
    selectedCategory === 'all'
      ? expenses
      : expenses.filter((expense) => expense.category === selectedCategory)
  const total = visibleExpenses.reduce((sum, expense) => sum + expense.amount, 0)

  return (
    <main className="app">
      <h1>Expense Tracker</h1>
      <p>Num of expenses: {expenses.length}</p>
      <p>Total: {formatAmount(total)}</p>
      <ExpenseForm onAdd={handleAdd} />

      <div className="filters">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          disabled={selectedCategory === 'all'}
        >
          All
        </button>

        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
            disabled={selectedCategory === category}
          >
            {category}
          </button>
        ))}
      </div>

      {visibleExpenses.length === 0 && (
        <p className="empty">No expenses yet</p>
      )}

      <ul>
        {visibleExpenses.map((expense) => (
          <ExpenseItem key={expense.id} expense={expense} onDelete={handleDelete} />
        ))}
      </ul>
    </main>
  )
}

export default App
