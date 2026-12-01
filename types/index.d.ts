export type Change = { from: string; to: string; why: string }

export type Review = {
  status: 'none' | 'checking' | 'done' | 'clean' | 'skipped' | 'failed'
  original: string
  rewrite: string
  changes: Change[]
  tip: string
  error: string
  isHidden: boolean
}

export type IsOn = boolean

/** True while the band shows every fix, not only the first few. */
export type IsExpanded = boolean

/** True for a short time after Dismiss, while the band offers to turn the coach off. */
export type IsDismissed = boolean

declare module 'claude-code' {
  interface PluginState {
    'english-coach': {
      review: Shaped<Review>
      isOn: Shaped<IsOn>
      isExpanded: Shaped<IsExpanded>
      isDismissed: Shaped<IsDismissed>
    }
  }
}
