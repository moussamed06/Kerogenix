import { Component, type ReactNode, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './ui/App'
import './styles.css'
class Guard extends Component<{ children: ReactNode }, { e?: Error }> {
  state: { e?: Error } = {}
  static getDerivedStateFromError(e: Error) { return { e } }
  render() { return this.state.e ? <div className="alert" role="alert"><b>Something went wrong and the page stopped.</b> {this.state.e.message} Reload the page to start again.</div> : this.props.children }
}
createRoot(document.getElementById('app')!).render(<StrictMode><Guard><App /></Guard></StrictMode>)
