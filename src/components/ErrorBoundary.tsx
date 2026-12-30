import { Component, type ReactNode } from 'react'
import { dropAllUnfinished } from '../lib/unfinished'
import { Button } from './Button'

/** Shown instead of a blank page if the app breaks. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  restart = () => {
    // A half-done lesson is the only saved thing that could break the page again on reload.
    dropAllUnfinished()
    window.location.assign('/')
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="mx-auto max-w-xl px-5 py-16">
        <h1 className="text-4xl font-bold">Lugha stopped working</h1>
        <p className="mt-3 text-lg text-muted">Your finished lessons are safe. Start again to carry on.</p>
        <Button onClick={this.restart} className="mt-8">Start again</Button>
      </main>
    )
  }
}
