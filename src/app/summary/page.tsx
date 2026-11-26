'use client'

import { useEffect, useState } from 'react'
import { CATEGORIES, type Category, type Expense } from '../../types'
import { formatAmount } from '../../format'

export default function SummaryPage() {
  const [expenses, setExpenses] = useState<Expense[]>([])

  // localStorage is browser-only, so this cannot run during render — even on a
  // Client Component, which is still rendered once on the server.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const stored = localStorage.getItem('expenses')
      setExpenses(stored ? JSON.parse(stored) : [])
    } catch {
      setExpenses([])
    }
  }, [])
  /* eslint-enable react-hooks/set-state-in-effect */

  const totals = expenses.reduce<Record<Category, number>>(
    (acc, expense) => {
      acc[expense.category] += expense.amount
      return acc
    },
    { food: 0, transport: 0, bills: 0, others: 0 },
  )

  const grandTotal = CATEGORIES.reduce(
    (sum, category) => sum + totals[category],
    0,
  )

  return (
    <main className="app">
      <h1>Summary</h1>
      <p>Num of expenses: {expenses.length}</p>
      <p>Total: {formatAmount(grandTotal)}</p>

      <ul>
        {CATEGORIES.map((category) => (
          <li key={category}>
            <span className="expense-meta">{category}</span>
            <span className="expense-amount">{formatAmount(totals[category])}</span>
          </li>
        ))}
      </ul>
    </main>
  )
}
