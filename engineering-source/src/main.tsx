import { Component, type ReactNode, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { load, tx } from './core/i18n'
import './styles.css'
class Guard extends Component<{ children: ReactNode }, { e?: Error }> {
  state: { e?: Error } = {}
  static getDerivedStateFromError(e: Error) { return { e } }
  render() { return this.state.e ? <div className="alert" role="alert"><b>{tx`Something went wrong and the page stopped.`}</b> {this.state.e.message} {tx`Reload the page to start again.`}</div> : this.props.children }
}
// The words come first: many texts are read once, when the parts of the program load.
await load(document.documentElement.lang)
const { App } = await import('./ui/App')
createRoot(document.getElementById('app')!).render(<StrictMode><Guard><App /></Guard></StrictMode>)
