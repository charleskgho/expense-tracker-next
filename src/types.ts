export type Category = 'food' | 'transport' | 'bills' | 'others'
export const CATEGORIES: Category[] = ['food', 'transport', 'bills', 'others']

export interface Expense {
    id: string
    amount: number
    category: Category
    date: string
    note?: string
}

export const sampleExpenses: Expense[] = [
{ id: '1', amount: 44.00, category: 'food', date: '2026-09-30', note: 'get some fish' },
{ id: '2', amount: 24.5, category: 'bills', date: '2026-09-29' },
{ id: '3', amount: 25.5, category: 'transport', date: '2026-09-28' },
]