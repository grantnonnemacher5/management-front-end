import { useState } from 'react';

const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    const item = JSON.parse(localStorage.getItem(key))
    return item !== undefined ? item : initialValue
  })

  const setValue = newVal => {
    setStoredValue(newVal)
    localStorage.setItem(key, JSON.stringify(newVal))
  }

  return [storedValue, setValue]
}

export default useLocalStorage;