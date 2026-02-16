import { redirect } from 'react-router'

export function loader() {
  return redirect('/transactions')
}

export default function Index() {
  return null
}
