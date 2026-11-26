'use client' 

import {useState, type SubmitEvent } from 'react'
import {CATEGORIES, type Category, type Expense} from '../types'

interface ExpenseFormProps {
  onAdd: (expense: Expense) => void
}

function ExpenseForm({onAdd}: ExpenseFormProps) {
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<Category>('food')
  const [note, setNote] = useState('')

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    const parsedAmount = Number(amount)

    if (amount.trim() === '' || Number.isNaN(parsedAmount)) {
      return   // ← bail out: no add, no clear
    }

    const newExpense: Expense = {
      id: crypto.randomUUID(),
      amount: Number(amount),
      category,
      date: new Date().toISOString().slice(0, 10),
      note  
   }

    onAdd(newExpense)

    setAmount('')
    setCategory('food')
    setNote('')
  }

  return (
    <form className="expense-form" onSubmit={handleSubmit}>
      <label>
        Amount
        <input
          type="number"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="0.00"
        />
      </label>

      <label>
        Category
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value as Category)}
        >
          {CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>

      <label>
        Note
        <input
          type="text"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="optional"
        />
      </label>

      <button type="submit" disabled={amount.trim() === ''}>
        Add expense
      </button>
    </form>
  )
}

export default ExpenseForm