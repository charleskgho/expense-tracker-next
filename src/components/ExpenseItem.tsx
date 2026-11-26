import {type Expense} from '../types'
import {formatAmount} from '../format'

interface ExpenseItemProps {
    expense: Expense
    onDelete: (id: string) => void
}

function ExpenseItem({expense, onDelete}: ExpenseItemProps) {
    return (
        <li>
            <span className="expense-amount">{formatAmount(expense.amount)}</span>
            <span className="expense-meta">
                {expense.category} · {expense.date}
                {expense.note && ` · ${expense.note}`}
            </span>
            <button type="button" onClick={() => onDelete(expense.id)}>
                Delete
            </button>
       </li>
    )
}

export default ExpenseItem