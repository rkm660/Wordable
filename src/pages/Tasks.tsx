import { useState } from 'react'

interface Card {
  id: string
  title: string
  description?: string
}

interface List {
  id: string
  name: string
  cards: Card[]
}

// Mock data - will be replaced with Trello API data
const mockLists: List[] = [
  {
    id: 'todo',
    name: 'To Do',
    cards: [
      { id: '1', title: 'Task 1', description: 'Description for task 1' },
      { id: '2', title: 'Task 2', description: 'Description for task 2' },
    ],
  },
  {
    id: 'in-progress',
    name: 'In Progress',
    cards: [
      { id: '3', title: 'Task 3', description: 'Description for task 3' },
    ],
  },
  {
    id: 'testing',
    name: 'Testing',
    cards: [
      { id: '4', title: 'Task 4', description: 'Description for task 4' },
    ],
  },
  {
    id: 'done',
    name: 'Done',
    cards: [
      { id: '5', title: 'Task 5', description: 'Description for task 5' },
    ],
  },
]

export default function Tasks() {
  const [lists] = useState<List[]>(mockLists)

  return (
    <div className="h-[calc(100vh-8rem)]">
      <div className="flex gap-4 h-full overflow-x-auto pb-4">
        {lists.map((list) => (
          <div
            key={list.id}
            className="w-72 bg-gray-100 rounded-lg p-4 flex flex-col flex-shrink-0"
          >
            <h2 className="text-sm font-semibold text-gray-900 mb-4">{list.name}</h2>
            <div className="flex-1 overflow-y-auto space-y-2">
              {list.cards.map((card) => (
                <div
                  key={card.id}
                  className="bg-white rounded-lg p-3 shadow-sm"
                >
                  <h3 className="text-sm font-medium text-gray-900">{card.title}</h3>
                  {card.description && (
                    <p className="text-xs text-gray-500 mt-1">{card.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
